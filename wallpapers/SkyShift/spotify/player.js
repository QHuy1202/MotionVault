// ========================================
// SPOTIFY PLAYER ELEMENTS
// ========================================

const musicPlayer =
    document.getElementById("musicPlayer");

const musicTitle =
    document.getElementById("musicTitle");

const musicArtist =
    document.getElementById("musicArtist");

const musicStatus =
    document.getElementById("musicStatus");

const albumCover =
    document.getElementById("albumCover");

const playButton =
    document.getElementById("playButton");

const prevButton =
    document.getElementById("prevButton");

const nextButton =
    document.getElementById("nextButton");

const repeatButton =
    document.getElementById("repeatButton");

const musicProgress =
    document.getElementById("musicProgress");

const volumeSlider =
    document.getElementById("volumeSlider");

const currentTimeElement =
    document.getElementById("currentTime");

const totalTimeElement =
    document.getElementById("totalTime");

// ========================================
// OPEN SPOTIFY DESKTOP
// ========================================

function openSpotify() {

    window.location.href = "spotify:";
}

// ========================================
// PLAYER CLICK EVENT
// ========================================

musicPlayer.addEventListener("click", (event) => {

    // Không mở Spotify khi thao tác
    // với các nút điều khiển
    if (event.target.closest("button, input")) {

        return;
    }

    openSpotify();
});

let spotifySocket = null;

let spotifyActive = false;

// ========================================
// PLAYBACK STATE
// ========================================

let actualPlaying = false;

let pendingPlaying = null;

let playbackTimer;

function clearPendingPlayback() {

    clearTimeout(playbackTimer);

    pendingPlaying = null;
}

function showPlayback(playing) {

    updatePlayIcon(playing);

    musicStatus.textContent = playing
        ? "ĐANG PHÁT"
        : "TẠM DỪNG";
}

let musicDuration = 0;

let isSeeking = false;

let isChangingVolume = false;

const playIconElement =
    document.getElementById("playIcon");

function formatMusicTime(seconds) {

    seconds = Math.max(0, Math.floor(seconds));

    const minutes = Math.floor(seconds / 60);

    const remaining = seconds % 60;

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function updatePlayIcon(playing) {

    if (playing) {

        playIconElement.innerHTML = `
            <path
                fill="currentColor"
                d="M6 5h4v14H6zm8 0h4v14h-4z"
            />
        `;

    } else {

        playIconElement.innerHTML = `
            <path
                fill="currentColor"
                d="M8 5v14l11-7z"
            />
        `;
    }
}

function updateMusicRange(element, value) {

    const percent = Math.max(0, Math.min(100, value));

    element.value = percent;

    element.style.background = `
        linear-gradient(
            to right,
            rgba(var(--tint), 0.95) 0%,
            rgba(var(--tint), 0.95) ${percent}%,
            rgba(255, 255, 255, 0.22) ${percent}%,
            rgba(255, 255, 255, 0.22) 100%
        )
    `;
}

function resetMusicPlayer() {

    spotifyActive = false;

    clearPendingPlayback();

    actualPlaying = false;

    musicDuration = 0;

    musicPlayer.classList.remove("has-track");

    musicStatus.textContent = "CHỌN MỘT BÀI HÁT";

    musicTitle.textContent = "Hôm nay nghe gì nhỉ?";

    musicArtist.textContent = "";

    albumCover.hidden = true;

    albumCover.removeAttribute("src");

    currentTimeElement.textContent = "0:00";

    totalTimeElement.textContent = "--:--";

    updatePlayIcon(false);

    updateMusicRange(musicProgress, 0);

    updateMusicRange(volumeSlider, 0);

    playButton.disabled = false;

    prevButton.disabled = true;

    nextButton.disabled = true;

    repeatButton.disabled = true;

    repeatButton.classList.remove("repeat-active");

    repeatButton.removeAttribute("data-repeat");

    musicProgress.disabled = true;

    volumeSlider.disabled = true;
}

function updateMusicPlayer(data) {

    if (!data.active) {

        resetMusicPlayer();

        return;
    }

    spotifyActive = true;

    musicPlayer.classList.add("has-track");

    actualPlaying = data.playing;

    // Spotify confirmed the requested state
    if (actualPlaying === pendingPlaying) {

        clearPendingPlayback();
    }

    // Synchronize playback UI
    showPlayback(
    pendingPlaying ?? actualPlaying
);

    musicTitle.textContent = data.title;

    musicArtist.textContent = data.artist;

    musicTitle.title = data.title;

    musicArtist.title = data.artist;

    if ("cover" in data) {

        if (data.cover) {

            albumCover.src = data.cover;

            albumCover.hidden = false;

        } else {

            albumCover.hidden = true;

            albumCover.removeAttribute("src");
        }
    }


    musicDuration = data.duration;

    if (!isSeeking) {

        const progress = data.duration > 0
            ? (data.position / data.duration) * 100
            : 0;

        updateMusicRange(musicProgress, progress);

        currentTimeElement.textContent =
            formatMusicTime(data.position);
    }

    totalTimeElement.textContent = data.duration > 0
        ? formatMusicTime(data.duration)
        : "--:--";

    if (!isChangingVolume && data.volume !== null) {

        updateMusicRange(volumeSlider, data.volume);
    }

    playButton.disabled = !data.canPlay;

    prevButton.disabled = !data.canPrev;

    nextButton.disabled = !data.canNext;

    repeatButton.disabled = !data.canRepeat;

    musicProgress.disabled =
        !data.canSeek || data.duration <= 0;

    volumeSlider.disabled = data.volume === null;

    repeatButton.classList.toggle(
        "repeat-active",
        data.repeat !== 0
    );

    repeatButton.dataset.repeat = data.repeat;

    repeatButton.title = [
        "Tắt lặp",
        "Lặp một bài",
        "Lặp danh sách"
    ][data.repeat] || "Lặp";
}

function connectSpotify() {

    spotifySocket = new WebSocket(
        "ws://127.0.0.1:47831"
    );

    spotifySocket.onopen = () => {

        console.log("Đã kết nối Spotify");
    };

    spotifySocket.onmessage = (event) => {

        const data = JSON.parse(event.data);

        updateMusicPlayer(data);
    };

    spotifySocket.onclose = () => {

        resetMusicPlayer();

        setTimeout(connectSpotify, 3000);
    };

    spotifySocket.onerror = () => {

        spotifySocket.close();
    };
}

function sendSpotifyCommand(action, value = null) {

    if (
        !spotifySocket ||
        spotifySocket.readyState !== WebSocket.OPEN
    ) {
        return;
    }

    spotifySocket.send(
        JSON.stringify({
            action,
            value
        })
    );
}

// ========================================
// INSTANT PLAY / PAUSE
// ========================================

playButton.addEventListener("click", () => {

    if (!spotifyActive) {

        openSpotify();

        return;
    }

    if (spotifySocket?.readyState !== WebSocket.OPEN) {
        return;
    }

    // Send command to Spotify
    sendSpotifyCommand("toggle");

    // Update UI immediately
    pendingPlaying = !(
        pendingPlaying ?? actualPlaying
    );

    showPlayback(pendingPlaying);

    // Restore actual state if command fails
    clearTimeout(playbackTimer);

    playbackTimer = setTimeout(() => {

        clearPendingPlayback();

        if (spotifyActive) {

            showPlayback(actualPlaying);
        }

    }, 2000);
});

prevButton.addEventListener("click", () => {

    sendSpotifyCommand("prev");
});

nextButton.addEventListener("click", () => {

    sendSpotifyCommand("next");
});

repeatButton.addEventListener("click", () => {

    sendSpotifyCommand("repeat");
});

musicProgress.addEventListener("input", () => {

    isSeeking = true;

    const percent = Number(musicProgress.value);

    const seconds = musicDuration * percent / 100;

    updateMusicRange(musicProgress, percent);

    currentTimeElement.textContent =
        formatMusicTime(seconds);
});

musicProgress.addEventListener("change", () => {

    const seconds =
        musicDuration * Number(musicProgress.value) / 100;

    sendSpotifyCommand("seek", seconds);

    isSeeking = false;
});

volumeSlider.addEventListener("input", () => {

    isChangingVolume = true;

    updateMusicRange(
        volumeSlider,
        Number(volumeSlider.value)
    );
});

volumeSlider.addEventListener("change", () => {

    sendSpotifyCommand(
        "volume",
        Number(volumeSlider.value)
    );

    isChangingVolume = false;
});

resetMusicPlayer();

connectSpotify();

