// ========================================
// RESIZE
// ========================================

function resize() {

    W = H * innerWidth / innerHeight;

    D = Math.min(
        2,
        innerHeight * devicePixelRatio / H
    );

    sky.forEach(city);

    prepare(canvas);

    seed = 94;

    X = W * (W < 720 ? 0.685 : 0.774);

    Y = W < 720 ? 414 : 342;

    rays = [];
    drops = [];


    // Generate spider web

    for (let i = 0; i < 33; i++) {

        const a =
            TAU * (i + rand() * 0.44) / 33;

        const dx = Math.cos(a);
        const dy = Math.sin(a);

        const ax = dx * (
            dx > 0
                ? W - X
                : W * (W < 720 ? 0.46 : 0.284)
        );

        const ay = dy * (
            dy > 0 ? 676 - Y : Y
        );

        const k = 1 / Math.max(
            Math.abs(dx),
            Math.abs(dy)
        );

        let x = ax * k;
        let y = ay * k;

        if (
            dx < 0 &&
            Math.abs(dx) > Math.abs(dy)
        ) {

            x += W *
                (W < 720 ? 0.04 : 0.058) *
                (1 - Math.abs(dy / dx));
        }

        const rings = [];

        const scale = r(0.93, 1.06);

        for (let n = 0; n < 17; n++) {

            const f = (
                0.035 +
                0.027 * n +
                n * n * 0.00152
            ) * scale;

            rings.push([

                f * ax +
                Math.sin(i + n * 0.5) * 3,

                f * ay * (
                    W < 720 && ay < 0
                        ? 0.57
                        : 1
                ),

                r(2, 10),

                rand() > 0.09,

                rand()
            ]);
        }

        rings.push([x, y, 0, false, 0]);

        rays.push(rings);
    }


    // Generate rain

    for (let j = 0; j < W * 0.52; j++) {

        drops.push([
            rand() * W,
            rand() * 800,
            r(0.3, 1.52)
        ]);
    }
}


// ========================================
// RED SPIDER
// ========================================

function spider(x, y) {

    g.save();

    g.translate(x, y);

    const scale = Math.min(1, W / 860);

    g.scale(scale, scale);

    g.rotate(
        0.12 * Math.sin(t * 0.7)
        + sx * 0.08
    );

    glow(0, -9, 86, "#ff002e59");


    // Spider legs

    const legs = [
        [25, -20, 48, -48, 55, -87],
        [34, -7, 64, -21, 88, -55],
        [27, 15, 63, 15, 88, 39],
        [23, 26, 48, 50, 45, 89]
    ];

    for (let side of [-1, 1]) {

        for (let j = 0; j < 4; j++) {

            const [a, b, c, d, e, f] =
                legs[j];

            const path = [
                [4, 6],
                [a, b],
                [
                    c,
                    d + 4 * Math.sin(
                        2 * t + j + side
                    )
                ],
                [e, f]
            ];

            for (let i = 0; i < 3; i++) {

                const [u, v] = path[i];

                const [k, l] = path[i + 1];

                line(
                    u * side, v,
                    k * side, l,
                    "#100718",
                    6 - i * 1.8
                );

                line(
                    u * side, v - 1,
                    k * side, l - 1,
                    "#ee102b",
                    3.7 - i * 1.3
                );

                line(
                    u * side, v - 2,
                    k * side, l - 2,
                    "#ff9b85",
                    0.8
                );

                dot(
                    k * side,
                    l,
                    2 - i,
                    "#ff2035"
                );
            }
        }
    }


    // Spider body

    const bodyParts = [
        [0, -16, 16, 22],
        [0, 9, 11, 13],
        [0, 20, 7, 5]
    ];

    for (let [a, b, c, d] of bodyParts) {

        const gradient = g.createRadialGradient(
            a - 6,
            b - 8,
            1,
            a,
            b,
            c * 1.32
        );

        [
            "#fff0d0",
            "#ff493b",
            "#e00020",
            "#650018",
            "#110514"
        ].forEach((color, index) => {

            gradient.addColorStop(
                index / 4,
                color
            );
        });

        g.fillStyle = gradient;

        g.beginPath();

        g.ellipse(
            a, b, c, d,
            0, 0, TAU
        );

        g.fill();

        g.strokeStyle = "#ff4555";

        g.lineWidth = 1;

        g.stroke();
    }

    line(-7, -15, 0, -5, "#570019", 3);

    line(7, -15, 0, -5, "#570019", 3);

    dot(-2, 21, 1, "white");

    dot(2, 21, 1, "white");

    g.restore();
}


// ========================================
// INTERACTIVE SPIDER WEB
// ========================================

function web() {

    const dt = t - hit;

    const impact = dt < 1.65
        ? Math.sin(dt * 19) * Math.exp(-dt * 3)
        : 0;

    const x =
        X +
        sx * 17 +
        6 * Math.sin(t * 0.72) +
        impact * 14;

    const y =
        Y +
        sy * 12 +
        5 * Math.cos(t * 0.8) +
        impact * 23;

    const net = rays.map(row =>

        row.map(([a, b], n) => {

            const f = 1 - (n / 17) ** 2;

            const distance = Math.hypot(
                a + X - hx,
                b + Y - hy
            );

            const q = dt * 700 - distance;

            const wave = dt < 2.5
                ? Math.exp(-q * q / 9400)
                    * Math.sin(q / 35)
                : 0;

            return [

                X + a + f * (
                    x - X + wave * 14
                ),

                Y + b + f * (
                    y - Y + wave * 25
                ),

                wave
            ];
        })
    );


    for (let i = 0; i < net.length; i++) {

        let previous = [x, y];

        const next = (i + 1) % net.length;

        const A = net[i][17];

        const B = net[next][17];

        if (A[0] < X || B[0] < X) {

            line(
                A[0], A[1],
                B[0], B[1],
                "#d8f5ff99",
                1.4
            );
        }

        net[i].forEach(([a, b, w], j) => {

            const [c, d] = net[next][j];

            const p = rays[i][j];

            line(
                ...previous,
                a, b,
                "#d4f1ffc2",
                i % 3 === 0 ? 1.2 : 0.75
            );

            previous = [a, b];


            // Curved web strands

            if (p[3]) {

                g.beginPath();

                g.moveTo(a, b);

                g.quadraticCurveTo(

                    (a + c) * 0.5 +
                    (x - a) * 0.019,

                    (b + d) * 0.5 +
                    p[2] +
                    (y - b) * 0.029,

                    c,
                    d
                );

                g.strokeStyle =
                    Math.abs(w) > 0.28
                        ? "#f9ffff"
                        : "#c7e7ff9e";

                g.lineWidth = 0.77;

                g.stroke();
            }


            // Water droplets

            if (p[4] > 0.53 && j > 2) {

                const size = (
                    0.9 + 2.2 * p[4] ** 8
                ) * (0.4 + rain * 0.6);

                dot(
                    a,
                    b + 1,
                    size,
                    "#092843cc"
                );

                dot(
                    a,
                    b + 1.6,
                    size * 0.73,
                    "#c3eaffbb"
                );

                dot(
                    a - 0.3,
                    b,
                    size * 0.42,
                    "white"
                );

                if (
                    Math.sin(t * 2 + 100 * p[4])
                    > 0.962
                ) {

                    glow(
                        a, b,
                        8,
                        "#a7eaffb0"
                    );
                }
            }
        });
    }

    spider(x, y);
}


// ========================================
// LIGHTNING
// ========================================

function storm() {

    flash = t;

    bolt = [];

    let x = W * r(0.26, 0.56);

    let y = -10;

    while (y < 425) {

        const a = x + r(-24, 24);

        const b = y + r(6, 26);

        bolt.push([x, y, a, b, 2]);

        x = a;
        y = b;

        if (rand() < 0.18) {

            let k = a;
            let l = b;

            for (let n = 0; n < 9; n++) {

                const v = k + r(0, 23);

                const u = l + r(2, 15);

                bolt.push([
                    k, l, v, u, 0.75
                ]);

                k = v;
                l = u;
            }
        }
    }

    if (sound && audio) {

        playThunder();
    }
}


// ========================================
// ANIMATION LOOP
// ========================================

let nextStorm = null;

let lastFrame = -100;

function frame(ms) {

    requestAnimationFrame(frame);

    // Limit rendering to approximately 40 FPS

    if (ms - lastFrame < 1000 / 40) {
        return;
    }

    lastFrame = ms;

    t = ms / 1000;


    // Smooth parallax

    sx += (tx - sx) * 0.09;

    sy += (ty - sy) * 0.09;

    rain += (
        weather.targetIntensity - rain
    ) * 0.08;

    for (const element of sky) {

        element.style.translate =
            `${-sx * 6}px ${-sy * 4}px`;
    }

    g.clearRect(0, 0, W, H);


    // ========================================
    // RANDOM LIGHTNING
    // ========================================

    if (!wet) {

        nextStorm = null;

        flash = -10;

    } else if (nextStorm === null) {

        nextStorm = t + r(4, 6);

    } else if (t >= nextStorm) {

        storm();

        nextStorm = t + r(4, 6);
    }


    // Twinkling stars

    if (mode === 2) {

        for (let i = 0; i < 24; i++) {

            const x = (i * 173.31) % W;

            const y = 32 + (i * 91.71) % 250;

            g.globalAlpha =
                0.25 +
                0.25 * Math.sin(t * 1.7 + i);

            dot(x, y, 1.25, "#e5f6ff");
        }

        g.globalAlpha = 1;
    }


    // Lightning rendering

    if (t - flash < 0.88) {

        g.globalAlpha =
            Math.exp(-(t - flash) * 4);

        rect(0, 0, W, H, "#c0e6ff62");

        g.shadowColor = "#91bfff";

        g.shadowBlur = 17;

        for (const [x, y, a, b, w] of bolt) {

            line(
                x, y,
                a, b,
                "#e8faff",
                w
            );
        }

        g.shadowBlur = 0;

        g.globalAlpha = 1;
    }


    // Metal frame

    const rim = [
        "#acddff",
        "#ffae81",
        "#6298ce"
    ][mode];

    for (let i = 0; i < 10; i++) {

        const x = W * (
            0.555 + i * 0.052
        );

        line(
            x, 0,
            x + 55,
            13 + i * 11,
            "#050c17",
            12
        );
    }

    line(
        W * 0.54, -10,
        W + 5, 110,
        "#050a12", 32
    );

    line(
        W * 0.54, 5,
        W, 125,
        rim + "99", 2
    );

    line(
        W * 0.975, -10,
        W * 0.975, 680,
        "#040915", 45
    );

    line(
        W * 0.975 - 22, 0,
        W * 0.975 - 22, 680,
        rim + "66", 3
    );


    // Draw spider web

    web();


    // Balcony

    const left =
        W * (W < 720 ? 0.21 : 0.49);

    for (
        let x = left + 13;
        x < W;
        x += 96
    ) {

        line(
            x, 684,
            x, 820,
            "#030914", 13
        );
    }

    rect(
        left, 674,
        W, 38,

        grad(
            674,
            38,
            rim,
            "#13253a",
            "#020710",
            "#020611"
        )
    );

    line(
        left, 675,
        W, 675,
        "#c6ecffbc",
        1.5
    );


    // Rain animation

    if (rain > 0.01) {

        for (const [u, v, s] of drops) {

            const y =
                (v + t * 520 * s) % 870 - 35;

            const x = (
                (
                    u -
                    0.21 * y -
                    t * 26 * s
                ) % W + W
            ) % W;

            g.globalAlpha =
                rain * s * 0.32;

            line(
                x, y,
                x - 6 * s,
                y + 29 * s,
                "#c5e4ff",
                s * 0.96
            );

            if (
                x > left &&
                y > 653 &&
                y < 676
            ) {

                g.globalAlpha = 0.5 * rain;

                line(
                    x - 6, 674,
                    x + 5, 674,
                    "#e0f6ff",
                    1.7
                );

                dot(
                    x,
                    668 + Math.sin(v + t * 29) * 4,
                    1,
                    "#c9edff"
                );
            }
        }
    }

    g.globalAlpha = 1;


    // Mouse click ripple

    if (t - hit < 0.85) {

        const progress = (t - hit) / 0.85;

        g.globalAlpha = 1 - progress;

        g.strokeStyle = "#d5f5ff";

        g.lineWidth = 1.2;

        g.beginPath();

        g.arc(
            hx, hy,
            8 + progress * 86,
            0, TAU
        );

        g.stroke();

        glow(hx, hy, 70, "#8bdcff6f");

        for (let j = 0; j < 6; j++) {

            const a = j * TAU / 6 + 0.5;

            line(
                hx, hy,

                hx + Math.cos(a) * progress * 70,

                hy + Math.sin(a) * progress * 70,

                "#d6efff66",

                0.8
            );
        }

        g.globalAlpha = 1;
    }
}