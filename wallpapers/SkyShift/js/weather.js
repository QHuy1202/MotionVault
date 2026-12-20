// ========================================
// WEATHER CONFIGURATION
// ========================================

const weather = {

    // Trạng thái mưa
    isRaining: false,

    // Cường độ mưa hiện tại
    intensity: 0,

    // Cường độ mưa mục tiêu
    targetIntensity: 0,

    // Tốc độ chuyển đổi thời tiết
    transitionSpeed: 0.5,

    // Hướng và độ mạnh của gió
    wind: -0.18,

    // Số lượng hạt mưa
    rainCount: 450,

    // Độ tối của phong cảnh khi mưa
    darkness: 0.25
};

// Danh sách hạt mưa
const raindrops = [];

// Danh sách vòng nước
const splashes = [];

// ========================================
// MANUAL RAIN CONTROL
// ========================================

function toggleRain() {

    // Không cho phép thao tác khi Auto bật
    if (autoMode) {

        return;
    }

    weather.isRaining = !weather.isRaining;

    weather.targetIntensity =
        weather.isRaining ? 1 : 0;

    updateControls();

    console.log(
        "Manual Rain:",
        weather.isRaining ? "ON" : "OFF"
    );
}

// ========================================
// CREATE A SINGLE RAINDROP
// ========================================

function createRaindrop(width, height, initial = false) {

    // Độ sâu của hạt mưa
    const depth = Math.random();

    // Một số hạt sẽ chạm mặt hồ
    const hitsLake = Math.random() < 0.15;

    const lakeY = height * LAKE_LEVEL;

    const lakeHeight = height - lakeY;

    // Vị trí kết thúc của hạt mưa
    const endY = hitsLake
        ? lakeY + Math.random() * lakeHeight
        : height + 40;

    return {

        // Vị trí ngang
        x: Math.random() * width,

        // Vị trí dọc
        y: initial
            ? Math.random() * endY
            : -Math.random() * height * 0.2,

        // Chiều dài hạt mưa
        length: 8 + depth * 22,

        // Tốc độ rơi (pixel/giây)
        speed: height * (0.65 + depth * 0.85),

        // Độ dày
        thickness: 0.5 + depth * 1.2,

        // Độ trong suốt
        opacity: 0.15 + depth * 0.45,

        // Độ sâu
        depth: depth,

        // Kiểm tra va chạm với hồ
        hitsLake: hitsLake,

        // Điểm kết thúc
        endY: endY
    };
}

// ========================================
// INITIALIZE RAIN
// ========================================

function createRain(width, height) {

    raindrops.length = 0;

    splashes.length = 0;

    for (let i = 0; i < weather.rainCount; i++) {

        const drop = createRaindrop(
            width,
            height,
            true
        );

        raindrops.push(drop);
    }
}

// ========================================
// UPDATE RAIN
// ========================================

function updateRain(width, height, deltaTime) {

    if (weather.intensity <= 0) return;

    for (let i = 0; i < raindrops.length; i++) {

        const drop = raindrops[i];

        // Di chuyển theo chiều dọc
        drop.y += drop.speed * deltaTime;

        // Di chuyển theo hướng gió
        drop.x +=
            weather.wind * drop.speed * deltaTime;

        // Khi hạt mưa ra khỏi cạnh trái
        if (drop.x < -30) {

            drop.x = width + 30;
        }

        // Khi hạt mưa ra khỏi cạnh phải
        if (drop.x > width + 30) {

            drop.x = -30;
        }

        // Khi hạt mưa chạm điểm kết thúc
        if (drop.y >= drop.endY) {

            // Kiểm tra hạt mưa chạm mặt hồ
            if (drop.hitsLake) {

                createSplash(
                    drop.x,
                    drop.endY
                );
            }

            // Tạo lại hạt mưa
            raindrops[i] = createRaindrop(
                width,
                height
            );
        }
    }
}

// ========================================
// DRAW RAIN
// ========================================

function drawRain(ctx) {

    if (weather.intensity <= 0) return;

    ctx.save();

    ctx.lineCap = "round";

    raindrops.forEach(drop => {

        const opacity =
            drop.opacity * weather.intensity;

        ctx.strokeStyle =
            `rgba(190, 220, 255, ${opacity})`;

        ctx.lineWidth = drop.thickness;

        ctx.beginPath();

        // Điểm bắt đầu
        ctx.moveTo(
            drop.x,
            drop.y
        );

        // Điểm kết thúc
        ctx.lineTo(
            drop.x - weather.wind * drop.length,
            drop.y - drop.length
        );

        ctx.stroke();
    });

    ctx.restore();
}

// ========================================
// CREATE SPLASH
// ========================================

function createSplash(x, y) {

    splashes.push({

        x: x,

        y: y,

        // Bán kính ban đầu
        radius: 1,

        // Bán kính tối đa
        maxRadius: 5 + Math.random() * 12,

        // Tốc độ lan rộng
        speed: 15 + Math.random() * 20,

        // Độ sáng ban đầu
        opacity: 0.45,

        // Thời gian tồn tại
        life: 1
    });
}

// ========================================
// UPDATE SPLASHES
// ========================================

function updateSplashes(deltaTime) {

    for (let i = splashes.length - 1; i >= 0; i--) {

        const splash = splashes[i];

        // Tăng bán kính
        splash.radius +=
            splash.speed * deltaTime;

        // Giảm thời gian tồn tại
        splash.life =
            1 - splash.radius / splash.maxRadius;

        // Xóa khi vòng nước biến mất
        if (splash.life <= 0) {

            splashes.splice(i, 1);
        }
    }
}

// ========================================
// DRAW SPLASHES
// ========================================

function drawSplashes(ctx, width, height) {

    if (splashes.length === 0) return;

    const lakeY = height * LAKE_LEVEL;

    ctx.save();

    // Giới hạn vùng vẽ trong hồ
    ctx.beginPath();

    ctx.rect(
        0,
        lakeY,
        width,
        height - lakeY
    );

    ctx.clip();

    splashes.forEach(splash => {

        const opacity =
            splash.opacity *
            splash.life *
            weather.intensity;

        ctx.strokeStyle =
            `rgba(200, 230, 255, ${opacity})`;

        ctx.lineWidth = 0.8;

        ctx.beginPath();

        ctx.ellipse(
            splash.x,
            splash.y,
            splash.radius,
            splash.radius * 0.25,
            0,
            0,
            Math.PI * 2
        );

        ctx.stroke();
    });

    ctx.restore();
}

// ========================================
// UPDATE WEATHER
// ========================================

function updateWeather(deltaTime) {

    const change =
        weather.transitionSpeed * deltaTime;

    if (weather.intensity < weather.targetIntensity) {

        weather.intensity = Math.min(
            weather.intensity + change,
            weather.targetIntensity
        );

    } else if (
        weather.intensity > weather.targetIntensity
    ) {

        weather.intensity = Math.max(
            weather.intensity - change,
            weather.targetIntensity
        );
    }
}

// ========================================
// WEATHER OVERLAY
// ========================================

function drawWeatherOverlay(ctx, width, height) {

    if (weather.intensity <= 0) return;

    ctx.save();

    const darkness =
        weather.darkness * weather.intensity;

    const gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        height
    );

    gradient.addColorStop(
        0,
        `rgba(10, 20, 35, ${darkness * 1.5})`
    );

    gradient.addColorStop(
        0.5,
        `rgba(15, 30, 45, ${darkness})`
    );

    gradient.addColorStop(
        1,
        `rgba(15, 30, 45, ${darkness * 0.6})`
    );

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        0,
        width,
        height
    );

    ctx.restore();
}