(() => {
  const art = document.querySelector("#pathArt");
  const buttons = [...document.querySelectorAll(".milestones button")];
  const chapters = [...document.querySelector("#chapter").children];
  const pause = document.querySelector("#freeze");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let playing = !motion.matches,
    active = 0;
  const mint = "#9df5cb",
    gold = "#ffdb8c";
  function add(tag, attrs, parent = art) {
    const n = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const [key, value] of Object.entries(attrs))
      n.setAttribute(key, value);
    parent.append(n);
    return n;
  }
  function curve(d, stroke, opacity, width = 1) {
    return add("path", {
      d,
      fill: "none",
      stroke,
      opacity,
      "stroke-width": width,
      "stroke-linecap": "round",
    });
  }
  function flow(d, i) {
    const path = curve(d, i % 3 ? mint : gold, 0.95, 2.3);
    path.setAttribute("pathLength", 1000);
    path.setAttribute("stroke-dasharray", "26 974");
    add(
      "animate",
      {
        attributeName: "stroke-dashoffset",
        from: 1000,
        to: 0,
        dur: 3 + (i % 4) * 0.55 + "s",
        begin: -i * 0.77 + "s",
        repeatCount: "indefinite",
      },
      path,
    );
  }
  function signals() {
    for (let j = -16; j <= 16; j++) {
      let d = "";
      for (let x = 0; x <= 600; x += 2) {
        const bell = (a, b) => Math.exp(-(((x - a) / b) ** 2));
        const y =
          120 +
          j * 1.9 +
          (0.55 + 0.45 * Math.cos(j * 0.13)) *
            (15 * bell(192, 7) -
              86 * bell(209, 6) +
              44 * bell(224, 8) -
              23 * bell(270, 20) -
              13 * bell(145, 14)) +
          58 * Math.sin(x / 46 + j * 0.135) * bell(435, 108) +
          14 * Math.cos(x / 34 + j * 0.13) * bell(55, 56);
        d += (x ? "L" : "M") + x + " " + y.toFixed(1);
      }
      curve(d, j === 0 ? gold : mint, j === 0 ? 1 : 0.32, j === 0 ? 2 : 1);
      if (j % 5 === 0) flow(d, j + 16);
    }
  }
  function network() {
    const layers = [
      [[60, 120]],
      [
        [200, 52],
        [200, 185],
      ],
      [
        [365, 33],
        [365, 120],
        [365, 207],
      ],
      [
        [520, 78],
        [520, 165],
      ],
    ];
    let i = 0;
    layers.slice(1).forEach((layer, k) =>
      layers[k].forEach(([x, y]) =>
        layer.forEach(([a, b]) => {
          const d =
            "M" +
            x +
            " " +
            y +
            " C" +
            (x + 74) +
            " " +
            y +
            " " +
            (a - 74) +
            " " +
            b +
            " " +
            a +
            " " +
            b;
          curve(d, mint, 0.45, 1.5);
          flow(d, i++);
        }),
      ),
    );
    layers.flat().forEach(([cx, cy], k) => {
      const color = k % 3 ? mint : gold;
      add("circle", {
        cx,
        cy,
        r: 18,
        fill: "#0c372f",
        stroke: color,
        "stroke-opacity": 0.58,
      });
      add("circle", { cx, cy, r: 7, fill: color });
      const halo = add("circle", {
        cx,
        cy,
        r: 12,
        fill: "none",
        stroke: color,
        opacity: 0.35,
      });
      add(
        "animate",
        {
          attributeName: "r",
          values: "8;17;8",
          dur: "3s",
          begin: -k * 0.48 + "s",
          repeatCount: "indefinite",
        },
        halo,
      );
    });
  }
  function orbits() {
    for (let i = 0; i < 20; i++) {
      const group = add("g", { transform: "translate(300 120) scale(2 1)" });
      const ring = add(
        "ellipse",
        {
          rx: 106,
          ry: 36,
          transform: "rotate(" + i * 9 + ")",
          stroke: i % 5 ? mint : gold,
          "stroke-opacity": i % 5 ? 0.47 : 0.94,
          fill: "none",
          "stroke-width": 0.85,
        },
        group,
      );
      add(
        "animateTransform",
        {
          attributeName: "transform",
          type: "rotate",
          from: i * 9,
          to: i * 9 + 360,
          dur: "56s",
          repeatCount: "indefinite",
        },
        ring,
      );
    }
    add("circle", { cx: 300, cy: 120, r: 6, fill: gold });
  }
  function sync() {
    pause.textContent = playing ? "Ⅱ" : "▷";
    pause.setAttribute(
      "aria-label",
      tr(playing ? "Pause animation" : "Play animation"),
    );
    if (playing) art.unpauseAnimations?.();
    else art.pauseAnimations?.();
  }
  function select(i) {
    active = i;
    buttons.forEach((btn, k) => {
      btn.setAttribute("aria-pressed", i === k);
      chapters[k].hidden = k !== i;
    });
    art.replaceChildren();
    [signals, network, orbits][i]();
    sync();
    if (!motion.matches)
      for (const el of [art, chapters[i]])
        el.animate?.(
          [
            { opacity: 0.35, transform: "translateY(6px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 360, easing: "ease-out" },
        );
  }
  buttons.forEach((button, i) => {
    button.onclick = () => select(i);
    button.onkeydown = (e) => {
      if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
      e.preventDefault();
      select((active + (e.key === "ArrowDown" ? 1 : 2)) % 3);
      buttons[active].focus();
    };
  });
  pause.onclick = () => {
    playing = !playing;
    sync();
  };
  motion.addEventListener?.("change", () => {
    playing = !motion.matches;
    sync();
  });
  window.addEventListener("languagechange", sync);
  select(0);
})();
