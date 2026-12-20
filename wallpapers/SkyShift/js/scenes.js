// ========================================
// SCENE CONFIGURATION
// ========================================

const scenes = {

    night: {

        name: "Night",

        // Bầu trời
        sky: [
            "#081226",
            "#1B3A5C",
            "#5A91B8"
        ],

        // Các lớp núi
        mountains: [
            "#355A78",
            "#234560",
            "#142F48",
            "#081B2C"
        ],

        // Rừng thông
        forest: [
            "#102A3D",
            "#071B2A"
        ],

        // Hồ nước
        lake: [
            "#315A76",
            "#23435D",
            "#102C42",
            "#061522"
        ],

        // Ánh sáng phản chiếu
        lightColor: "200, 230, 255",

        // Mặt trăng
        showMoon: true,

        // Độ sáng của sao
        starOpacity: 1
    }
};

// Khung cảnh mặc định
let currentScene = "night";

// Lấy dữ liệu khung cảnh hiện tại
function getScene() {

    return scenes[currentScene];
}

// ========================================
// DAY SCENE
// ========================================

scenes.day = {

    name: "Day",

    // Bầu trời
    sky: [
        "#398ED1",
        "#87CEEB",
        "#E0F7FF"
    ],

    // Các lớp núi
    mountains: [
        "#91B8C8",
        "#6597A6",
        "#407A80",
        "#245A61"
    ],

    // Rừng thông
    forest: [
        "#275E54",
        "#123F36"
    ],

    // Hồ nước
    lake: [
        "#79C9D5",
        "#4CA4BD",
        "#277994",
        "#124C68"
    ],

    // Mặt trời
    sunColor: "#FFFCE0",

    sunY: 0.20,

    sunRadius: 0.055,

    // Ánh sáng
    lightColor: "255, 245, 190",

    showMoon: false,

    starOpacity: 0
};

// ========================================
// SUNSET SCENE
// ========================================

scenes.sunset = {

    name: "Sunset",

    // Bầu trời
    sky: [
        "#49366E",
        "#DB718B",
        "#FFD28A"
    ],

    // Các lớp núi
    mountains: [
        "#B66D86",
        "#874F72",
        "#57395C",
        "#302344"
    ],

    // Rừng thông
    forest: [
        "#34233F",
        "#1B152B"
    ],

    // Hồ nước
    lake: [
        "#F6A786",
        "#C77584",
        "#77466C",
        "#302344"
    ],

    // Mặt trời
    sunColor: "#FFF0B3",

    sunY: 0.37,

    sunRadius: 0.07,

    // Ánh sáng
    lightColor: "255, 190, 115",

    showMoon: false,

    starOpacity: 0.12
};

// ========================================
// AUTO SCENE CONFIGURATION
// ========================================

// Mặc định tắt chế độ tự động
let autoMode = false;

// Cấu hình thời gian
const sceneSchedule = {

    day: 6,

    sunset: 17,

    night: 19
};

// ========================================
// GET SCENE BY TIME
// ========================================

// ========================================
// SMART SCENE BY TIME
// ========================================

function getSceneByTime(date = new Date()) {

    const solar = getSolarData(date);

    // Khi có dữ liệu API
    if (solar) {

        const now = date.getTime() / 1000;

        // Trước khi mặt trời lặn 45 phút
        const sunsetStart =
            solar.sunset - 45 * 60;

        // Sau khi mặt trời lặn 20 phút
        const nightStart =
            solar.sunset + 20 * 60;

        // Ban đêm
        if (
            now < solar.sunrise ||
            now >= nightStart
        ) {

            return "night";
        }

        // Hoàng hôn
        if (now >= sunsetStart) {

            return "sunset";
        }

        // Ban ngày
        return "day";
    }

    // ====================================
    // FALLBACK WHEN OFFLINE
    // ====================================

    const hour = date.getHours();

    if (
        hour >= sceneSchedule.day &&
        hour < sceneSchedule.sunset
    ) {

        return "day";
    }

    if (
        hour >= sceneSchedule.sunset &&
        hour < sceneSchedule.night
    ) {

        return "sunset";
    }

    return "night";
}

// ========================================
// SMART AUTO MODE
// ========================================

async function updateAutoScene() {

    if (!autoMode) return;

    // Cập nhật thời tiết nếu đến hạn
    await fetchWeatherData();

    // Kiểm tra lại vì người dùng có thể
    // đã tắt Auto trong lúc chờ API
    if (!autoMode) return;

    // Xác định khung cảnh
    const newScene = getSceneByTime();

    if (newScene !== currentScene) {

        changeScene(newScene, true);
    }

    // Cập nhật mưa
    applyAutoWeather();
}

// ========================================
// STORAGE CONFIGURATION
// ========================================

const STORAGE_KEY = "skyshift_settings_v1";

// ========================================
// SAVE SETTINGS
// ========================================

function saveSettings() {

    const settings = {

        scene: currentScene,

        rain: weather.isRaining,

        autoMode: autoMode
    };

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(settings)
        );

    } catch (error) {

        console.warn(
            "Cannot save settings:",
            error
        );
    }
}

// ========================================
// LOAD SETTINGS
// ========================================

function loadSettings() {

    try {

        const savedData =
            localStorage.getItem(STORAGE_KEY);

        // Chưa có dữ liệu
        if (!savedData) {

            return;
        }

        const settings =
            JSON.parse(savedData);

        if (!settings || typeof settings !== "object") {

            return;
        }

        // Khôi phục Auto Mode
        autoMode = settings.autoMode === true;

        // Khôi phục khung cảnh
        if (autoMode) {

            currentScene = getSceneByTime();

        } else if (
            Object.hasOwn(scenes, settings.scene)
        ) {

            currentScene = settings.scene;
        }

        // Khôi phục trạng thái mưa
        weather.isRaining =
            settings.rain === true;

        weather.intensity =
            weather.isRaining ? 1 : 0;

        weather.targetIntensity =
            weather.intensity;

        console.log(
            "Settings loaded:",
            settings
        );

    } catch (error) {

        console.warn(
            "Cannot load settings:",
            error
        );
    }
}