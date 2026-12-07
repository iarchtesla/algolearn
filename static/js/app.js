/* ==================================================================
   Fun & Visual Algorithms Learning Studio — Frontend (vanilla JS)
   ------------------------------------------------------------------
   Flow:
     Home view  ->  pick an algorithm  ->  workspace auto-loads its
     default example and runs it  ->  step through / auto-play
     ->  final step reveals the result + complete solution code.
   ================================================================== */

/* ---- Global state ---- */
let currentRunId = null;
let currentAlgoKey = null;
let currentRunResult = null;
let autoId = null;
let autoPaused = false;
let algorithmsMeta = {};
let presetsByAlgo = {};

/* ---- Pointer chip colours (theme-aware CSS variables) ---- */
const PTR_COLORS = {
  key: "var(--ptr-key)", i: "var(--ptr-i)", j: "var(--ptr-j)",
  beg: "var(--ptr-beg)", mid: "var(--ptr-mid)", end: "var(--ptr-end)",
  low: "var(--ptr-low)", high: "var(--ptr-high)",
  p: "var(--ptr-p)", q: "var(--ptr-q)", r: "var(--ptr-r)",
  current: "var(--ptr-current)", neighbour: "var(--ptr-neighbour)",
  start: "var(--ptr-current)", target: "var(--ptr-high)",
  left_sum: "var(--ptr-low)", right_sum: "var(--ptr-high)",
  left_low: "var(--ptr-low)", left_high: "var(--ptr-low)",
  right_low: "var(--ptr-high)", right_high: "var(--ptr-high)",
  max_left: "var(--ptr-low)", max_right: "var(--ptr-high)",
  cross_sum: "var(--ptr-beg)", winner: "var(--ptr-current)",
  sum: "var(--ptr-mid)", total: "#475569", result: "var(--ptr-j)",
  k: "var(--ptr-mid)", depth: "#475569", pass: "#475569", swapped: "var(--ptr-i)",
  distance: "var(--ptr-current)", weight: "var(--ptr-mid)",
  candidate: "var(--ptr-low)", best: "var(--ptr-high)",
  from: "var(--ptr-current)", to: "var(--ptr-neighbour)",
  used: "var(--ptr-j)", taken: "var(--ptr-mid)",
  row: "var(--ptr-i)", col: "var(--ptr-j)", queens: "var(--ptr-current)",
  conflicts: "var(--ptr-end)", reason: "var(--ptr-high)",
  left_max: "var(--ptr-low)", right_max: "var(--ptr-high)",
  trapped: "var(--ptr-mid)",
};

/* ---- Extra input fields per algorithm ---- */
const EXTRA_FIELD_DEFS = {
  binary_search: [
    { id: "extra-target", key: "target", label: "Target value", type: "number", placeholder: "e.g. 9" },
  ],
  bfs: [
    { id: "extra-start", key: "start", label: "Start node", type: "number", placeholder: "e.g. 0" },
  ],
  dfs: [
    { id: "extra-start", key: "start", label: "Start node", type: "number", placeholder: "e.g. 0" },
  ],
  dijkstra: [
    { id: "extra-start", key: "start", label: "Source node", type: "number", placeholder: "e.g. 0" },
  ],
  coin_change: [
    { id: "extra-amount", key: "amount", label: "Amount", type: "number", placeholder: "e.g. 63" },
  ],
};

/* ---- DOM references ---- */
const homeView = document.getElementById("home-view");
const algoWorkspace = document.getElementById("algo-workspace");
const algoGrid = document.getElementById("algo-grid");
const backToHomeBtn = document.getElementById("back-to-home-btn");
const workspaceTitle = document.querySelector(".workspace-header .algo-name");
const workspaceBadge = document.querySelector(".workspace-header .algo-category-badge");
const complexityGrid = document.getElementById("complexity-grid");
const presetSelect = document.getElementById("preset-select");
const customTextarea = document.getElementById("custom-input");
const extraFieldsContainer = document.getElementById("extra-fields");
const runBtn = document.getElementById("run-btn");
const randomBtn = document.getElementById("random-btn");

const stepViewer = document.getElementById("step-viewer");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const autoBtn = document.getElementById("auto-btn");
const pauseBtn = document.getElementById("pause-btn");
const resetBtn = document.getElementById("reset-btn");
const speedSlider = document.getElementById("speed-slider");
const speedLabel = document.getElementById("speed-label");
const currentStepEl = document.getElementById("current-step");
const totalStepsEl = document.getElementById("total-steps");
const stepDescription = document.getElementById("step-description");
const storyChip = document.getElementById("story-chip");
const storyText = document.getElementById("story-text");
const pointerRow = document.getElementById("pointer-row");
const visualization = document.getElementById("visualization");
const statePanels = document.getElementById("state-panels");
const orderTrail = document.getElementById("order-trail");
const variablesDisplay = document.getElementById("variables-display");
const resultPanel = document.getElementById("result-panel");
const resultOutput = document.getElementById("result-output");
const solutionCodePanel = document.getElementById("solution-code-panel");
const solutionCodeOutput = document.getElementById("solution-code-output");
const copyCodeBtn = document.getElementById("copy-code-btn");
const toastContainer = document.getElementById("toast-container");
const themeToggle = document.getElementById("theme-toggle");
const themeToggleIcon = document.getElementById("theme-toggle-icon");
const themeToggleLabel = document.getElementById("theme-toggle-label");
const progressFill = document.getElementById("step-progress-fill");
const progressBar = document.getElementById("step-progress");

/* ---- Theme handling ---- */
const THEME_KEY = "algo-theme";

function getStoredTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "dark" || value === "light" ? value : null;
  } catch (_) {
    return null;
  }
}

function systemTheme() {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
      return "dark";
    }
  } catch (_) { /* ignore */ }
  return "light";
}

function applyTheme(theme, persist) {
  const dark = theme === "dark";
  document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
  document.documentElement.style.backgroundColor = dark ? "#070d18" : "#eef2f8";
  if (themeToggle) {
    themeToggle.setAttribute("aria-pressed", String(dark));
    themeToggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeToggle.title = dark ? "Switch to light mode" : "Switch to dark mode";
  }
  if (themeToggleIcon) themeToggleIcon.textContent = dark ? "☀️" : "🌙";
  if (themeToggleLabel) themeToggleLabel.textContent = dark ? "Light mode" : "Dark mode";
  if (persist) {
    try {
      localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    } catch (_) { /* storage unavailable */ }
  }
}

function initTheme() {
  const initial =
    getStoredTheme() ||
    document.documentElement.getAttribute("data-theme") ||
    systemTheme();
  applyTheme(initial, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next, true);
    });
  }

  try {
    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = (event) => {
        if (!getStoredTheme()) applyTheme(event.matches ? "dark" : "light", false);
      };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  } catch (_) { /* ignore */ }
}

/* ---- Helpers ---- */
function escapeHtml(text) {
  if (text == null) return "";
  const d = document.createElement("div");
  d.textContent = String(text);
  return d.innerHTML;
}

function showToast(message, kind = "info") {
  const t = document.createElement("div");
  t.className = `toast ${kind}`;
  t.textContent = message;
  toastContainer.appendChild(t);
  setTimeout(() => {
    t.style.opacity = "0";
    setTimeout(() => t.remove(), 300);
  }, 3000);
}

async function api(url, options = {}) {
  const resp = await fetch(url, options);
  if (!resp.ok) {
    let detail = "";
    try {
      const body = await resp.json();
      detail = body.error || body.message || JSON.stringify(body);
    } catch (_) {
      detail = await resp.text();
    }
    throw new Error(detail || `${resp.status} ${resp.statusText}`);
  }
  return resp.json();
}

/* ==================================================================
   Home view
   ================================================================== */
const CATEGORY_ORDER = ["Sorting", "Searching", "Graph Traversal", "Maximum Subarray", "Backtracking", "Greedy", "Two Pointers"];
const CATEGORY_CLASS = {
  Sorting: "cat-sorting",
  Searching: "cat-searching",
  "Graph Traversal": "cat-graph",
  "Maximum Subarray": "cat-maxsub",
  Backtracking: "cat-backtracking",
  Greedy: "cat-greedy",
  "Two Pointers": "cat-twopointer",
};
const CATEGORY_SHORT = {
  Sorting: "Sorting",
  Searching: "Searching",
  "Graph Traversal": "Graph",
  "Maximum Subarray": "Max Subarray",
  Backtracking: "Backtracking",
  Greedy: "Greedy",
  "Two Pointers": "Two Pointers",
};
const ALGO_ICONS = {
  insertion_sort: "🃏",
  bubble_sort: "🫧",
  merge_sort: "🧩",
  binary_search: "🔍",
  bfs: "🌊",
  dfs: "🌀",
  dijkstra: "🧭",
  nqueens: "♛",
  coin_change: "🪙",
  roof_holes: "🏠",
  max_subarray_dc: "📊",
  max_profit_stock: "💹",
};

/* A compact preview graphic for each home card. */
function cardMiniViz(item) {
  if (item.key === "nqueens") {
    const queens = new Set([1, 7, 8, 14]);
    return `<div class="card-viz card-viz-board" aria-hidden="true">
      ${Array.from({ length: 16 }, (_, i) => `<span class="${queens.has(i) ? "q" : ""}"></span>`).join("")}
    </div>`;
  }
  if (item.key === "coin_change") {
    return `<div class="card-viz card-viz-coins" aria-hidden="true">
      <span>25</span><span>10</span><span>5</span><span>1</span>
    </div>`;
  }
  if (item.key === "roof_holes") {
    const roof = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1];
    const water = [0, 0, 1, 0, 1, 2, 1, 0, 0, 1, 0, 0];
    const peak = Math.max(...roof);
    const cols = roof.map((v, i) => {
      const bar = Math.round((v / peak) * 100);
      const fill = Math.round((water[i] / peak) * 100);
      return `<span class="roof-mini-col">
        <span class="roof-mini-water" style="height:${fill}%"></span>
        <span class="roof-mini-bar" style="height:${bar}%"></span>
      </span>`;
    }).join("");
    return `<div class="card-viz card-viz-roof" aria-hidden="true">${cols}</div>`;
  }
  if (item.category === "Graph Traversal") {
    const pts = [[10, 27], [30, 10], [50, 25], [70, 9], [90, 27], [50, 33]];
    const edges = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5], [5, 4], [0, 2]];
    return `<svg class="card-viz card-viz-graph" viewBox="0 0 100 40" aria-hidden="true">
      ${edges.map(([a, b]) => `<line x1="${pts[a][0]}" y1="${pts[a][1]}" x2="${pts[b][0]}" y2="${pts[b][1]}"/>`).join("")}
      ${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4"/>`).join("")}
    </svg>`;
  }
  const nums = (String(item.example || "").match(/-?\d+/g) || [])
    .slice(0, 12)
    .map(Number);
  if (nums.length < 2) return "";
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const range = Math.max(max - min, 1);
  const bars = nums
    .map((v) => `<span style="height:${18 + Math.round(((v - min) / range) * 82)}%"></span>`)
    .join("");
  return `<div class="card-viz card-viz-bars" aria-hidden="true">${bars}</div>`;
}

function renderHomeView(meta) {
  const entries = Object.entries(meta).map(([key, item]) => ({ key, ...item }));
  // Group by category while preserving the registry order inside each group.
  entries.sort((a, b) => {
    const ia = CATEGORY_ORDER.indexOf(a.category);
    const ib = CATEGORY_ORDER.indexOf(b.category);
    return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
  });

  algoGrid.innerHTML = entries
    .map((item) => {
      const catClass = CATEGORY_CLASS[item.category] || "cat-generic";
      const catLabel = CATEGORY_SHORT[item.category] || item.category;
      const icon = ALGO_ICONS[item.key] || "🧮";
      return `
        <article class="algo-card ${catClass}" data-algo="${escapeHtml(item.key)}"
                 role="button" tabindex="0" aria-label="Open ${escapeHtml(item.name)}">
          <div class="card-top">
            <span class="algo-icon" aria-hidden="true">${icon}</span>
            <span class="category-badge">${escapeHtml(catLabel)}</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.description || "")}</p>
          ${cardMiniViz(item)}
          <div class="complexity-badge">⏱ ${escapeHtml(item.complexity_summary || "")}</div>
          <div class="card-foot">
            <span class="card-cta">Open workspace <span class="arrow" aria-hidden="true">→</span></span>
          </div>
        </article>`;
    })
    .join("");
}

function showHome() {
  stopAuto();
  currentRunId = null;
  currentAlgoKey = null;
  currentRunResult = null;
  algoWorkspace.classList.add("hidden");
  homeView.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ==================================================================
   Workspace setup
   ================================================================== */
async function selectAlgorithm(algoKey) {
  const meta = algorithmsMeta[algoKey];
  if (!meta) {
    showToast(`Unknown algorithm "${algoKey}".`, "error");
    return;
  }

  stopAuto();
  currentAlgoKey = algoKey;
  currentRunId = null;
  currentRunResult = null;

  homeView.classList.add("hidden");
  algoWorkspace.classList.remove("hidden");
  window.scrollTo({ top: 0, behavior: "smooth" });

  if (workspaceTitle) workspaceTitle.textContent = meta.name;
  if (workspaceBadge) {
    workspaceBadge.textContent = meta.category;
    workspaceBadge.className =
      "algo-category-badge " + (CATEGORY_CLASS[meta.category] || "cat-generic");
  }

  // Complexity card
  complexityGrid.innerHTML = `
    <div><span class="k">Time</span>${escapeHtml(meta.complexity_summary || "—")}</div>
    <div><span class="k">What it does</span>${escapeHtml(meta.description || "—")}</div>
    <div><span class="k">Example</span><span class="mono">${escapeHtml(meta.example || "—")}</span></div>`;

  // Extra fields (target / start node)
  extraFieldsContainer.innerHTML = "";
  (EXTRA_FIELD_DEFS[algoKey] || []).forEach((def) => {
    const wrap = document.createElement("div");
    wrap.className = "extra-field";
    wrap.innerHTML = `<label for="${def.id}">${escapeHtml(def.label)}</label>
      <input id="${def.id}" type="${def.type}" placeholder="${escapeHtml(def.placeholder)}">`;
    extraFieldsContainer.appendChild(wrap);
  });

  // Presets from the backend
  const presets = presetsByAlgo[algoKey] || [];
  presetSelect.innerHTML = "";
  presets.forEach((p, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = p.name;
    presetSelect.appendChild(opt);
  });
  if (presets.length === 0) {
    presetSelect.innerHTML = '<option value="">(no presets)</option>';
    presetSelect.disabled = true;
    customTextarea.value = "";
  } else {
    presetSelect.disabled = false;
    presetSelect.value = "0";
    applyPreset(presets[0]);
  }

  hideResult();
  // Auto-run the default example so Next / Auto Play work immediately.
  await executeRun();
}

function applyPreset(preset) {
  if (!preset) return;
  const input = preset.input;
  if (typeof input === "string") customTextarea.value = input;
  else if (Array.isArray(input)) customTextarea.value = input.join(", ");
  else customTextarea.value = JSON.stringify(input);

  (EXTRA_FIELD_DEFS[currentAlgoKey] || []).forEach((def) => {
    const el = document.getElementById(def.id);
    if (!el) return;
    const v = preset[def.key];
    el.value = v === undefined || v === null ? "" : v;
  });

  // Sensible default so Run works right away even if a preset omits it.
  const startEl = document.getElementById("extra-start");
  if (startEl && startEl.value === "") startEl.value = "0";
}

function readExtraFields() {
  const extra = {};
  (EXTRA_FIELD_DEFS[currentAlgoKey] || []).forEach((def) => {
    const el = document.getElementById(def.id);
    if (!el) return;
    const raw = (el.value || "").trim();
    if (raw !== "") extra[def.key] = Number(raw);
  });
  return extra;
}

function buildPayload() {
  const algoKey = currentAlgoKey;
  const raw = (customTextarea.value || "").trim();
  if (!raw) throw new Error("Please provide input or choose a preset example.");

  const extra = readExtraFields();

  if (algoKey === "binary_search" && extra.target === undefined) {
    throw new Error("Please enter a target value for Binary Search.");
  }
  if ((algoKey === "bfs" || algoKey === "dfs" || algoKey === "dijkstra") && extra.start === undefined) {
    extra.start = 0;
  }
  if (algoKey === "coin_change" && extra.amount === undefined) {
    throw new Error("Please enter the amount to make with Coin Change.");
  }

  let inputValues;
  if (algoKey === "bfs" || algoKey === "dfs" || algoKey === "dijkstra") {
    try {
      inputValues = JSON.parse(raw);
    } catch (_) {
      const sample = algoKey === "dijkstra"
        ? '{"0": [[1, 4], [2, 1]], "1": [[0, 4]]}'
        : '{"0": [1, 2], "1": [0]}';
      throw new Error(`Graph input must be valid JSON, e.g. ${sample}`);
    }
    if (typeof inputValues !== "object" || Array.isArray(inputValues)) {
      throw new Error("Graph input must be a JSON object mapping nodes to neighbour lists.");
    }
    if (algoKey === "dijkstra") {
      const bad = Object.values(inputValues).some((edges) => {
        if (Array.isArray(edges)) {
          return edges.some((edge) => !Array.isArray(edge) || edge.length !== 2);
        }
        return typeof edges !== "object" || edges === null;
      });
      if (bad) {
        throw new Error("Dijkstra input must map each node to [[neighbour, weight], ...] pairs.");
      }
    }
  } else {
    inputValues = raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));
    if (inputValues.length === 0) throw new Error("Please enter at least one numeric value.");
    if (algoKey === "nqueens") {
      const n = inputValues[0];
      if (!Number.isInteger(n) || n < 1 || n > 8) {
        throw new Error("N-Queens board size must be a whole number between 1 and 8.");
      }
      inputValues = [n];
    }
  }

  return { algorithm: algoKey, input: inputValues, ...extra };
}

async function executeRun() {
  if (!currentAlgoKey) return;
  stopAuto();
  hideResult();
  try {
    const payload = buildPayload();
    const data = await api("/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    initRunFromServer(data);
  } catch (e) {
    showToast("Error: " + e.message, "error");
    stepViewer.classList.add("hidden");
  }
}

/* ==================================================================
   Run / step state
   ================================================================== */
function setStepCounter(index) {
  const total = Number(totalStepsEl.textContent) || 1;
  currentStepEl.textContent = String(index + 1);
  if (progressFill) {
    const pct = total > 0 ? Math.min(100, ((index + 1) / total) * 100) : 0;
    progressFill.style.width = pct + "%";
    if (progressBar) progressBar.setAttribute("aria-valuenow", String(Math.round(pct)));
  }
}

function initRunFromServer(data) {
  currentRunId = data.run_id;
  currentRunResult = data.result;
  totalStepsEl.textContent = String((data.steps_total || 0) + 1);
  stepViewer.classList.remove("hidden");
  hideResult();

  const isFinal = (data.steps_total || 0) === 0;
  setStepCounter(0);
  renderStep(data.step, isFinal);

  prevBtn.disabled = true;
  nextBtn.disabled = isFinal;
  autoBtn.disabled = isFinal;
  pauseBtn.disabled = true;
  resetBtn.disabled = false;
  autoBtn.textContent = "⏯ Auto Play";
}

function hideResult() {
  resultPanel.classList.add("hidden");
  solutionCodePanel.classList.add("hidden");
}

async function stepForward() {
  if (!currentRunId) return null;
  try {
    const data = await api(`/next/${currentRunId}`);
    setStepCounter(data.step_idx);
    renderStep(data.step, data.finished);
    prevBtn.disabled = data.step_idx === 0;
    nextBtn.disabled = data.finished;
    autoBtn.disabled = data.finished;
    pauseBtn.disabled = data.finished;
    if (data.finished) stopAuto();
    return data;
  } catch (e) {
    showToast("Could not advance: " + e.message, "error");
    stopAuto();
    return null;
  }
}

async function stepBack() {
  if (!currentRunId) return;
  try {
    const data = await api(`/prev/${currentRunId}`);
    setStepCounter(data.step_idx);
    renderStep(data.step, false);
    prevBtn.disabled = data.step_idx === 0;
    nextBtn.disabled = false;
    autoBtn.disabled = false;
    pauseBtn.disabled = true;
  } catch (e) {
    showToast("Could not go back: " + e.message, "error");
  }
}

async function stepReset() {
  if (!currentRunId) return;
  try {
    const data = await api(`/reset/${currentRunId}`);
    setStepCounter(0);
    renderStep(data.step, false);
    prevBtn.disabled = true;
    nextBtn.disabled = false;
    autoBtn.disabled = false;
    pauseBtn.disabled = true;
  } catch (e) {
    showToast("Could not reset: " + e.message, "error");
  }
}

/* ---- Auto play ---- */
function stopAuto() {
  if (autoId) {
    clearInterval(autoId);
    autoId = null;
  }
  autoPaused = false;
  autoBtn.textContent = "⏯ Auto Play";
  pauseBtn.textContent = "⏸ Pause";
  pauseBtn.disabled = true;
}

function toggleAuto() {
  if (autoId) {
    stopAuto();
    return;
  }
  autoPaused = false;
  autoBtn.textContent = "⏹ Stop";
  pauseBtn.textContent = "⏸ Pause";
  pauseBtn.disabled = false;
  autoId = setInterval(() => {
    if (autoPaused) return;
    stepForward();
  }, parseInt(speedSlider.value, 10));
}

/* ==================================================================
   Rendering a single step
   ================================================================== */
function renderStep(step, isFinal) {
  if (!step) return;

  const story = step.story || "No description.";
  storyText.textContent = story;
  storyChip.style.display = "inline-flex";
  stepDescription.textContent = story;

  renderVariables(step);

  const algo = currentAlgoKey || "";
  renderPointers(step);

  visualization.innerHTML = "";
  statePanels.innerHTML = "";
  orderTrail.style.display = "none";

  if (algo === "bfs" || algo === "dfs") {
    renderGraphStep(step, algo);
  } else if (algo === "dijkstra") {
    renderDijkstraStep(step);
  } else if (algo === "nqueens") {
    renderNQueensStep(step);
  } else if (algo === "coin_change") {
    renderCoinChangeStep(step);
  } else if (algo === "roof_holes") {
    renderRoofHolesStep(step);
  } else if (algo === "binary_search") {
    renderBinarySearch(step);
  } else if (step.array && step.array.length) {
    renderArrayBars(step);
  } else {
    visualization.innerHTML = '<p class="muted-note">(nothing to visualise in this step)</p>';
  }

  if (isFinal) revealFinal(step); else hideResult();
}

function renderVariables(step) {
  const skip = new Set([
    "array", "graph", "order", "queue", "stack", "call_stack", "visited", "L", "R", "result",
    "distances", "frontier", "water", "coins_used", "solution", "board", "queens", "chosen", "conflicts",
  ]);
  const vars = step.variables || {};
  const lines = [];
  for (const [k, v] of Object.entries(vars)) {
    if (skip.has(k)) continue;
    const text = typeof v === "object" ? JSON.stringify(v) : String(v);
    lines.push(`${k} = ${text}`);
  }
  variablesDisplay.textContent = lines.length ? lines.join("\n") : "";
  variablesDisplay.style.display = lines.length ? "block" : "none";
}

function renderPointers(step) {
  pointerRow.innerHTML = "";
  const ptr = step.pointers || {};
  const skip = new Set(["graph", "order", "queue", "stack", "call_stack", "visited", "distances", "frontier"]);
  for (const [name, val] of Object.entries(ptr)) {
    if (skip.has(name)) continue;
    const chip = document.createElement("span");
    chip.className = "ptr-chip";
    chip.style.background = PTR_COLORS[name] || "#2563eb";
    chip.textContent = `${name} = ${typeof val === "object" ? JSON.stringify(val) : val}`;
    pointerRow.appendChild(chip);
  }
  pointerRow.style.display = pointerRow.children.length ? "flex" : "none";
}

/* ---- Final result + solution code (only at the last step) ---- */
function formatResult(algoKey, result) {
  if (algoKey === "binary_search") {
    if (result === -1 || result === null || result === undefined) {
      return "Target not found in the array (result = -1).\nThe search interval became empty, so the target is not present.";
    }
    return `Target found at index ${result}.`;
  }
  if (algoKey === "dijkstra" && result && typeof result === "object") {
    const start = result.start;
    const distances = result.distances || {};
    const paths = result.paths || {};
    const lines = [`Shortest distances from source ${start}:`];
    Object.keys(distances)
      .sort((a, b) => Number(a) - Number(b))
      .forEach((node) => {
        const d = distances[node];
        const path = paths[node];
        const distText = d === null || d === undefined ? "∞ (unreachable)" : d;
        const pathText = Array.isArray(path) ? `  via ${path.join(" → ")}` : "";
        lines.push(`  ${node}: ${distText}${pathText}`);
      });
    return lines.join("\n");
  }
  if (algoKey === "nqueens" && result && typeof result === "object") {
    const n = result.n || 0;
    if (!result.found) {
      return `No solution exists for N = ${n}.\nBacktracking exhausted every possible placement.`;
    }
    const solution = result.solution || [];
    const board = Array.from({ length: n }, () => Array(n).fill("."));
    solution.forEach(([r, c]) => { board[r][c] = "Q"; });
    const rows = board.map((row) => row.join(" "));
    const queenText = solution.map(([r, c]) => `(${r}, ${c})`).join(", ");
    return [`N = ${n} — solution found`, "", ...rows, "", `Queens: ${queenText}`].join("\n");
  }
  if (algoKey === "coin_change" && result && typeof result === "object") {
    const used = result.coins_used || [];
    const lines = [];
    lines.push(`Coins used: ${used.length ? used.join(" + ") : "(none)"}`);
    lines.push(`Coin count: ${result.count}`);
    if (!result.exact) {
      lines.push(`Remaining amount: ${result.remaining} — greedy could not make exact change.`);
    } else if (result.greedy_is_optimal) {
      lines.push("Greedy matches the optimal coin count.");
    } else {
      lines.push(`Greedy is not optimal: the best solution uses ${result.optimal_count} coins.`);
    }
    return lines.join("\n");
  }
  if (algoKey === "roof_holes" && result && typeof result === "object") {
    const water = result.water || [];
    return `Total water trapped = ${result.total_water} units.\nPer-index water = [${water.join(", ")}]`;
  }
  return typeof result === "string" ? result : JSON.stringify(result, null, 2);
}

function revealFinal(step) {
  let result = currentRunResult;
  if (result === undefined || result === null) {
    const vars = (step && step.variables) || {};
    result = vars.result !== undefined ? vars.result : vars;
  }
  resultOutput.textContent = formatResult(currentAlgoKey, result);

  const meta = algorithmsMeta[currentAlgoKey] || {};
  if (meta.solution_code) {
    solutionCodeOutput.textContent = meta.solution_code;
    solutionCodePanel.classList.remove("hidden");
  }
  resultPanel.classList.remove("hidden");
  resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ==================================================================
   Visualisers
   ================================================================== */
function renderArrayBars(step) {
  const arr = step.array || [];
  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = Math.max(max - min, 1);
  const maxHeight = 120;

  const sortedTo = typeof step.sorted_to === "number" ? step.sorted_to : -1;
  const comparing = new Set(step.comparing || []);
  const swapping = new Set(step.swapping || []);
  const active = new Set(step.active || []);
  const keyIdx = typeof step.key_index === "number" ? step.key_index : -1;

  // Subarray range highlight (maximum subarray / stock profit traces)
  const ptr = step.pointers || {};
  const rangeLow = Number.isFinite(Number(ptr.low)) && ptr.low !== undefined ? Number(ptr.low) : null;
  const rangeHigh = Number.isFinite(Number(ptr.high)) && ptr.high !== undefined ? Number(ptr.high) : null;

  let bars = "";
  arr.forEach((v, i) => {
    const h = Math.max(6, Math.round(((v - min) / range) * maxHeight) + 6);
    let cls = "bar";
    if (rangeLow !== null && rangeHigh !== null && i >= rangeLow && i <= rangeHigh) cls += " in-range";
    if (swapping.has(i)) cls += " swapping";
    else if (comparing.has(i)) cls += " comparing";
    else if (active.has(i)) cls += " active";
    else if (sortedTo >= 0 && i < sortedTo) cls += " sorted";
    if (i === keyIdx) cls += " key-bar";
    bars += `<div class="bar-col">
        <span class="bar-value">${v}</span>
        <div class="${cls}" style="height:${h}px"></div>
        <span class="bar-index">${i}</span>
      </div>`;
  });

  visualization.innerHTML = `<div class="array-visual">${bars}</div>`;
}

function renderBinarySearch(step) {
  const arr = step.array || [];
  if (!arr.length) {
    visualization.innerHTML = '<p class="muted-note">(empty array)</p>';
    return;
  }
  const ptr = step.pointers || {};
  const toNum = (v) => (v === undefined || v === null ? -1 : Number(v));
  const beg = toNum(ptr.beg);
  const mid = toNum(ptr.mid);
  const end = toNum(ptr.end);

  let cells = "";
  arr.forEach((v, i) => {
    let cls = "bs-cell";
    if (i === mid) cls += " bs-mid";
    else if (i < beg || i > end) cls += " bs-out";
    else cls += " bs-in";
    const marks = [];
    if (i === beg) marks.push("beg");
    if (i === mid) marks.push("mid");
    if (i === end) marks.push("end");
    cells += `<div class="${cls}">
        <span class="bs-idx">${i}</span>
        <span class="bs-val">${v}</span>
        <span class="bs-mark">${marks.join(" · ")}</span>
      </div>`;
  });

  const note = step.action === "not-found"
    ? '<div class="bs-note">Target not found — the search interval is empty.</div>'
    : "";
  visualization.innerHTML = `<div class="bs-visual">${cells}</div>${note}`;
}

function renderGraphStep(step, algo) {
  const graph = step.graph || {};
  const order = step.order || [];
  const queue = step.queue || [];
  const stack = step.stack || [];
  const current = step.pointers && step.pointers.current !== undefined
    ? Number(step.pointers.current)
    : null;

  const nodes = Object.keys(graph).map(Number).sort((a, b) => a - b);
  const n = nodes.length;
  const cx = 210, cy = 135, radius = 95;
  const pos = (idx) => {
    const angle = (idx / Math.max(n, 1)) * 2 * Math.PI - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const visited = new Set(order.map(Number));
  const inQueue = new Set(queue.map(Number));
  const inStack = new Set(stack.map(Number));

  let svg = `<svg viewBox="0 0 420 280" class="graph-svg" role="img" aria-label="graph visualisation">`;

  const drawn = new Set();
  for (const u of nodes) {
    const [ux, uy] = pos(nodes.indexOf(u));
    for (const rawV of graph[String(u)] || []) {
      const v = Number(rawV);
      const vi = nodes.indexOf(v);
      if (vi < 0) continue;
      const pair = `${Math.min(u, v)}-${Math.max(u, v)}`;
      if (drawn.has(pair)) continue;
      drawn.add(pair);
      const [vx, vy] = pos(vi);
      svg += `<line class="g-edge" x1="${ux}" y1="${uy}" x2="${vx}" y2="${vy}"/>`;
    }
  }

  for (let idx = 0; idx < n; idx++) {
    const u = nodes[idx];
    const [ux, uy] = pos(idx);
    let state = "g-idle";
    if (u === current) state = "g-current";
    else if (visited.has(u)) state = "g-visited";
    else if (inQueue.has(u)) state = "g-queue";
    else if (inStack.has(u)) state = "g-stack";

    if (u === current) {
      svg += `<circle class="g-current-ring" cx="${ux}" cy="${uy}" r="27"/>`;
    }
    svg += `<circle class="g-node ${state}" cx="${ux}" cy="${uy}" r="20"/>`;
    svg += `<text class="g-label" x="${ux}" y="${uy + 5}" text-anchor="middle">${u}</text>`;
  }
  svg += `</svg>`;
  visualization.innerHTML = svg;

  let panels = "";
  if (algo === "bfs") {
    panels += statePanel("FIFO Queue", queue, "queue", "front ← → rear");
  } else {
    panels += statePanel("Stack (top last)", [...stack].reverse(), "stack", "↑ top");
  }
  if (step.backtrack) {
    panels += `<div class="state-panel backtrack">
      <h5>⏎ Backtrack</h5>
      <div class="backtrack-text">No unvisited neighbours — pop back up.</div>
    </div>`;
  }
  statePanels.innerHTML = panels;

  if (order.length) {
    orderTrail.style.display = "block";
    orderTrail.innerHTML = `<b>Visited order:</b> ${order.join(" → ")}`;
  }
}

function statePanel(title, items, kind, label) {
  const boxes = items.length
    ? items.map((v, i) => `<div class="${kind}-node${i === 0 ? " head" : ""}">${v}</div>`).join("")
    : '<span class="empty-note">empty</span>';
  return `<div class="state-panel">
      <h5>${title}</h5>
      <div class="${kind}-boxes">${boxes}</div>
      <div class="state-label">${label}</div>
    </div>`;
}

function renderDijkstraStep(step) {
  const graph = step.graph || {};
  const distances = step.distances || {};
  const visited = new Set((step.visited || []).map(Number));
  const frontier = step.frontier || [];
  const frontierNodes = new Set(frontier.map((entry) => Number(entry[0])));
  const ptr = step.pointers || {};
  const current = ptr.current !== undefined ? Number(ptr.current) : null;
  const neighbour = ptr.neighbour !== undefined ? Number(ptr.neighbour) : null;

  const nodes = Object.keys(graph).map(Number).sort((a, b) => a - b);
  const n = nodes.length;
  const cx = 210, cy = 138, radius = 92;
  const pos = (idx) => {
    const angle = (idx / Math.max(n, 1)) * 2 * Math.PI - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const activeEdge = current !== null && neighbour !== null
    ? `${Math.min(current, neighbour)}-${Math.max(current, neighbour)}`
    : null;

  let svg = `<svg viewBox="0 0 420 300" class="graph-svg" role="img" aria-label="weighted graph visualisation">`;
  const drawn = new Set();
  for (const u of nodes) {
    const [ux, uy] = pos(nodes.indexOf(u));
    for (const edge of graph[String(u)] || []) {
      const v = Number(edge[0]);
      const weight = Number(edge[1]);
      const vi = nodes.indexOf(v);
      if (vi < 0) continue;
      const pair = `${Math.min(u, v)}-${Math.max(u, v)}`;
      if (drawn.has(pair)) continue;
      drawn.add(pair);
      const [vx, vy] = pos(vi);
      const cls = pair === activeEdge ? "g-edge g-edge-active" : "g-edge";
      svg += `<line class="${cls}" x1="${ux}" y1="${uy}" x2="${vx}" y2="${vy}"/>`;
      const mx = (ux + vx) / 2;
      const my = (uy + vy) / 2;
      svg += `<text class="g-weight" x="${mx}" y="${my - 4}" text-anchor="middle">${weight}</text>`;
    }
  }

  for (let idx = 0; idx < n; idx++) {
    const u = nodes[idx];
    const [ux, uy] = pos(idx);
    let state = "g-idle";
    if (u === current) state = "g-current";
    else if (visited.has(u)) state = "g-visited";
    else if (frontierNodes.has(u)) state = "g-frontier";

    if (u === current) {
      svg += `<circle class="g-current-ring" cx="${ux}" cy="${uy}" r="27"/>`;
    }
    svg += `<circle class="g-node ${state}" cx="${ux}" cy="${uy}" r="20"/>`;
    svg += `<text class="g-label" x="${ux}" y="${uy + 5}" text-anchor="middle">${u}</text>`;
    const d = distances[String(u)];
    svg += `<text class="g-dist" x="${ux}" y="${uy + 36}" text-anchor="middle">${d === null || d === undefined ? "∞" : d}</text>`;
  }
  svg += `</svg>`;
  visualization.innerHTML = svg;

  const items = nodes.map((u) => {
    const d = distances[String(u)];
    let cls = "dist-item";
    if (visited.has(u)) cls += " visited";
    else if (u === current) cls += " current";
    return `<div class="${cls}"><span class="dist-node">${u}</span><span class="dist-value">${d === null || d === undefined ? "∞" : d}</span></div>`;
  }).join("");

  const frontierText = frontier.length
    ? frontier.map(([node, d]) => `${node} (${d})`).join(", ")
    : "empty";

  statePanels.innerHTML = `
    <div class="state-panel dist-panel">
      <h5>Shortest distances</h5>
      <div class="dist-grid">${items}</div>
    </div>
    <div class="state-panel">
      <h5>Frontier</h5>
      <div class="frontier-text">${frontierText}</div>
      <div class="state-label">smallest distance first</div>
    </div>`;
}

function renderNQueensStep(step) {
  const n = Number(step.size) || (step.board ? step.board.length : 0);
  if (!n) {
    visualization.innerHTML = '<p class="muted-note">(empty board)</p>';
    return;
  }
  const queens = new Set((step.queens || []).map(([r, c]) => `${r},${c}`));
  const conflicts = new Set((step.conflicts || []).map(([r, c]) => `${r},${c}`));
  const active = (step.active || [])[0];
  const activeKey = Array.isArray(active) ? `${active[0]},${active[1]}` : null;

  let cells = "";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const key = `${r},${c}`;
      let cls = "queen-cell";
      if ((r + c) % 2 === 1) cls += " dark";
      if (queens.has(key)) cls += " has-queen";
      if (conflicts.has(key)) cls += " conflict";
      if (key === activeKey) cls += " current";
      cells += `<div class="${cls}" title="row ${r}, column ${c}">${queens.has(key) ? "♛" : ""}</div>`;
    }
  }
  visualization.innerHTML = `<div class="queen-board" style="grid-template-columns:repeat(${n}, minmax(0, 1fr));">${cells}</div>`;

  const queenText = (step.queens || []).map(([r, c]) => `(${r},${c})`).join(" ");
  let panels = `<div class="state-panel">
      <h5>Placed queens</h5>
      <div class="queen-list">${queenText || '<span class="empty-note">none yet</span>'}</div>
    </div>`;
  if (step.conflicts && step.conflicts.length) {
    const conflictText = step.conflicts.map(([r, c]) => `(${r},${c})`).join(" ");
    panels += `<div class="state-panel conflict-panel">
      <h5>Conflict</h5>
      <div class="backtrack-text">Attacked by ${conflictText}</div>
    </div>`;
  }
  if (step.backtrack) {
    panels += `<div class="state-panel backtrack">
      <h5>⏎ Backtrack</h5>
      <div class="backtrack-text">Remove the queen and try the next column.</div>
    </div>`;
  }
  statePanels.innerHTML = panels;
}

function renderCoinChangeStep(step) {
  const coins = step.coins || [];
  const chosen = step.chosen || [];
  const remaining = Number(step.remaining) || 0;
  const total = remaining + chosen.reduce((sum, coin) => sum + Number(coin), 0);
  const used = chosen.length;
  const pct = total > 0
    ? Math.max(0, Math.min(100, Math.round(((total - remaining) / total) * 100)))
    : 100;

  const denoms = coins.map((coin) => {
    const active = Number(step.coin) === Number(coin);
    const taken = active && step.taken ? `${step.taken}×` : "";
    return `<div class="coin-denom${active ? " active" : ""}">
      <span class="coin-face">${coin}</span>
      <span class="coin-taken">${taken}</span>
    </div>`;
  }).join("");

  const chosenChips = chosen.length
    ? chosen.map((coin) => `<span class="coin-chip">${coin}</span>`).join("")
    : '<span class="empty-note">none yet</span>';

  visualization.innerHTML = `
    <div class="coin-visual">
      <div class="coin-summary">
        <div class="coin-stat"><span class="k">Amount</span><b>${total}</b></div>
        <div class="coin-stat"><span class="k">Remaining</span><b>${remaining}</b></div>
        <div class="coin-stat"><span class="k">Coins used</span><b>${used}</b></div>
      </div>
      <div class="coin-progress"><span style="width:${pct}%"></span></div>
      <div class="coin-denoms">${denoms}</div>
      <div class="coin-chosen-wrap">
        <h5>Chosen coins</h5>
        <div class="coin-chosen">${chosenChips}</div>
      </div>
    </div>`;
}

function renderRoofHolesStep(step) {
  const heights = step.array || [];
  const water = step.water || [];
  const n = heights.length;
  if (!n) {
    visualization.innerHTML = '<p class="muted-note">(no roof bars)</p>';
    return;
  }
  const peak = Math.max(...heights, 1);
  const active = new Set(step.active || []);
  const left = Number(step.left);
  const right = Number(step.right);
  const maxHeight = 170;

  let cols = "";
  heights.forEach((height, index) => {
    const barHeight = Math.max(2, Math.round((height / peak) * maxHeight));
    const waterHeight = Math.round(((water[index] || 0) / peak) * maxHeight);
    const cls = active.has(index) ? "roof-col active" : "roof-col";
    cols += `<div class="${cls}">
      <div class="roof-stack">
        <div class="roof-water" style="height:${waterHeight}px"></div>
        <div class="roof-bar" style="height:${barHeight}px"></div>
      </div>
      <span class="roof-index">${index}</span>
      ${index === left ? '<span class="roof-pointer left">L</span>' : ""}
      ${index === right ? '<span class="roof-pointer right">R</span>' : ""}
    </div>`;
  });
  visualization.innerHTML = `<div class="roof-visual">${cols}</div>`;

  const total = Number(step.total) || 0;
  statePanels.innerHTML = `
    <div class="state-panel">
      <h5>Water trapped</h5>
      <div class="roof-total">${total} units</div>
    </div>
    <div class="state-panel">
      <h5>Tallest roofs</h5>
      <div class="roof-max">left_max = ${step.left_max} · right_max = ${step.right_max}</div>
    </div>`;
}

/* ==================================================================
   Random input generation
   ================================================================== */
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function generateRandomInput() {
  const algo = currentAlgoKey;
  if (!algo) return;

  if (algo === "binary_search") {
    const n = randInt(6, 10);
    const arr = [];
    let cur = randInt(1, 5);
    for (let i = 0; i < n; i++) {
      cur += randInt(1, 5);
      arr.push(cur);
    }
    const target = Math.random() < 0.75 ? arr[randInt(0, arr.length - 1)] : randInt(1, 100);
    customTextarea.value = arr.join(", ");
    const t = document.getElementById("extra-target");
    if (t) t.value = String(target);
  } else if (algo === "bfs" || algo === "dfs") {
    const n = 6;
    const graph = {};
    for (let i = 0; i < n; i++) graph[i] = [];
    for (let i = 1; i < n; i++) {
      const p = randInt(0, i - 1);
      graph[i].push(p);
      graph[p].push(i);
    }
    for (let e = 0; e < 3; e++) {
      const a = randInt(0, n - 1), b = randInt(0, n - 1);
      if (a !== b && !graph[a].includes(b)) {
        graph[a].push(b);
        graph[b].push(a);
      }
    }
    Object.values(graph).forEach((l) => l.sort((x, y) => x - y));
    customTextarea.value = JSON.stringify(graph);
    const s = document.getElementById("extra-start");
    if (s) s.value = "0";
  } else if (algo === "dijkstra") {
    const n = randInt(5, 7);
    const graph = {};
    for (let i = 0; i < n; i++) graph[i] = [];
    for (let i = 1; i < n; i++) {
      const p = randInt(0, i - 1);
      const w = randInt(1, 9);
      graph[i].push([p, w]);
      graph[p].push([i, w]);
    }
    for (let e = 0; e < 3; e++) {
      const a = randInt(0, n - 1), b = randInt(0, n - 1);
      if (a !== b && !graph[a].some(([v]) => v === b)) {
        const w = randInt(1, 9);
        graph[a].push([b, w]);
        graph[b].push([a, w]);
      }
    }
    Object.values(graph).forEach((edges) => edges.sort((x, y) => x[0] - y[0]));
    customTextarea.value = JSON.stringify(graph);
    const s = document.getElementById("extra-start");
    if (s) s.value = "0";
  } else if (algo === "nqueens") {
    customTextarea.value = String(randInt(4, 6));
  } else if (algo === "coin_change") {
    const denoms = [25, 10, 5, 1];
    customTextarea.value = denoms.join(", ");
    const a = document.getElementById("extra-amount");
    if (a) a.value = String(randInt(20, 99));
  } else if (algo === "roof_holes") {
    const n = randInt(8, 12);
    customTextarea.value = Array.from({ length: n }, () => randInt(0, 6)).join(", ");
  } else if (algo === "max_subarray_dc") {
    const n = randInt(8, 12);
    customTextarea.value = Array.from({ length: n }, () => randInt(-20, 20)).join(", ");
  } else if (algo === "max_profit_stock") {
    const n = randInt(8, 12);
    const arr = [];
    let price = randInt(50, 150);
    for (let i = 0; i < n; i++) {
      price = Math.max(1, price + randInt(-15, 15));
      arr.push(price);
    }
    customTextarea.value = arr.join(", ");
  } else {
    const n = randInt(5, 10);
    customTextarea.value = Array.from({ length: n }, () => randInt(1, 99)).join(", ");
  }
}

/* ==================================================================
   Events
   ================================================================== */
algoGrid.addEventListener("click", (e) => {
  const card = e.target.closest(".algo-card[data-algo]");
  if (card) selectAlgorithm(card.dataset.algo);
});

algoGrid.addEventListener("keydown", (e) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const card = e.target.closest(".algo-card[data-algo]");
  if (!card) return;
  e.preventDefault();
  selectAlgorithm(card.dataset.algo);
});

backToHomeBtn.addEventListener("click", showHome);

presetSelect.addEventListener("change", async () => {
  const presets = presetsByAlgo[currentAlgoKey] || [];
  const preset = presets[Number(presetSelect.value)];
  if (!preset) return;
  applyPreset(preset);
  await executeRun();
});

customTextarea.addEventListener("input", () => {
  stopAuto();
  hideResult();
});

runBtn.addEventListener("click", executeRun);

randomBtn.addEventListener("click", async () => {
  if (!currentAlgoKey) {
    showToast("Pick an algorithm first.", "error");
    return;
  }
  generateRandomInput();
  presetSelect.value = "";
  await executeRun();
});

prevBtn.addEventListener("click", () => {
  stopAuto();
  stepBack();
});
nextBtn.addEventListener("click", () => {
  stopAuto();
  stepForward();
});
resetBtn.addEventListener("click", () => {
  stopAuto();
  stepReset();
});
autoBtn.addEventListener("click", toggleAuto);
pauseBtn.addEventListener("click", () => {
  if (!autoId) return;
  autoPaused = !autoPaused;
  pauseBtn.textContent = autoPaused ? "▶ Resume" : "⏸ Pause";
});
speedSlider.addEventListener("input", (e) => {
  speedLabel.textContent = `${e.target.value} ms`;
  if (autoId) {
    clearInterval(autoId);
    autoId = setInterval(() => {
      if (!autoPaused) stepForward();
    }, parseInt(e.target.value, 10));
  }
});

/* Copy the revealed solution code to the clipboard. */
if (copyCodeBtn) {
  copyCodeBtn.addEventListener("click", async () => {
    const code = solutionCodeOutput.textContent || "";
    if (!code) return;
    let copied = false;
    try {
      await navigator.clipboard.writeText(code);
      copied = true;
    } catch (_) {
      try {
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        copied = document.execCommand("copy");
        ta.remove();
      } catch (_) { copied = false; }
    }
    copyCodeBtn.textContent = copied ? "✓ Copied" : "⚠ Copy failed";
    setTimeout(() => { copyCodeBtn.textContent = "⧉ Copy"; }, 1600);
  });
}

/* ==================================================================
   Boot
   ================================================================== */
async function boot() {
  initTheme();

  homeView.classList.remove("hidden");
  algoWorkspace.classList.add("hidden");
  speedLabel.textContent = `${speedSlider.value} ms`;
  setStepCounter(0);

  try {
    const [meta, presets] = await Promise.all([api("/algorithms"), api("/presets")]);
    algorithmsMeta = meta;
    presetsByAlgo = presets;
    renderHomeView(meta);
  } catch (e) {
    algoGrid.innerHTML = `<p class="muted-note">Could not load algorithms from the server: ${escapeHtml(e.message)}</p>`;
    showToast("Could not load the algorithm list.", "error");
  }
}

boot();
