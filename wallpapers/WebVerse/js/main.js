// ========================================
// WEBVERSE CONFIGURATION
// ========================================

const names = [
    "day",
    "sunset",
    "night"
];


// ========================================
// WEATHER STATE
// ========================================

const weather = {

    intensity: 1,

    targetIntensity: 1,

    get isRaining() {

        return wet;
    },

    set isRaining(value) {

        wet = Boolean(value);

        if (!wet) {

            nextStorm = null;

            flash = -10;
        }

        syncAudio();
    }
};


// ========================================
// CHANGE SCENE
// ========================================

function changeScene(
    name,
    automatic = false
) {

    if (autoMode && !automatic) {
        return;
    }

    if (!names.includes(name)) {
        return;
    }

    currentScene = name;

    mode = names.indexOf(name);

    // Update background layers

    sky.forEach((element, index) => {

        element.style.opacity =
            index <= mode ? "1" : "0";
    });

    // Update interface

    updateControls();

    console.log(
        "[WebVerse] Scene:",
        currentScene
    );
}


// ========================================
// TOGGLE RAIN
// ========================================

function toggleRain() {

    if (autoMode) {

        return;
    }

    weather.isRaining = !wet;

    weather.targetIntensity = Number(wet);

    updateControls();
}


// ========================================
// AUDIO SYSTEM
// ========================================

const soundBtn = $("#ambient");

function syncAudio() {

    soundBtn.setAttribute(
        "aria-pressed",
        String(sound)
    );

    if (volume) {

        volume.gain.setTargetAtTime(

            sound && wet ? 0.16 : 0,

            audio.currentTime,

            0.1
        );
    }
}


// ========================================
// THUNDER SOUND
// ========================================

function playThunder() {

    if (!sound || !wet || !audio) {

        return;
    }

    const source = audio.createBufferSource();

    const buffer = audio.createBuffer(

        1,

        audio.sampleRate * 3,

        audio.sampleRate
    );

    const data = buffer.getChannelData(0);

    for (let i = 0; i < data.length; i++) {

        data[i] = Math.random() * 2 - 1;
    }

    source.buffer = buffer;

    const filter = audio.createBiquadFilter();

    filter.type = "lowpass";

    filter.frequency.value = 115;

    const gain = audio.createGain();

    source
        .connect(filter)
        .connect(gain)
        .connect(volume);

    const start = audio.currentTime + 0.3;

    gain.gain.setValueAtTime(

        0.001,

        start
    );

    gain.gain.exponentialRampToValueAtTime(

        2.4,

        start + 0.14
    );

    gain.gain.exponentialRampToValueAtTime(

        0.001,

        start + 2.5
    );

    source.start(start);
}


// ========================================
// RAIN AMBIENCE
// ========================================

soundBtn.onclick = async () => {

    try {

        if (!audio) {

            audio = new AudioContext();

            const buffer = audio.createBuffer(

                2,

                audio.sampleRate * 4,

                audio.sampleRate
            );

            for (let k = 0; k < 2; k++) {

                const channel =
                    buffer.getChannelData(k);

                let value = 0;

                for (
                    let i = 0;
                    i < channel.length;
                    i++
                ) {

                    const noise =
                        Math.random() * 2 - 1;

                    value =
                        value * 0.965 +
                        noise * 0.13;

                    channel[i] =
                        value + noise * 0.14;
                }
            }

            const source =
                audio.createBufferSource();

            source.buffer = buffer;

            source.loop = true;

            volume = audio.createGain();

            volume.gain.value = 0;

            source
                .connect(volume)
                .connect(audio.destination);

            source.start();
        }

        await audio.resume();

        sound = !sound;

        if (sound && !wet && !autoMode) {

            toggleRain();
        }

        syncAudio();

    } catch (error) {

        console.error(
            "Audio initialization failed:",
            error
        );
    }
};


// ========================================
// LOAD SHARED JAVASCRIPT
// ========================================

function loadJS(path) {

    return new Promise((resolve, reject) => {

        const script =
            document.createElement("script");

        script.src = path;

        script.onload = resolve;

        script.onerror = () => {

            reject(
                new Error(
                    "Không tải được " + path
                )
            );
        };

        document.head.append(script);
    });
}


// ========================================
// LOAD SKYSHIFT INTERFACE
// ========================================

async function initUI() {

    const response = await fetch(

        "/index.html",

        {
            cache: "no-store"
        }
    );

    if (!response.ok) {

        throw new Error(
            "Không đọc được SkyShift"
        );
    }

    const html = await response.text();

    const source = new DOMParser()
        .parseFromString(
            html,
            "text/html"
        );


    // Import existing interface

    const components = [

        "clockContainer",

        "controlDock",

        "musicPlayer"
    ];

    for (const id of components) {

        const element =
            source.getElementById(id);

        if (!element) {

            throw new Error(
                `Thiếu #${id} trong SkyShift/index.html`
            );
        }

        document.body.append(

            document.importNode(
                element,
                true
            )
        );
    }


    // ====================================
    // SHARED CLOCK
    // ====================================

    await loadJS("/js/clock.js");


    // ====================================
    // SHARED WEATHER API
    // ====================================

    await loadJS("/js/weatherApi.js");


    // Use Windows location from Python

    if (
        typeof window.requestPosition
        === "function"
    ) {

        window.requestPosition = async () => {

            const response = await fetch(

                "/api/location",

                {
                    headers: {
                        "X-SkyShift": "1"
                    },

                    cache: "no-store"
                }
            );

            if (!response.ok) {

                throw new Error(
                    "Windows location unavailable"
                );
            }

            return response.json();
        };
    }


    // ====================================
    // SHARED CONTROL PANEL
    // ====================================

    await loadJS("/js/controls.js");


    // Restore saved settings

    loadSettings();

    if (autoMode) {

        weather.isRaining = false;

        weather.targetIntensity = 0;
    }

    rain = weather.targetIntensity;

    changeScene(currentScene, true);


    // ====================================
    // AUTOMATIC WEATHER AND SCENE
    // ====================================

    updateAutoScene();

    setInterval(
        updateAutoScene,
        10000
    );


    // ====================================
    // LOCK CONTROLS IN AUTO MODE
    // ====================================

    $("#controlDock").addEventListener(

        "click",

        event => {

            if (

                autoMode &&

                event.target.closest(
                    ".scene-btn, #rainButton"
                )

            ) {

                event.preventDefault();

                event.stopImmediatePropagation();
            }
        },

        true
    );


    // ====================================
    // KEYBOARD SHORTCUTS
    // ====================================

    window.addEventListener(

        "keydown",

        event => {

            if (

                event.repeat ||

                event.ctrlKey ||

                event.altKey ||

                event.metaKey

            ) {

                return;
            }

            if (

                event.target.closest(

                    "input, textarea, [contenteditable]"

                )

            ) {

                return;
            }

            const key =
                event.key.toLowerCase();


            // Hide interface

            if (key === "h") {

                $("#eye").click();
            }


            // Toggle Auto

            if (key === "a") {

                $("#autoButton").click();

                return;
            }


            // Lock manual controls

            if (autoMode) {

                return;
            }


            if (key === "r") {

                toggleRain();
            }

            if (
                ["1", "2", "3"].includes(key)
            ) {

                changeScene(
                    names[Number(key) - 1]
                );
            }
        }
    );


    // ====================================
    // SPOTIFY PLAYER
    // ====================================

    await loadJS("/spotify/player.js");

    console.log(
        "[WebVerse] Interface ready."
    );
}


// ========================================
// HIDE INTERFACE
// ========================================

$("#eye").onclick = () => {

    document.body.classList.toggle("clean");
};


// ========================================
// MOUSE PARALLAX
// ========================================

canvas.onpointermove = event => {

    tx =
        event.clientX / innerWidth * 2 - 1;

    ty =
        event.clientY / innerHeight * 2 - 1;
};

canvas.onpointerleave = () => {

    tx = 0;

    ty = 0;
};


// ========================================
// SPIDER WEB INTERACTION
// ========================================

canvas.onpointerdown = event => {

    if (event.button !== 0) {

        return;
    }

    hit = t;

    hx =
        event.clientX * W / innerWidth;

    hy =
        event.clientY * H / innerHeight;
};


// ========================================
// INITIALIZATION
// ========================================

window.addEventListener(

    "resize",

    resize
);

resize();

requestAnimationFrame(frame);

initUI().catch(error => {

    console.error(error);

    $("#error").textContent =
        error.message;
});