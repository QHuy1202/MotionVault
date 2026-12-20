// Thay weatherApi.js cũ. Auto gọi updateAutoScene() trong scenes.js.
// Chỉ yêu cầu vị trí khi Auto đang bật. Không lưu tọa độ vào localStorage.
const weatherConfig = { updateInterval: 900000, retryInterval: 300000 };
let weatherData = null;
let nextWeatherUpdate = 0;
let locationSession = 0;
let forecastRequest = null;
let locationDenied = false;
const weatherRow = document.createElement("div");
weatherRow.id = "localWeather";
weatherRow.innerHTML = `
    <a id="localConditions" href="https://open-meteo.com/" title="Dữ liệu thời tiết từ Open-Meteo" target="_blank" rel="noopener noreferrer" aria-live="polite"></a>
    <details>
        <summary aria-label="Thông tin nguồn thời tiết" title="Nguồn thời tiết">ⓘ</summary>
        <div class="source-box">
            Dữ liệu <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">Open-Meteo</a>
            · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.
            SkyShift dùng dự báo để chọn cảnh và mô phỏng mưa.
        </div>
    </details>`;
document.getElementById("clockContainer").append(weatherRow);
const localConditions = document.getElementById("localConditions");

function stopLocalWeather() {
    locationSession++;
    forecastRequest?.abort();
    forecastRequest = null;
    locationDenied = false;
    weatherData = null;
    nextWeatherUpdate = 0;
    weatherRow.querySelector("details").open = false;
    localConditions.textContent = "";
}
// ================================================
// REQUEST DEVICE LOCATION
// ================================================

async function requestPosition() {

    // Use Windows Location through Python Bridge
    if (window.location.origin === "http://127.0.0.1:47831") {

        try {

            const response = await fetch("/api/location", {

                method: "GET",

                headers: {
                    "X-SkyShift": "1"
                },

                cache: "no-store",

                signal: AbortSignal.timeout(20000)
            });

            if (!response.ok) {

                throw new Error(
                    "Windows location unavailable"
                );
            }

            const data = await response.json();

            if (
                !Number.isFinite(data.coords?.latitude) ||
                !Number.isFinite(data.coords?.longitude)
            ) {

                throw new Error("Invalid coordinates");
            }

            console.log(
                "[INFO] Windows location received."
            );

            return data;

        } catch (error) {

            console.warn(
                "[WARNING] Windows location failed.",
                error
            );
        }
    }

    // Fallback to browser geolocation
    return new Promise((resolve, reject) => {

        if (
            !window.isSecureContext ||
            !navigator.geolocation
        ) {

            reject(new Error("Geolocation unavailable"));

            return;
        }

        navigator.geolocation.getCurrentPosition(

            resolve,

            reject,

            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    });
}
function describeWeather(code) {
    if (code === 0) return "Clear";
    if (code === 1 || code === 2) return "Partly cloudy";
    if (code === 3) return "Overcast";
    if (code === 45 || code === 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) return "Snow";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 95) return "Thunderstorm";
    return "Local weather";
}
async function fetchWeatherData() {
    if (!autoMode || locationDenied || forecastRequest || Date.now() < nextWeatherUpdate) return;
    const session = locationSession;
    const request = new AbortController();
    forecastRequest = request;
    let timeout;
    let located = false;
    if (!weatherData) localConditions.textContent = "Đang lấy vị trí…";
    try {
        const {coords} = await requestPosition();
        if (!autoMode || session !== locationSession) return;
        located = true;
        // Làm tròn đến 0,01 độ, tương đương khoảng 1 km theo vĩ độ.
        const query = new URLSearchParams({
            latitude: coords.latitude.toFixed(2),
            longitude: coords.longitude.toFixed(2),
            timezone: "auto", timeformat: "unixtime", forecast_days: "2",
            daily: "sunrise,sunset", hourly: "rain,showers",
            current: "temperature_2m,weather_code,rain,showers"
        });
        timeout = setTimeout(() => request.abort(), 10000);
        const response = await fetch("https://api.open-meteo.com/v1/forecast?" + query, {
            signal: request.signal, referrerPolicy: "no-referrer"
        });
        if (!response.ok) throw new Error("HTTP " + response.status);
        const data = await response.json();
        if (!autoMode || session !== locationSession) return;
        if (!Number.isFinite(data.current?.temperature_2m) ||
            !data.daily?.time?.length || !data.daily.sunset || !data.daily.sunrise ||
            !data.hourly?.time?.length || !data.hourly.rain || !data.hourly.showers) {
            throw new Error("Incomplete forecast");
        }
        weatherData = data;
        nextWeatherUpdate = Date.now() + weatherConfig.updateInterval;
        const c = data.current;
        localConditions.textContent = Math.round(c.temperature_2m) + "°C  ·  " +
            describeWeather(c.weather_code);
    } catch (e) {
        if (session !== locationSession || !autoMode) return;
        nextWeatherUpdate = Date.now() + weatherConfig.retryInterval;
        if (!located) {
            weatherData = null;
            locationDenied = e.code === 1 || !window.isSecureContext || !navigator.geolocation;
            localConditions.textContent = locationDenied ? "Chưa có quyền vị trí" : "Chưa lấy được vị trí";
        } else {
            // Không dùng dự báo của vị trí cũ nếu bạn vừa di chuyển.
            weatherData = null;
            localConditions.textContent = "Chưa có dữ liệu thời tiết";
        }
    } finally {
        clearTimeout(timeout);
        if (session === locationSession) forecastRequest = null;
    }
}
function getSolarData(date = new Date()) {
    const d = weatherData?.daily;
    if (!d) return null;
    const now = date.getTime() / 1000;
    const i = d.time.findIndex((start, j) =>
        start <= now && now < (d.time[j + 1] ?? start + 86400));
    if (i < 0 || !Number.isFinite(d.sunrise[i]) || !Number.isFinite(d.sunset[i])) return null;
    return { sunrise: d.sunrise[i], sunset: d.sunset[i] };
}
function getCurrentRainfall(date = new Date()) {
    if (!weatherData) return null;
    const now = date.getTime() / 1000;
    const c = weatherData.current;
    // Quy đổi lượng mưa trong khoảng đo hiện tại sang mm/giờ.
    if (c && c.interval > 0 && now >= c.time && now - c.time < c.interval &&
        Number.isFinite(c.rain) && Number.isFinite(c.showers)) {
        return (c.rain + c.showers) * 3600 / c.interval;
    }
    const h = weatherData.hourly;
    const i = h.time.findIndex(end => end > now && end - now <= 3600);
    if (i < 0 || !Number.isFinite(h.rain[i]) || !Number.isFinite(h.showers[i])) return null;
    return h.rain[i] + h.showers[i];
}
function getRainIntensity(mm) {
    if (mm === null) return null;
    return mm < .1 ? 0 : mm < 1 ? .3 : mm < 3 ? .55 : mm < 8 ? .8 : 1;
}
function applyAutoWeather() {
    if (!autoMode) return;
    // Không giả định đang mưa tại nơi mới nếu mất dữ liệu.
    const intensity = getRainIntensity(getCurrentRainfall()) ?? 0;
    if (weather.targetIntensity === intensity && weather.isRaining === (intensity > 0)) return;
    weather.isRaining = intensity > 0;
    weather.targetIntensity = intensity;
    updateControls();
}
