// SkyShift • Thay cho controls.js cũ. Giữ nguyên phím tắt trong main.js.
const controlPanel = document.getElementById("controlPanel");
const controlDock = document.getElementById("controlDock");
const sceneButtons = document.querySelectorAll(".scene-btn[data-scene]");
const sceneGroup = controlPanel.querySelector(".scene-controls");
const rainButton = document.getElementById("rainButton");
const autoButton = document.getElementById("autoButton");

// Một lớp nước duy nhất di chuyển giữa ba nút. Không thay HTML của từng nút.
const waterLens = document.createElement("span");
waterLens.className = "water-lens";
waterLens.setAttribute("aria-hidden", "true");
sceneGroup.prepend(waterLens);

function positionLens() {
    const selected = sceneGroup.querySelector(".scene-btn.active");
    if (!selected) return;
    waterLens.style.width = selected.offsetWidth + "px";
    waterLens.style.height = selected.offsetHeight + "px";
    waterLens.style.transform =
        "translate3d(" + selected.offsetLeft + "px," + selected.offsetTop + "px,0)";
}
if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(positionLens);
    observer.observe(sceneGroup);
    sceneButtons.forEach(button => observer.observe(button));
}
window.addEventListener("resize", positionLens);
document.fonts?.ready.then(positionLens);

// Chừa 32px phía dưới bằng CSS. Con trỏ ra khỏi vùng này là ẩn ngay.
let hideTimer;
let isMouseInside = false;
function hideControls() {
    if (isMouseInside || controlPanel.querySelector(":focus-visible")) return;
    controlPanel.classList.add("hidden");
}
function resetHideTimer() {
    clearTimeout(hideTimer);
    // Chỉ dùng khi mới mở, dùng phím hoặc bỏ ghim trong Lively.
    if (!isMouseInside) hideTimer = setTimeout(hideControls, 1000);
}
function showControls() {
    controlPanel.classList.remove("hidden");
    resetHideTimer();
}
controlDock.addEventListener("pointerenter", () => {
    isMouseInside = true;
    showControls();
});
controlDock.addEventListener("pointerleave", () => {
    isMouseInside = false;
    clearTimeout(hideTimer);
    hideControls();
});
controlPanel.addEventListener("focusin", showControls);
controlPanel.addEventListener("focusout", () => requestAnimationFrame(hideControls));
window.addEventListener("keydown", event => {
    if (!event.ctrlKey && !event.altKey && !event.metaKey &&
        ["1","2","3","r","a"].includes(event.key.toLowerCase())) showControls();
});
resetHideTimer();

function updateControls() {

    document.body.dataset.scene = currentScene;

    document.body.classList.toggle(
        "auto-mode",
        autoMode
    );

    // Đồng bộ và khóa nút chuyển cảnh
    sceneButtons.forEach(button => {

        const active =
            button.dataset.scene === currentScene;

        button.classList.toggle("active", active);

        button.setAttribute(
            "aria-pressed",
            String(active)
        );

        // Khóa khi Auto bật
        button.disabled = autoMode;
    });

    // Đồng bộ Rain
    rainButton.classList.toggle(
        "active",
        weather.isRaining
    );

    rainButton.setAttribute(
        "aria-checked",
        String(weather.isRaining)
    );

    // Khóa Rain khi Auto bật
    rainButton.disabled = autoMode;

    // Đồng bộ Auto
    autoButton.classList.toggle(
        "active",
        autoMode
    );

    autoButton.setAttribute(
        "aria-pressed",
        String(autoMode)
    );

    positionLens();

    if (!autoMode) {
        stopLocalWeather();
    }

    saveSettings();
}
function toggleAutoMode() {
    autoMode = !autoMode;
    updateControls();
    if (autoMode) updateAutoScene();
    showControls();
}
sceneButtons.forEach(button => {
    button.addEventListener("click", () => changeScene(button.dataset.scene));
});
rainButton.addEventListener("click", toggleRain);
autoButton.addEventListener("click", toggleAutoMode);

// Hàm showControls và resetHideTimer ở trên vẫn dùng được với lively.js cũ.
