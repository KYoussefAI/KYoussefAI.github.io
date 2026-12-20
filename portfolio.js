const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const projects = [
  [
    "CardioScan",
    "Deep learning",
    "CardioScan",
    "A residual CNN classified five groups of ECG findings with a macro AUROC of 0.923 on 2,158 held-out recordings.",
    "My contribution focused on the 1D residual network for 12-lead ECG signals. Because a recording can have several labels, the model scores each group independently.",
    "Training used class-weighted binary cross-entropy. Thresholds were selected on validation data before evaluating the held-out PTB-XL fold. Macro F1 was 0.742.",
    "PyTorch · ResNet1D · PTB-XL",
  ],
  [
    "Edge-Memory ANA",
    "Optimization",
    "edge_memory_ana_tsp",
    "A route optimizer that remembers promising connections between cities. It matched known optima in 70 runs across five small benchmarks.",
    "I adapted the Ant Nesting Algorithm to the traveling salesman problem. Good routes reinforce their edges, while older weights decay to keep other routes in play.",
    "The search combines edge memory with 2-opt and 3-opt moves. It reached the reference distances of 27,603 on wi29 and 6,656 on dj38 in ten runs each. Larger instances remain an open test.",
    "Python · Metaheuristics · TSPLIB",
  ],
  [
    "Mobility Control Tower",
    "Data engineering",
    "Mobility_Control_Tower",
    "A transport pipeline that turns repeated schedule updates into 266,806 distinct trip-stop observations.",
    "For my two-month academic project, I built a pipeline to collect GTFS-Realtime updates every five minutes and compare them with scheduled service.",
    "A single stop can appear in many snapshots. I retained the latest valid update for each service date, trip and stop sequence. The dashboard reports coverage separately so missing updates never count as on-time arrivals.",
    "Python · Airflow · dbt · DuckDB",
  ],
  [
    "Bayesian Networks",
    "Probabilistic AI",
    "reseaux-bayesien",
    "My undergraduate thesis explored how to learn dependencies between variables and update predictions as evidence arrives.",
    "I studied how K2 and hill climbing search for directed acyclic graphs, and how the resulting structure encodes conditional dependencies.",
    "I compared the principles of exact and approximate inference. The repository contains my thesis report.",
    "Graph theory · Structure learning · Inference",
  ],
  [
    "Snort RAG",
    "NLP",
    "snort_rag_rule_generator",
    "A retrieval system that grounds generated detection rules in a reference collection and checks their syntax.",
    "I worked on retrieval and generation, comparing lexical search with Sentence-BERT embeddings and FAISS. A hybrid approach reranks results before passing context to a local model.",
    "The project compares three local models on ten prompts each. It also checks exported rules with Snort 3 in a lab. The sample is too small to establish performance on production traffic.",
    "Python · BM25 · Sentence-BERT · Ollama",
  ],
  [
    "Streaming Sentiment",
    "Data engineering",
    "amazon-reviews-streaming-pipeline",
    "A Kafka and Spark pipeline that classifies incoming reviews as positive, neutral or negative.",
    "I compared logistic regression, Naive Bayes, a linear SVM, random forest and a voting ensemble using validation macro F1.",
    "The offline ensemble reached 0.702 macro F1 on the test split. Streaming inference loads a separate single-model pipeline and writes predictions to MongoDB.",
    "PySpark · Kafka · MLlib · MongoDB",
  ],
];
const theme = $("#theme");
function setTheme(dark) {
  root.classList.toggle("dark", dark);
  theme.setAttribute(
    "aria-label",
    dark ? "Switch to light theme" : "Switch to dark theme",
  );
  theme.querySelector("svg").style.display = dark ? "none" : "block";
  theme.style.fontSize = "22px";
  if (!theme.lastElementChild.matches("span"))
    theme.append(document.createElement("span"));
  theme.lastElementChild.textContent = dark ? "☀" : "";
  window.dispatchEvent(new Event("palette"));
}
try {
  setTheme(localStorage.getItem("yk-theme") === "dark");
} catch {}
theme.onclick = () => {
  setTheme(!root.classList.contains("dark"));
  try {
    localStorage.setItem("yk-theme", root.className);
  } catch {}
};
const menu = $("#menu"),
  nav = $("#nav");
function toggle(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggle(!nav.classList.contains("open"));
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) toggle(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) {
    toggle(false);
    menu.focus();
  }
});
const modal = $("dialog");
function openProject(index) {
  const [name, category, repo, summary, method, result, tools] =
    projects[index];
  $("#detail").innerHTML =
    "<small>" +
    category +
    '</small><h3 id="detailTitle">' +
    name +
    "</h3><p>" +
    method +
    "</p><p>" +
    result +
    "</p><div>" +
    tools +
    '</div><a class="btn solid" href="https://github.com/KYoussefAI/' +
    repo +
    '">View on GitHub ↗</a>';
  modal.showModal();
  modal.scrollTop = 0;
}
$("#close").onclick = () => modal.close();
modal.onclick = (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      modal.close();
  }
};
function render(filter) {
  const grid = $("#projects");
  grid.replaceChildren();
  projects.forEach(([name, category, repo, summary], i) => {
    if (
      filter !== "All" &&
      filter !== category &&
      !(
        filter === "AI & ML" &&
        ["Deep learning", "NLP", "Probabilistic AI"].includes(category)
      )
    )
      return;
    const card = document.createElement("button");
    card.className = "card";
    card.setAttribute("aria-haspopup", "dialog");
    card.innerHTML =
      '<canvas width="1200" height="400" aria-hidden="true"></canvas><div class="info"><small>' +
      category +
      "</small><h3>" +
      name +
      "</h3><p>" +
      summary +
      "</p></div>";
    card.onclick = () => openProject(i);
    grid.append(card);
    draw(card.firstChild, i);
  });
}
for (const name of ["All", "AI & ML", "Optimization", "Data engineering"]) {
  const button = document.createElement("button");
  button.textContent = name;
  button.setAttribute("aria-pressed", name === "All");
  button.onclick = () => {
    for (const b of $("#filters").children)
      b.setAttribute("aria-pressed", b === button);
    render(name);
  };
  $("#filters").append(button);
}
window.addEventListener("palette", () =>
  render($("#filters [aria-pressed=true]").textContent),
);
$("#copy").onclick = async (e) => {
  const button = e.currentTarget,
    address = "youssefkhaloufi43@gmail.com";
  try {
    await navigator.clipboard.writeText(address);
    button.textContent = "Copied";
    setTimeout(() => (button.textContent = "Copy email"), 1800);
  } catch {
    window.prompt("Copy my email address", address);
  }
};
function draw(canvas, index) {
  const c = canvas.getContext("2d"),
    color = getComputedStyle(root).getPropertyValue("--green");
  c.scale(2, 2);
  c.fillStyle = c.strokeStyle = color;
  const line = (points, alpha = 1, w = 1) => {
    c.globalAlpha = alpha;
    c.lineWidth = w;
    c.beginPath();
    points.forEach(([x, y]) => c.lineTo(x, y));
    c.stroke();
  };
  const dot = ([x, y], r, a = 1) => {
    c.globalAlpha = a;
    c.beginPath();
    c.arc(x, y, r, 0, 2 * Math.PI);
    c.fill();
  };
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  for (let x = 0; x < 600; x += 15)
    for (let y = 10; y < 200; y += 15) dot([x, y], 0.8, 0.2);
  if (index === 0 || index === 2) {
    for (let l = -7; l <= 7; l++) {
      line(
        range(601, (x) => {
          const t = x % 200,
            g = (p, s) => Math.exp(-(((t - p) / s) ** 2));
          const wave =
            9 * g(40, 9) -
            12 * g(81, 4) +
            65 * g(89, 3) -
            23 * g(96, 5) +
            15 * g(146, 15);
          return [
            x,
            100 +
              l * 5 -
              (index === 0
                ? wave
                : 34 * Math.sin(x / 71 + l * 0.1) +
                  20 * Math.cos(x / 32 + l * 0.21)),
          ];
        }),
        l === 0 ? 1 : 0.23,
        l === 0 ? 2.4 : 1,
      );
    }
  } else if (index === 1) {
    const points = [
      [65, 115],
      [98, 58],
      [146, 84],
      [198, 39],
      [255, 87],
      [339, 43],
      [410, 73],
      [518, 46],
      [542, 119],
      [488, 154],
      [409, 129],
      [346, 161],
      [289, 119],
      [193, 156],
      [143, 129],
    ];
    points.forEach((p) => {
      points.forEach((q) => line([p, q], 0.085));
      dot(p, 4);
    });
    line([...points, points[0]], 1, 2);
  } else {
    const layers = range(6, (k) =>
      range([3, 5, 4, 6, 4, 3][k], (j) => [
        85 + k * 86,
        100 + (j - ([3, 5, 4, 6, 4, 3][k] - 1) / 2) * 29,
      ]),
    );
    layers.forEach((layer, k) =>
      layer.forEach((p, i) => {
        (layers[k + 1] || []).forEach((q, j) => {
          if (index !== 3 || Math.abs(i - j) < 2)
            line([p, q], i === j ? 0.85 : 0.23, i === j ? 1.6 : 1);
        });
        if (index === 4) c.fillRect(p[0] - 4, p[1] - 8, 8, 16);
        else dot(p, index === 3 ? 6 : 4);
      }),
    );
  }
}
render("All");
