// Dùng chung weatherCtx và vòng lặp animate() đang có.
let meteor = null;
let meteorDue = null;
function drawMeteors(ctx, time, width, height, starsAlpha) {
    if (currentScene !== "night" || starsAlpha < .04 ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        meteor = null;
        meteorDue = null;
        return;
    }
    if (meteorDue === null) meteorDue = time + 2 + Math.random() * 3;
    if (!meteor && time >= meteorDue) {
        // Chọn quỹ đạo trong khoảng trống giữa đồng hồ và mặt trăng hoặc bên phải.
        const right = Math.random() < .35;
        meteor = {
            start: time, duration: .8 + Math.random() * .45,
            x: (right ? .96 : .57) + Math.random() * .035, y: .026 + Math.random() * .06,
            dx: -(right ? .115 : .15) - Math.random() * .035,
            dy: .17 + Math.random() * .11
        };
    }
    if (!meteor) return;
    const m = meteor, t = (time - m.start) / m.duration;
    if (t >= 1) {
        meteor = null;
        meteorDue = time + 4 + Math.random() * 6;
        return;
    }
    const tail = Math.max(-.15, t - .36);
    const x = width * (m.x + m.dx * t), y = height * (m.y + m.dy * t);
    const x0 = width * (m.x + m.dx * tail), y0 = height * (m.y + m.dy * tail);
    const beam = ctx.createLinearGradient(x0, y0, x, y);
    beam.addColorStop(0, "rgba(146,189,255,0)");
    beam.addColorStop(.74, "rgba(181,221,255,.56)");
    beam.addColorStop(1, "#f3fcff");
    ctx.save();
    ctx.globalAlpha = Math.sin(Math.PI * t) * starsAlpha;
    ctx.strokeStyle = beam;
    ctx.lineWidth = 1.45;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.shadowColor = "#b4dbff";
    ctx.shadowBlur = 7;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 1.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}
