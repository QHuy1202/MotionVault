// Hàm vẽ bầu trời
// Vẽ bầu trời theo khung cảnh
function drawSky(ctx, width, height) {

    const scene = getScene();

    const gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        height * 0.72
    );

    gradient.addColorStop(0, scene.sky[0]);

    gradient.addColorStop(0.55, scene.sky[1]);

    gradient.addColorStop(1, scene.sky[2]);

    ctx.fillStyle = gradient;

    ctx.fillRect(0, 0, width, height);
}

// Vẽ mặt trăng
// Vẽ mặt trăng và quầng sáng
function drawMoon(ctx, width, height) {

    const moonX = width * 0.75;
    const moonY = height * 0.22;
    const radius = Math.min(width, height) * 0.055;

    // Tạo quầng sáng
    const glow = ctx.createRadialGradient(
        moonX, moonY, radius * 0.5,
        moonX, moonY, radius * 4
    );

    glow.addColorStop(0, "rgba(200, 230, 255, 0.6)");
    glow.addColorStop(0.3, "rgba(160, 210, 255, 0.25)");
    glow.addColorStop(0.6, "rgba(130, 190, 255, 0.1)");
    glow.addColorStop(1, "rgba(130, 190, 255, 0)");

    ctx.fillStyle = glow;

    ctx.beginPath();

    ctx.arc(
        moonX,
        moonY,
        radius * 4,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Vẽ mặt trăng
    ctx.beginPath();

    ctx.arc(
        moonX,
        moonY,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "#E6F2FF";

    ctx.fill();
    ctx.closePath();
}

// Vẽ mặt trời
function drawSun(ctx, width, height) {

    const scene = getScene();

    const sunX = width * 0.75;

    const sunY = height * scene.sunY;

    const radius =
        Math.min(width, height) * scene.sunRadius;

    const light = scene.lightColor;

    ctx.save();

    // Quầng sáng bên ngoài
    const glow = ctx.createRadialGradient(
        sunX, sunY, radius * 0.3,
        sunX, sunY, radius * 5
    );

    glow.addColorStop(
        0,
        `rgba(${light}, 0.8)`
    );

    glow.addColorStop(
        0.3,
        `rgba(${light}, 0.35)`
    );

    glow.addColorStop(
        0.6,
        `rgba(${light}, 0.12)`
    );

    glow.addColorStop(
        1,
        `rgba(${light}, 0)`
    );

    ctx.fillStyle = glow;

    ctx.beginPath();

    ctx.arc(
        sunX,
        sunY,
        radius * 5,
        0,
        Math.PI * 2
    );

    ctx.fill();

    // Mặt trời
    ctx.beginPath();

    ctx.arc(
        sunX,
        sunY,
        radius,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = scene.sunColor;

    ctx.fill();

    ctx.restore();
}

// Vẽ mặt trời hoặc mặt trăng
function drawCelestialBody(ctx, width, height) {

    const scene = getScene();

    if (scene.showMoon) {

        drawMoon(ctx, width, height);

    } else {

        drawSun(ctx, width, height);
    }
}

// Danh sách các ngôi sao
const stars = [];

// Khởi tạo các ngôi sao
function createStars(width, height) {

    stars.length = 0;

    const starCount = 250;

    const moonX = width * 0.75;
    const moonY = height * 0.22;
    const moonRadius = Math.min(width, height) * 0.055;

    for (let i = 0; i < starCount; i++) {

        const x = Math.random() * width;
        const y = Math.random() * height * 0.43;

        // Tính khoảng cách từ sao đến mặt trăng
        const distance = Math.hypot(
            x - moonX,
            y - moonY
        );

        // Không tạo sao bên trong mặt trăng
        if (distance < moonRadius * 1.2) {
            continue;
        }

        stars.push({
            x: x,
            y: y,
            radius: Math.random() * 1.3 + 0.3,
            opacity: Math.random() * 0.6 + 0.4,
            speed: Math.random() * 2 + 0.5,
            phase: Math.random() * Math.PI * 2
        });
    }
}

// Vẽ các ngôi sao
// Vẽ sao nhấp nháy
function drawStars(ctx, time) {

    stars.forEach(star => {

        // Tính độ sáng thay đổi theo thời gian
        const brightness =
            star.opacity * (
                0.65 +
                0.35 * Math.sin(
                    time * star.speed + star.phase
                )
            );

        ctx.beginPath();

        ctx.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(255, 255, 255, ${brightness})`;

        ctx.fill();
    });
}

// Vẽ một dãy núi
function drawMountain(
    ctx,
    width,
    height,
    baseHeight,
    amplitude,
    frequency,
    color,
    offset
) {

    ctx.beginPath();

    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x++) {

        const normalizedX = x / width;

        const y =
            height * baseHeight
            + Math.sin(
                normalizedX * frequency + offset
            ) * height * amplitude

            + Math.sin(
                normalizedX * frequency * 2.3 + offset
            ) * height * amplitude * 0.4

            + Math.sin(
                normalizedX * frequency * 5.7 + offset
            ) * height * amplitude * 0.15

            + Math.sin(
                normalizedX * frequency * 13 + offset
            ) * height * amplitude * 0.05;

        ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);

    ctx.closePath();

    ctx.fillStyle = color;

    ctx.fill();
}

// Vẽ toàn bộ các dãy núi
// Vẽ các lớp núi
function drawMountains(ctx, width, height) {

    const colors = getScene().mountains;

    drawMountain(
        ctx, width, height,
        0.56,
        0.075,
        9,
        colors[0],
        0
    );

    drawMountain(
        ctx, width, height,
        0.65,
        0.08,
        11,
        colors[1],
        2
    );

    drawMountain(
        ctx, width, height,
        0.75,
        0.09,
        8,
        colors[2],
        4
    );

    drawMountain(
        ctx, width, height,
        0.86,
        0.08,
        7,
        colors[3],
        6
    );
}

// Vẽ một cây thông
function drawPineTree(ctx, x, y, size, color) {

    ctx.save();

    ctx.fillStyle = color;

    // Thân cây
    ctx.fillRect(
        x - size * 0.025,
        y - size * 0.8,
        size * 0.05,
        size * 0.8
    );

    // Số tầng lá
    const layers = 7;

    for (let i = 0; i < layers; i++) {

        const ratio = i / layers;

        const treeWidth = size * (
            0.035 + ratio * 0.16
        );

        const treeY = y - size
            + i * size * 0.105;

        const layerHeight = size * 0.26;

        ctx.beginPath();

        // Đỉnh
        ctx.moveTo(x, treeY);

        // Cạnh trái
        ctx.lineTo(
            x - treeWidth,
            treeY + layerHeight
        );

        // Cạnh phải
        ctx.lineTo(
            x + treeWidth,
            treeY + layerHeight
        );

        ctx.closePath();

        ctx.fill();
    }

    ctx.restore();
}

// Vẽ rừng thông
function drawForest(ctx, width, height) {

    const forestColors = getScene().forest;

    const lakeY = height * LAKE_LEVEL;

    // Tạo số ngẫu nhiên cố định
    let seed = 12345;

    function random() {

        seed = (seed * 16807) % 2147483647;

        return seed / 2147483647;
    }

    // Lớp rừng phía xa
    for (let i = 0; i < 350; i++) {

        const x = random() * width;

        const size = height * (
            0.015 + random() * 0.035
        );

        drawPineTree(
            ctx,
            x,
            lakeY,
            size,
            "#102A3D"
        );
    }

    // Rừng bên trái
    for (let i = 0; i < 100; i++) {

        const x = random() * width * 0.3;

        const distance = 1 - x / (width * 0.3);

        const size = height * (
            0.04 + random() * 0.2 * distance
        );

        drawPineTree(
            ctx,
            x,
            lakeY,
            size,
            "#071B2A"
        );
    }

    // Rừng bên phải
    for (let i = 0; i < 100; i++) {

        const x = width - random() * width * 0.3;

        const distance = 1 -
            (width - x) / (width * 0.3);

        const size = height * (
            0.04 + random() * 0.2 * distance
        );

        drawPineTree(
            ctx,
            x,
            lakeY,
            size,
            "#071B2A"
        );
    }
}