(() => {
  const el = document.querySelector("#cloud"),
    ctx = el.getContext("2d");
  if (!ctx) return;
  const { cos, sin, PI, hypot } = Math,
    tau = PI * 2;
  const names = ["Torus knot", "Twisted torus", "Harmonic sphere"];
  let form = 0,
    points = [],
    yaw = 0.24,
    tilt = -0.25,
    drag = null,
    visible = true,
    animation,
    last = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !motion.matches;
  function build() {
    points = [];
    for (let i = 0; i < 280; i++) {
      const t = (tau * i) / 280;
      for (let j = 0; j < 56; j++) {
        const u = (tau * j) / 56;
        if (form === 0) {
          const r = 2 + 0.86 * cos(3 * t) + 0.69 * cos(u);
          points.push([
            r * cos(2 * t),
            r * sin(2 * t),
            1.3 * sin(3 * t) + 0.78 * sin(u),
          ]);
        } else if (form === 1) {
          const r = 2.3 + (0.8 + 0.3 * cos(5 * t)) * cos(u);
          points.push([
            r * cos(t),
            r * sin(t),
            0.87 * sin(u) + 0.84 * sin(3 * t),
          ]);
        } else {
          const v = PI * (j / 55 - 0.5),
            r = 2.58 + 0.58 * cos(t * 5 + v * 3) * cos(v) * cos(v);
          points.push([r * cos(t) * cos(v), r * sin(v), r * sin(t) * cos(v)]);
        }
      }
    }
    document.querySelector("#shapeName").textContent = tr(names[form]);
  }
  function draw() {
    const w = el.width,
      h = el.height,
      s = h / 7.8,
      ca = cos(yaw),
      sa = sin(yaw),
      cb = cos(tilt),
      sb = sin(tilt);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = document.documentElement.classList.contains("dark")
      ? "#8ce6b5"
      : "#006048";
    ctx.globalAlpha = 0.19;
    const d = w / 32;
    for (let x = d; x < w - d / 2; x += d)
      for (let y = d; y < h - d / 2; y += d)
        ctx.fillRect(x, y, w / 650, w / 650);
    for (const [x, y, z] of points) {
      const a = x * ca - z * sa,
        b = x * sa + z * ca,
        depth = b * cb + y * sb;
      const k = (depth + 3.8) / 7.6,
        size = s * (0.013 + 0.026 * k);
      ctx.globalAlpha = Math.min(1, 0.1 + 0.93 * k * k);
      ctx.fillRect(
        w * 0.5 + a * s,
        h * 0.5 + (y * cb - b * sb) * s,
        size,
        size,
      );
    }
  }
  function resize() {
    const dpr = Math.min(devicePixelRatio, 2);
    el.width = Math.round(el.clientWidth * dpr);
    el.height = Math.round((el.clientWidth / 1.19) * dpr);
    draw();
  }
  function frame(time) {
    if (time - last > 40) {
      if (!drag) {
        yaw += Math.min(time - last, 80) * 0.00018;
        draw();
      }
      last = time;
    }
    animation = requestAnimationFrame(frame);
  }
  const play = document.querySelector("#play");
  function sync() {
    cancelAnimationFrame(animation);
    play.textContent = playing ? "Ⅱ" : "▷";
    play.setAttribute(
      "aria-label",
      tr(playing ? "Pause rotation" : "Start rotation"),
    );
    if (playing && visible && !document.hidden)
      animation = requestAnimationFrame(frame);
  }
  play.onclick = () => {
    playing = !playing;
    sync();
  };
  motion.onchange = () => {
    playing = !motion.matches;
    sync();
  };
  for (const dir of [-1, 1])
    document.querySelector(dir === 1 ? "#next" : "#prev").onclick = () => {
      form = (form + dir + 3) % 3;
      tilt = form === 1 ? 0.8 : -0.25;
      yaw = 0.24;
      build();
      draw();
    };
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY];
  };
  el.onlostpointercapture = () => (drag = null);
  el.onpointermove = (e) => {
    if (drag) {
      yaw += (e.clientX - drag[0]) * 0.01;
      tilt += (e.clientY - drag[1]) * 0.01;
      drag = [e.clientX, e.clientY];
      draw();
    }
  };
  el.onkeydown = (e) => {
    if (!e.key.startsWith("Arrow")) return;
    e.preventDefault();
    yaw += e.key === "ArrowRight" ? 0.13 : e.key === "ArrowLeft" ? -0.13 : 0;
    tilt += e.key === "ArrowDown" ? 0.13 : e.key === "ArrowUp" ? -0.13 : 0;
    draw();
  };
  window.addEventListener("languagechange", () => {
    document.querySelector("#shapeName").textContent = tr(names[form]);
    sync();
    draw();
  });
  build();
  resize();
  sync();
  new ResizeObserver(resize).observe(el);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(el);
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("palette", draw);
})();
