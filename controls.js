const frMode = () => document.documentElement.lang === "fr";
const tr = (value) => (frMode() ? (french[value] ?? value) : value);
(() => {
  const lamp = document.querySelector("#theme"),
    language = document.querySelector("#language"),
    root = document.documentElement;
  const save = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  };
  const read = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const fields = [];
  const walk = document.createTreeWalker(
    document.documentElement,
    NodeFilter.SHOW_TEXT,
  );
  while (walk.nextNode()) {
    const node = walk.currentNode,
      original = node.data,
      key = original.trim().replace(/\s+/g, " ");
    if (Object.hasOwn(french, key))
      fields.push(
        () => (node.data = original.replace(original.trim(), tr(key))),
      );
  }
  document.querySelectorAll("[aria-label]").forEach((el) => {
    const key = el.getAttribute("aria-label");
    if (french[key]) fields.push(() => el.setAttribute("aria-label", tr(key)));
  });
  function lampLabel() {
    const dark = root.classList.contains("dark");
    const label = frMode()
      ? "Tirer ou cliquer pour passer en mode " + (dark ? "clair" : "sombre")
      : "Pull or click for " + (dark ? "light" : "dark") + " mode";
    lamp.title = label;
    lamp.setAttribute("aria-label", label);
  }
  function setLanguage(lang) {
    root.lang = lang;
    document
      .querySelectorAll('a[href^="cv.html"], a[href^="./"]')
      .forEach((a) => {
        const url = new URL(a.href);
        url.searchParams.set("lang", lang);
        a.href = url.href;
      });
    for (const fn of fields) fn();
    language.setAttribute(
      "aria-label",
      frMode() ? "Switch to English" : "Passer en français",
    );
    language.title = language.getAttribute("aria-label");
    lampLabel();
    window.dispatchEvent(new Event("languagechange"));
  }
  root.classList.toggle("dark", read("yk-theme") === "dark");
  const initial = new URLSearchParams(location.search).get("lang");
  if (["en", "fr"].includes(initial)) save("yk-lang", initial);
  setLanguage(
    (["en", "fr"].includes(initial) ? initial : read("yk-lang")) === "fr"
      ? "fr"
      : "en",
  );
  language.onclick = (event) => {
    const lang = event.target.lang || (frMode() ? "en" : "fr");
    const url = new URL(location.href);
    url.searchParams.set("lang", lang);
    history.replaceState(null, "", url);
    save("yk-lang", lang);
    setLanguage(lang);
  };
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      root.classList.toggle("dark", read("yk-theme") === "dark");
      setLanguage(read("yk-lang") === "fr" ? "fr" : "en");
    }
  });
  const fixture = lamp.querySelector(".fixture"),
    motion = matchMedia("(prefers-reduced-motion: reduce)");
  let start = null,
    blockClick = false;
  function switchLight() {
    const dark = root.classList.toggle("dark");
    save("yk-theme", dark ? "dark" : "light");
    lampLabel();
    window.dispatchEvent(new Event("palette"));
    if (!motion.matches)
      fixture.animate(
        [0, -14, 10, -6, 3, -1, 0].map((angle) => ({
          transform: "rotate(" + angle + "deg)",
        })),
        { duration: 1050, easing: "ease-out" },
      );
  }
  lamp.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    blockClick = false;
    start = e.clientY;
    lamp.setPointerCapture(e.pointerId);
    lamp.classList.add("pulling");
  };
  lamp.onpointermove = (e) => {
    if (start === null || !lamp.hasPointerCapture(e.pointerId)) return;
    lamp.style.setProperty(
      "--pull",
      Math.min(48, Math.max(0, e.clientY - start)) + "px",
    );
  };
  function reset() {
    start = null;
    lamp.classList.remove("pulling");
    lamp.style.removeProperty("--pull");
  }
  lamp.onpointerup = (e) => {
    if (start === null || !lamp.hasPointerCapture(e.pointerId)) return;
    const distance = e.clientY - start;
    reset();
    blockClick = true;
    if (distance > -7) switchLight();
  };
  lamp.onlostpointercapture = lamp.onpointercancel = reset;
  lamp.onclick = (e) => {
    if (!blockClick || e.detail === 0) switchLight();
    blockClick = false;
  };
})();
