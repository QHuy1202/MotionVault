// ========================================
// CLOUD COLOR CONFIGURATION
// ========================================

const cloudTints = {

    day: [
        "#FFFBE5",
        "#F0FAFF",
        "#B0DAFA",
        0.68
    ],

    sunset: [
        "#BF85BB",
        "#FFBCA2",
        "#FFDF99",
        0.67
    ],

    night: [
        "#A1C4FA",
        "#668BC4",
        "#455C96",
        0.34
    ]
};

// ========================================
// CLOUD LAYERS
// ========================================

const cloudBands = [

    // X, Y, Width, Height, Speed, Opacity

    [0.13, 0.085, 0.37, 0.10, 0.004, 0.65],

    [0.58, 0.145, 0.32, 0.17, 0.006, 0.90],

    [0.94, 0.075, 0.29, 0.09, 0.004, 0.60],

    [0.03, 0.335, 0.42, 0.11, 0.007, 0.85],

    [0.47, 0.375, 0.39, 0.06, 0.005, 0.72],

    [0.86, 0.295, 0.40, 0.13, 0.008, 0.94]

];

// ========================================
// GENERATE CLOUD TEXTURE
// ========================================

function makeCloud(seed, colors) {

    // Tạo Canvas ẩn
    const image = document.createElement("canvas");

    image.width = 512;
    image.height = 144;

    const g = image.getContext("2d");


    // Tạo số ngẫu nhiên có seed
    function rand() {

        seed = seed * 16807 % 2147483647;

        return seed / 2147483647;
    }


    // Tạo các cụm hơi nước
    for (let i = 0; i < 125; i++) {

        const u = rand() * 2 - 1;

        const h = (1 - u * u) * (
            0.66 +
            0.34 * Math.cos(8 * u + seed % 3)
        );

        const x = 256 + u * 194;

        const y = 98 - h * (
            12 + 52 * rand()
        );

        const r = (6 + rand() * 25) *
            (0.5 + h * 0.5);

        g.save();

        g.translate(x, y);

        g.scale(
            1.8,
            i % 4 === 0 ? 0.25 : 1
        );

        // Tạo vùng hơi nước mềm
        const mist = g.createRadialGradient(
            0, 0, 0,
            0, 0, r
        );

        mist.addColorStop(
            0,
            "rgba(255,255,255,0.65)"
        );

        mist.addColorStop(
            0.55,
            "rgba(255,255,255,0.38)"
        );

        mist.addColorStop(
            1,
            "rgba(255,255,255,0)"
        );

        g.fillStyle = mist;

        g.fillRect(
            -r,
            -r,
            2 * r,
            2 * r
        );

        g.restore();
    }


    // Phủ màu lên hình dạng mây
    g.globalCompositeOperation = "source-in";

    const tint = g.createLinearGradient(
        0, 20,
        0, 107
    );

    tint.addColorStop(0, colors[0]);

    tint.addColorStop(0.62, colors[1]);

    tint.addColorStop(1, colors[2]);

    g.fillStyle = tint;

    g.fillRect(0, 0, 512, 144);

    return image;
}

// ========================================
// CLOUD CACHE
// ========================================

const cloudCache = {};

let lastCloudScene = null;

// ========================================
// DRAW ANIMATED CLOUDS
// ========================================

function drawClouds(ctx, time, w, h) {

    const scene = currentScene;

    // Tiến độ chuyển cảnh
    const t = isTransitioning

        ? Math.max(
            0,
            Math.min(
                1,
                (time * 1000 - transitionStart)
                / transitionDuration
            )
        )

        : 1;

    // Chuyển màu mượt
    const fade = t * t * (3 - 2 * t);

    ctx.save();


    // Vẽ một lớp mây
    function layer(key, alpha) {

        if (!key || alpha <= 0) return;

        const colors = cloudTints[key];


        // Chỉ tạo texture khi chưa có
        if (!cloudCache[key]) {

            cloudCache[key] = cloudBands.map(

                (_, i) => makeCloud(
                    105 + i * 83,
                    colors
                )

            );
        }


        // Vẽ từng cụm mây
        cloudBands.forEach((cloud, i) => {

            const [
                x,
                y,
                size,
                tall,
                speed,
                opacity
            ] = cloud;

            const span = 1 + size;


            // Trôi ngang
            const left = (
                x + size / 2 + time * speed
            ) % span - size;


            // Dao động nhẹ theo chiều dọc
            const top =
                y - tall / 2 +
                0.005 * Math.sin(
                    time * 0.22 + i
                );


            // Độ trong suốt
            ctx.globalAlpha =
                alpha * opacity * colors[3];


            // Vẽ mây
            ctx.drawImage(
                cloudCache[key][i],

                left * w,
                top * h,

                size * w,
                tall * h
            );
        });
    }


    // Làm mờ mây của cảnh cũ
    layer(lastCloudScene, 1 - fade);

    // Hiển thị mây của cảnh mới
    layer(scene, fade);


    // Lưu khung cảnh hiện tại
    if (t === 1) {

        lastCloudScene = scene;
    }

    ctx.restore();
}