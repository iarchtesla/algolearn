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
const CATEGORY_ORDER = ["Sorting", "Searching", "Graph Traversal", "Maximum Subarray"];
const CATEGORY_CLASS = {
  Sorting: "cat-sorting",
  Searching: "cat-searching",
  "Graph Traversal": "cat-graph",
  "Maximum Subarray": "cat-maxsub",
};
const CATEGORY_SHORT = {
  Sorting: "Sorting",
  Searching: "Searching",
  "Graph Traversal": "Graph",
  "Maximum Subarray": "Max Subarray",
};
const ALGO_ICONS = {
  insertion_sort: "🃏",
  bubble_sort: "🫧",
  merge_sort: "🧩",
  binary_search: "🔍",
  bfs: "🌊",
  dfs: "🌀",
  max_subarray_dc: "📊",
  max_profit_stock: "💹",
};

/* A compact preview graphic for each home card. */
function cardMiniViz(item) {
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
  if ((algoKey === "bfs" || algoKey === "dfs") && extra.start === undefined) {
    extra.start = 0;
  }

  let inputValues;
  if (algoKey === "bfs" || algoKey === "dfs") {
    try {
      inputValues = JSON.parse(raw);
    } catch (_) {
      throw new Error('Graph input must be valid JSON, e.g. {"0": [1, 2], "1": [0]}');
    }
    if (typeof inputValues !== "object" || Array.isArray(inputValues)) {
      throw new Error("Graph input must be a JSON object mapping nodes to neighbour lists.");
    }
  } else {
    inputValues = raw
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n));
    if (inputValues.length === 0) throw new Error("Please enter at least one numeric value.");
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
  const skip = new Set(["graph", "order", "queue", "stack", "call_stack", "visited"]);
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
function revealFinal(step) {
  let result = currentRunResult;
  if (result === undefined || result === null) {
    // Fall back to values carried by the final step itself.
    const vars = (step && step.variables) || {};
    result = vars.result !== undefined ? vars.result : vars;
  }
  resultOutput.textContent =
    typeof result === "string" ? result : JSON.stringify(result, null, 2);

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

  visualization.innerHTML = `<div class="bs-visual">${cells}</div>`;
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
