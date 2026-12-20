// ========================================
// CANVAS INITIALIZATION
// ========================================

const landscapeCanvas =
    document.getElementById("landscape");

const landscapeCtx =
    landscapeCanvas.getContext("2d");

const weatherCanvas =
    document.getElementById("weather");

const weatherCtx =
    weatherCanvas.getContext("2d");

// Canvas ẩn lưu khung cảnh cũ
const previousCanvas =
    document.createElement("canvas");

const previousCtx =
    previousCanvas.getContext("2d");

let width;
let height;
// Thời gian của khung hình trước
let lastTime = 0;


// ========================================
// TRANSITION CONFIGURATION
// ========================================

let isTransitioning = false;

let transitionStart = 0;

const transitionDuration = 1500;

let previousStarOpacity = 1;


// ========================================
// RENDER LANDSCAPE
// ========================================

function renderLandscape() {

    landscapeCtx.clearRect(
        0,
        0,
        width,
        height
    );

    // Bầu trời
    drawSky(
        landscapeCtx,
        width,
        height
    );

    // Mặt trời hoặc mặt trăng
    drawCelestialBody(
        landscapeCtx,
        width,
        height
    );

    // Các dãy núi
    drawMountains(
        landscapeCtx,
        width,
        height
    );

    // Rừng thông
    drawForest(
        landscapeCtx,
        width,
        height
    );

    // Hồ nước
    drawLake(
        landscapeCtx,
        width,
        height
    );

    // Phản chiếu phong cảnh
    drawReflection(
        landscapeCtx,
        width,
        height
    );

    // Phản chiếu ánh sáng
    drawLightReflection(
        landscapeCtx,
        width,
        height
    );
}


// ========================================
// RESIZE CANVAS
// ========================================

function resizeCanvas() {

    width = window.innerWidth;

    height = window.innerHeight;

    const dpr = window.devicePixelRatio || 1;

    // Landscape
    landscapeCanvas.width = width * dpr;
    landscapeCanvas.height = height * dpr;

    landscapeCtx.scale(dpr, dpr);

    // Weather
    weatherCanvas.width = width * dpr;
    weatherCanvas.height = height * dpr;

    weatherCtx.scale(dpr, dpr);

    // Previous Scene
    previousCanvas.width = width * dpr;
    previousCanvas.height = height * dpr;

    previousCtx.scale(dpr, dpr);

    // Dừng chuyển cảnh khi resize
    isTransitioning = false;

    // Vẽ phong cảnh
    renderLandscape();

    // Khởi tạo hiệu ứng
    createStars(width, height);

    createRipples(width, height);

    // Khởi tạo hệ thống mưa
    createRain(width, height);
}


// ========================================
// CHANGE SCENE
// ========================================

function changeScene(sceneName, automatic = false) {

    // Kiểm tra khung cảnh tồn tại
    if (!Object.hasOwn(scenes, sceneName)) {

        return;
    }

    // Chờ chuyển cảnh hoàn tất
    if (isTransitioning) {

        return;
    }

    // Khóa chuyển cảnh thủ công khi Auto đang bật
    if (autoMode && !automatic) {

        return;
    }

    // Nếu đang ở đúng khung cảnh
    if (currentScene === sceneName) {

        updateControls();

        return;
    }

    // Lưu độ sáng sao hiện tại
    previousStarOpacity =
        getScene().starOpacity;

    // Xóa Canvas cũ
    previousCtx.clearRect(
        0,
        0,
        width,
        height
    );

    // Sao chép phong cảnh hiện tại
    previousCtx.drawImage(
        landscapeCanvas,
        0,
        0,
        width,
        height
    );

    // Cập nhật khung cảnh mới
    currentScene = sceneName;

    // Đồng bộ giao diện
    updateControls();

    // Vẽ phong cảnh mới
    renderLandscape();

    // Bắt đầu chuyển cảnh
    transitionStart = performance.now();

    isTransitioning = true;

    console.log(
        "Current Scene:",
        currentScene
    );
}


// ========================================
// ANIMATION
// ========================================

function animate(timestamp) {

    // Thời gian tính bằng giây
    const time = timestamp / 1000;

    // Tính Delta Time
    const deltaTime = lastTime === 0
        ? 0
        : Math.min(
            (timestamp - lastTime) / 1000,
            0.05
        );

    lastTime = timestamp;

    // Xóa khung hình hiệu ứng cũ
    weatherCtx.clearRect(
        0,
        0,
        width,
        height
    );

    // ====================================
    // UPDATE WEATHER
    // ====================================

    updateWeather(deltaTime);

    updateRain(
        width,
        height,
        deltaTime
    );

    updateSplashes(deltaTime);

    // ====================================
    // SCENE TRANSITION
    // ====================================

    let starOpacity = getScene().starOpacity;

    if (isTransitioning) {

        const elapsed =
            timestamp - transitionStart;

        const progress = Math.max(
            0,
            Math.min(
                elapsed / transitionDuration,
                1
            )
        );

        const smooth =
            progress * progress *
            (3 - 2 * progress);

        weatherCtx.save();

        weatherCtx.globalAlpha = 1 - smooth;

        weatherCtx.drawImage(
            previousCanvas,
            0,
            0,
            width,
            height
        );

        weatherCtx.restore();

        starOpacity =
            previousStarOpacity +
            (getScene().starOpacity -
                previousStarOpacity) * smooth;

        if (progress >= 1) {

            isTransitioning = false;
        }
    }

    // ====================================
    // DRAW STARS
    // ====================================

    // Giảm độ sáng sao khi trời mưa
    starOpacity *=
        1 - weather.intensity * 0.85;

    if (starOpacity > 0) {

        weatherCtx.save();

        weatherCtx.globalAlpha = starOpacity;

        drawStars(
            weatherCtx,
            time
        );

        weatherCtx.restore();
    }

    // ========================================
    // DRAW ANIMATED CLOUDS
    // ========================================

    drawClouds(
        weatherCtx,
        time,
        width,
        height
    );

    // ========================================
    // DRAW SHOOTING STARS
    // ========================================

    drawMeteors(
        weatherCtx,
        time,
        width,
        height,
        starOpacity
    );

    // ====================================
    // DRAW WATER RIPPLES
    // ====================================

    drawRipples(
        weatherCtx,
        time,
        width,
        height
    );

    // ====================================
    // DRAW WEATHER OVERLAY
    // ====================================

    drawWeatherOverlay(
        weatherCtx,
        width,
        height
    );

    // ====================================
    // DRAW SPLASHES
    // ====================================

    drawSplashes(
        weatherCtx,
        width,
        height
    );

    // ====================================
    // DRAW RAIN
    // ====================================

    drawRain(weatherCtx);

    // Khung hình tiếp theo
    requestAnimationFrame(animate);
}


// ========================================
// KEYBOARD CONTROLS
// ========================================

window.addEventListener("keydown", (event) => {

    // Bỏ qua khi người dùng giữ phím
    if (event.repeat) return;

    // Không ảnh hưởng phím tắt trình duyệt
    if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
    }

    switch (event.key.toLowerCase()) {

        case "1":

            changeScene("day");

            break;

        case "2":

            changeScene("sunset");

            break;

        case "3":

            changeScene("night");

            break;

        case "r":

            toggleRain();

            break;
        
        case "a":

            toggleAutoMode();

            break;
    }
});


// ========================================
// INITIALIZATION
// ========================================

window.addEventListener(
    "resize",
    resizeCanvas
);

// Khôi phục cài đặt
loadSettings();

// Khởi tạo Canvas
resizeCanvas();

// Đồng bộ giao diện
updateControls();

// Khởi chạy Animation
requestAnimationFrame(animate);

// Kiểm tra Auto ngay khi khởi động
updateAutoScene();

// Kiểm tra trạng thái mỗi 10 giây
setInterval(updateAutoScene, 10000);