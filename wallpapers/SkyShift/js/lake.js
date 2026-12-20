// Vị trí bắt đầu của hồ nước
const LAKE_LEVEL = 0.72;

// Vẽ hồ nước
// Vẽ hồ nước theo khung cảnh
function drawLake(ctx, width, height) {

    const lakeY = height * LAKE_LEVEL;

    const colors = getScene().lake;

    const gradient = ctx.createLinearGradient(
        0,
        lakeY,
        0,
        height
    );

    gradient.addColorStop(0, colors[0]);

    gradient.addColorStop(0.3, colors[1]);

    gradient.addColorStop(0.7, colors[2]);

    gradient.addColorStop(1, colors[3]);

    ctx.fillStyle = gradient;

    ctx.fillRect(
        0,
        lakeY,
        width,
        height - lakeY
    );
}

// Vẽ phản chiếu phong cảnh trên hồ
function drawReflection(ctx, width, height) {

    const lakeY = height * LAKE_LEVEL;

    const lakeHeight = height - lakeY;

    const canvas = ctx.canvas;

    const scaleX = canvas.width / width;
    const scaleY = canvas.height / height;

    // Lưu trạng thái Canvas
    ctx.save();

    // Giảm độ rõ của hình phản chiếu
    ctx.globalAlpha = 0.45;

    // Di chuyển gốc tọa độ đến mặt hồ
    ctx.translate(0, lakeY);

    // Lật ngược hình ảnh theo chiều dọc
    ctx.scale(1, -1);

    // Lấy phần phong cảnh phía trên mặt hồ
    ctx.drawImage(
        canvas,

        0,
        (lakeY - lakeHeight) * scaleY,
        width * scaleX,
        lakeHeight * scaleY,

        0,
        -lakeHeight,
        width,
        lakeHeight
    );

    // Khôi phục trạng thái Canvas
    ctx.restore();
}

// Vẽ ánh sáng phản chiếu trên hồ
function drawLightReflection(ctx, width, height) {

    const scene = getScene();

    const light = scene.lightColor;

    const lightX = width * 0.75;

    const lakeY = height * LAKE_LEVEL;

    const lakeHeight = height - lakeY;

    ctx.save();

    ctx.beginPath();

    ctx.rect(
        0,
        lakeY,
        width,
        lakeHeight
    );

    ctx.clip();

    ctx.translate(
        lightX,
        lakeY + lakeHeight * 0.35
    );

    ctx.scale(0.28, 1);

    const glow = ctx.createRadialGradient(
        0, 0, 0,
        0, 0, lakeHeight
    );

    glow.addColorStop(
        0,
        `rgba(${light}, 0.40)`
    );

    glow.addColorStop(
        0.5,
        `rgba(${light}, 0.15)`
    );

    glow.addColorStop(
        1,
        `rgba(${light}, 0)`
    );

    ctx.fillStyle = glow;

    ctx.fillRect(
        -lakeHeight,
        -lakeHeight,
        lakeHeight * 2,
        lakeHeight * 2
    );

    ctx.restore();
}

// Danh sách gợn sóng
const ripples = [];

// Khởi tạo gợn sóng
function createRipples(width, height) {

    ripples.length = 0;

    const lakeY = height * LAKE_LEVEL;

    const lakeHeight = height - lakeY;

    const moonX = width * 0.75;

    // Gợn sóng thông thường
    for (let i = 0; i < 400; i++) {

        ripples.push({

            x: Math.random() * width,

            y: lakeY + Math.random() * lakeHeight,

            length: Math.random() * 35 + 5,

            speed: Math.random() * 1.5 + 0.5,

            opacity: Math.random() * 0.12 + 0.03,

            phase: Math.random() * Math.PI * 2,

            isMoonlight: false

        });
    }

    // Gợn sóng phản chiếu ánh trăng
    for (let i = 0; i < 130; i++) {

        const depth = Math.random();

        const spread = width * (
            0.025 + depth * 0.055
        );

        ripples.push({

            x: moonX + (Math.random() - 0.5)
                * spread * 2,

            y: lakeY + depth * lakeHeight,

            length: Math.random() * 25 + 5,

            speed: Math.random() * 2 + 1,

            opacity: Math.random() * 0.4 + 0.1,

            phase: Math.random() * Math.PI * 2,

            isMoonlight: true

        });
    }
}

// Vẽ gợn sóng chuyển động
function drawRipples(ctx, time, width, height) {

    ctx.save();

    const lakeY = height * LAKE_LEVEL;

    // Chỉ vẽ trong phạm vi hồ nước
    ctx.beginPath();

    ctx.rect(
        0,
        lakeY,
        width,
        height - lakeY
    );

    ctx.clip();

    ripples.forEach(ripple => {

        const movement = Math.sin(
            time * ripple.speed + ripple.phase
        );

        // Chuyển động ngang
        const x = ripple.x + movement * 6;

        // Chuyển động dọc
        const y = ripple.y + movement * 1.5;

        // Thay đổi độ sáng
        const opacity = ripple.opacity * (
            0.6 + 0.4 * movement
        );

        // Thay đổi chiều dài gợn sóng
        const length = ripple.length * (
            1 + movement * 0.2
        );

        if (ripple.isMoonlight) {

            const light = getScene().lightColor;

            ctx.fillStyle =
                `rgba(${light}, ${opacity})`;

        } else {

            ctx.fillStyle =
                `rgba(190, 220, 245, ${opacity})`;
        }

        ctx.fillRect(
            x,
            y,
            length,
            1
        );
    });

    ctx.restore();
}