// ========================================
// GLOBAL VARIABLES
// ========================================

const $ = selector =>
    document.querySelector(selector);

const sky = [
    ...document.querySelectorAll(".bg")
];

const btn = [
    ...document.querySelectorAll("button")
];

const canvas = $("#fx");

const TAU = Math.PI * 2;

let g;

let W;
let H = 800;
let D;

let mode = 2;

let wet = true;
let rain = 1;

let sound = false;
let audio;
let volume;

let seed = 1;
let t = 0;

let X;
let Y;

let sx = 0;
let sy = 0;

let tx = 0;
let ty = 0;

let hit = -10;
let hx = 0;
let hy = 0;

let flash = -10;

let bolt = [];
let rays = [];
let drops = [];


// ========================================
// RANDOM
// ========================================

function rand() {

    seed = (
        Math.imul(seed, 1664525)
        + 1013904223
    ) >>> 0;

    return seed / 4294967296;
}

function r(min, max) {

    return min + rand() * (max - min);
}


// ========================================
// CANVAS UTILITIES
// ========================================

function rect(x, y, w, h, color) {

    g.fillStyle = color;

    g.fillRect(x, y, w, h);
}

function line(x, y, a, b, color, width = 1) {

    g.beginPath();

    g.moveTo(x, y);

    g.lineTo(a, b);

    g.strokeStyle = color;

    g.lineWidth = width;

    g.stroke();
}

function dot(x, y, size, color) {

    g.fillStyle = color;

    g.beginPath();

    g.arc(x, y, size, 0, TAU);

    g.fill();
}

function glow(x, y, size, color) {

    const gradient = g.createRadialGradient(
        x, y, 0,
        x, y, size
    );

    gradient.addColorStop(0, color);

    gradient.addColorStop(
        1,
        color.slice(0, 7) + "00"
    );

    rect(
        x - size,
        y - size,
        size * 2,
        size * 2,
        gradient
    );
}

function grad(y, height, ...colors) {

    const gradient = g.createLinearGradient(
        0, y,
        0, y + height
    );

    colors.forEach((color, index) => {

        gradient.addColorStop(
            index / (colors.length - 1),
            color
        );
    });

    return gradient;
}

function prepare(element) {

    element.width = Math.round(W * D);

    element.height = Math.round(H * D);

    g = element.getContext("2d");

    g.scale(D, D);
}


// ========================================
// CITY GENERATOR
// ========================================

function city(element, scene) {

    prepare(element);

    seed = 82;

    const palette = [

        // Day
        [
            "#164279",
            "#569bcb",
            "#f9ecd3",
            "#8ab2bf"
        ],

        // Sunset
        [
            "#312753",
            "#965084",
            "#ff965b",
            "#e06058"
        ],

        // Night
        [
            "#020b20",
            "#10356a",
            "#4782b3",
            "#142d50"
        ]

    ][scene];

    rect(
        0, 0, W, H,
        grad(0, 700, ...palette)
    );


    // ====================================
    // SUN AND MOON
    // ====================================

    const sunX = W * 0.57;

    const sunY = [
        165, 365, 162
    ][scene];

    const light = [
        "#e2f8ff",
        "#ffb353",
        "#80caff"
    ][scene];

    glow(sunX, sunY, 300, light + "92");

    glow(sunX, sunY, 92, light + "ac");

    dot(
        sunX,
        sunY,
        scene === 1 ? 45 : 31,
        [
            "#fffde6",
            "#ffefaf",
            "#ecf6ff"
        ][scene]
    );


    // ====================================
    // STARS
    // ====================================

    if (scene === 2) {

        for (let i = 0; i < 390; i++) {

            dot(
                rand() * W,
                rand() * 335,
                r(0.25, 1.2),
                "#c9dfff88"
            );
        }
    }


    // ====================================
    // CLOUDS AND ATMOSPHERE
    // ====================================

    seed = 30;

    for (let i = 0; i < 110; i++) {

        g.save();

        g.translate(
            rand() * W,
            r(10, 440)
        );

        g.scale(1, r(0.06, 0.29));

        glow(
            0,
            0,
            r(75, 385),

            i % 3 === 0
                ? "#ffefe522"
                : [
                    "#48739a38",
                    "#4a224b44",
                    "#030d2466"
                ][scene]
        );

        g.restore();
    }


    // ====================================
    // BUILDINGS
    // ====================================

    function tower(x, y, w, k, main = false) {

        const h = H - y;

        const facade = [
            "#274359",
            "#30223e",
            "#07162e"
        ][scene];

        rect(
            x, y, w, h,
            grad(y, h, facade, "#02091a")
        );

        rect(
            x, y, w * 0.23, h,
            "#00081580"
        );

        rect(
            x + w - 2, y, 2, h,
            light + "44"
        );

        if (!main && rand() < 0.64) {

            rect(
                x + w * 0.34,
                y - 8,
                w * 0.53,
                8,
                facade
            );

            line(
                x + w * 0.55,
                y - 30,
                x + w * 0.55,
                y,
                facade,
                1.6
            );
        }

        // Windows

        for (let j = 0; j < w - k; j += k) {

            if (main) {

                rect(
                    x + j,
                    y,
                    1.8,
                    h,
                    light + "40"
                );
            }

            for (
                let l = 5;
                l < h;
                l += k * 1.4
            ) {

                const enabled = rand();

                const color = rand() < 0.54
                    ? "#9de0ff"
                    : "#ffb479";

                const opacity = r(0.18, 0.94);

                const shiny = rand() < 0.055;

                if (
                    enabled <
                    (scene === 0 ? 0.22 : 0.54)
                ) {

                    g.globalAlpha =
                        opacity *
                        (scene === 0 ? 0.5 : 1);

                    rect(
                        x + j + 1,
                        y + l,
                        k * 0.49,
                        k * 0.7,
                        color
                    );

                    if (shiny) {

                        glow(
                            x + j + 2,
                            y + l + 2,
                            k * 2,
                            color + "b0"
                        );
                    }
                }
            }
        }

        g.globalAlpha = 1;
    }


    // ====================================
    // CITY LAYERS
    // ====================================

    for (let layer = 0; layer < 4; layer++) {

        seed = 103 + layer;

        for (let x = -30; x < W;) {

            const w =
                r(17, 55) *
                (1 + layer * 0.42);

            let y =
                r(345, 530) +
                layer * 75;

            if (layer === 3) {

                y = r(540, 735);
            }

            tower(
                x, y, w,
                4 + layer * 1.9
            );

            x += w + r(0, 6);
        }


        // MAIN SKYSCRAPER

        if (layer === 1) {

            g.save();

            g.translate(W * 0.432, 242);

            g.scale(Math.min(1, W / 985), 1);

            line(
                0, -124,
                0, 10,
                "#14263b", 3
            );

            line(
                0, -119,
                0, -64,
                "#bfeaff", 1.3
            );

            const floors = [
                [10, -69],
                [18, -47],
                [32, -19],
                [46, 0],
                [56, 26],
                [70, 43],
                [80, 123],
                [94, 229]
            ];

            for (let [w, h] of floors) {

                tower(
                    -w / 2,
                    h,
                    w,
                    6,
                    true
                );

                if (h < 44) {

                    rect(
                        -w / 2,
                        h,
                        w,
                        h < 0 ? 15 : 6,

                        scene === 1
                            ? "#ffd18e"
                            : "#c4f4ff"
                    );

                    glow(
                        0,
                        h,
                        w * 0.84,
                        "#5abfff90"
                    );
                }
            }

            dot(0, -123, 2, "#ff4938");

            glow(0, -123, 9, "#ff2828");

            g.restore();
        }


        // Atmospheric perspective

        if (layer < 3) {

            g.globalAlpha = [
                0.55, 0.27, 0.14
            ][layer];

            rect(
                0, 0, W, H,
                grad(
                    155,
                    300,
                    "transparent",
                    palette[2]
                )
            );

            g.globalAlpha = 1;
        }

        rect(
            0, 0, W, H,
            grad(
                210 + layer * 99,
                310,
                "transparent",
                palette[1] + "15",
                palette[2] + "77"
            )
        );
    }


    // ====================================
    // CITY LIGHTS
    // ====================================

    rect(
        0, 300, W, 500,
        grad(
            300,
            500,
            "transparent",
            "#020a1844",
            "#010612"
        )
    );

    for (let i = 0; i < W * 0.19; i++) {

        const x = rand() * W;
        const y = r(538, 780);
        const size = r(1, 5);

        const color = rand() < 0.6
            ? "#ff8540"
            : "#9deaff";

        glow(x, y, size * 3, color + "61");

        dot(x, y, size * 0.65, color + "9b");
    }
}