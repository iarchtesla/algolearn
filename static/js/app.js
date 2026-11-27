/* ==================================================================
   Fun & Visual Algorithms Learning Studio — Frontend (vanilla JS)
   ================================================================== */

/* ---- Global state ---- */
let currentRunId = null;
let currentAlgoKey = null;
let autoId = null;
let autoPaused = false;
const RUN_STORE = {}; // local mirror of the last few steps (optional)

/* ---- Pointer chip colours (named pointers from Python traces) ---- */
const PTR_COLORS = {
  key: 'var(--ptr-key)', i: 'var(--ptr-i)', j: 'var(--ptr-j)',
  beg: 'var(--ptr-beg)', mid: 'var(--ptr-mid)', end: 'var(--ptr-end)',
  low: 'var(--ptr-low)', high: 'var(--ptr-high)',
  p: 'var(--ptr-p)', q: 'var(--ptr-q)', r: 'var(--ptr-r)',
  current: 'var(--ptr-current)', neighbour: 'var(--ptr-neighbour)',
  pass: 'var(--muted)', swapped: 'var(--danger)', depth: 'var(--muted)',
  start: 'var(--accent)', target: 'var(--accent)',
  left_sum: 'var(--ptr-low)', right_sum: 'var(--ptr-high)',
  cross_sum: 'var(--warning)', winner: 'var(--accent)',
};

/* ---- Fallback presets (overridden by /presets from the backend) ---- */
const PRESET_DATA = {
  insertion_sort: [
    { name: "Lecture example (slide 7)", input: "31, 41, 59, 26, 41, 58", extra: "{}" },
    { name: "Small hand-sorted cards", input: "5, 2, 4, 1, 3", extra: "{}" },
    { name: "Already sorted (best case)", input: "1, 2, 3, 4, 5", extra: "{}" },
    { name: "Reverse sorted (worst case)", input: "5, 4, 3, 2, 1", extra: "{}" },
  ],
  bubble_sort: [
    { name: "Swapped early-exit example", input: "5, 1, 4, 2, 8", extra: "{}" },
    { name: "Nearly sorted", input: "2, 1, 3, 4, 5", extra: "{}" },
    { name: "Reverse sorted", input: "5, 4, 3, 2, 1", extra: "{}" },
  ],
  merge_sort: [
    { name: "Lecture style example", input: "38, 27, 43, 3, 9, 82, 10", extra: "{}" },
    { name: "Small unsorted", input: "12, 11, 13, 5, 6, 7", extra: "{}" },
  ],
  binary_search: [
    { name: "Lecture style sorted list", input: "1, 3, 5, 7, 9, 11, 13, 15", extra: "{ \"target\": 9 }" },
    { name: "Target at the end", input: "2, 4, 6, 8, 10, 12", extra: "{ \"target\": 12 }" },
    { name: "Target missing", input: "2, 4, 6, 8, 10, 12", extra: "{ \"target\": 5 }" },
  ],
  bfs: [
    { name: "Simple undirected graph", input: "{\"0\": [1, 2], \"1\": [0, 3, 4], \"2\": [0, 4], \"3\": [1, 5], \"4\": [1, 2, 5], \"5\": [3, 4]}", extra: "{}" },
    { name: "Binary tree as graph", input: "{\"1\": [2, 3], \"2\": [1, 4, 5], \"3\": [1, 6, 7], \"4\": [2], \"5\": [2], \"6\": [3], \"7\": [3]}", extra: "{}" },
  ],
  dfs: [
    { name: "Simple undirected graph", input: "{\"0\": [1, 2], \"1\": [0, 3, 4], \"2\": [0, 4], \"3\": [1, 5], \"4\": [1, 2, 5], \"5\": [3, 4]}", extra: "{}" },
    { name: "Binary tree as graph", input: "{\"1\": [2, 3], \"2\": [1, 4, 5], \"3\": [1, 6, 7], \"4\": [2], \"5\": [2], \"6\": [3], \"7\": [3]}", extra: "{}" },
  ],
  max_subarray_dc: [
    { name: "Lecture style array", input: "13, -3, -25, 20, -3, -16, -23, 18, 20, -7, 12", extra: "{}" },
    { name: "All negatives", input: "-2, -3, -1, -5", extra: "{}" },
    { name: "Simple positive array", input: "1, 2, 3, 4, 5", extra: "{}" },
  ],
  max_profit_stock: [
    { name: "Volatile Chemical Corporation (lecture slide 50)", input: "100, 113, 110, 85, 105, 102, 86, 63, 81, 101, 94, 106, 94, 78, 96", extra: "{}" },
    { name: "Small example", input: "7, 1, 5, 3, 6, 4", extra: "{}" },
    { name: "Falling prices", input: "5, 4, 3, 2, 1", extra: "{}" },
  ],
};

/* ---- DOM references ---- */
const sidebar = document.getElementById("sidebar");
const placeholder = document.getElementById("placeholder");
const algoUi = document.getElementById("algo-ui");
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
const toastContainer = document.getElementById("toast-container");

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
  setTimeout(() => { t.style.opacity = "0"; setTimeout(() => t.remove(), 300); }, 2500);
}

/* ---- API ---- */
async function api(url, options = {}) {
  const resp = await fetch(url, options);
  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`${resp.status} ${resp.statusText}: ${txt}`);
  }
  return resp.json();
}

/* ---- Build sidebar from /algorithms ---- */
async function init() {
  try {
    const meta = await api("/algorithms");
    buildSidebar(meta);
  } catch (e) {
    showToast("Could not load algorithm list from the server.", "error");
    console.error(e);
  }
}

function buildSidebar(meta) {
  const categories = {};
  for (const [key, m] of Object.entries(meta)) {
    if (!categories[m.category]) categories[m.category] = [];
    categories[m.category].push({ key, ...m });
  }

  const categoryOrder = ["Sorting", "Searching", "Graph Traversal", "Maximum Subarray"];
  let html = "";

  for (const cat of categoryOrder) {
    const items = categories[cat] || [];
    if (!items.length) continue;
    html += `<div class="category"><h3>${escapeHtml(cat)}</h3><ul>`;
    for (const item of items) {
      html += `
        <li data-algo="${escapeHtml(item.key)}" data-category="${escapeHtml(cat)}">
          <span>${escapeHtml(item.name)}</span>
          <span class="badge">${escapeHtml(item.input_type)}</span>
        </li>`;
    }
    html += `</ul></div>`;
  }

  // Outline / bonus section (topics mentioned only in outlines)
  html += `
    <div class="category"><h3>Lecture Outline (Bonus)</h3><ul>
      <li class="outline" title="Mentioned in lecture outline; no full pseudocode in slide body">Dijkstra's Algorithm</li>
      <li class="outline" title="Mentioned in lecture outline; no full pseudocode in slide body">N-Queens Problem</li>
      <li class="outline" title="Mentioned in lecture outline; no full pseudocode in slide body">Greedy / Coin Change</li>
      <li class="outline" title="Requested in brief; not found as a full problem in the slide text">Roof Holes / Boards binary-search + greedy</li>
    </ul></div>`;

  sidebar.innerHTML = html;

  // Click delegation
  sidebar.addEventListener("click", (e) => {
    const li = e.target.closest("li[data-algo]");
    if (!li) return;
    sidebar.querySelectorAll("li.active").forEach(el => el.classList.remove("active"));
    li.classList.add("active");
    selectAlgorithm(li.dataset.algo);
  });
}

/* ---- Select & run an algorithm ---- */
async function selectAlgorithm(algoKey) {
  currentAlgoKey = algoKey;
  document.documentElement.dataset.currentAlgo = algoKey;

  placeholder.classList.add("hidden");
  algoUi.classList.remove("hidden");

  populateAlgoUI(algoKey);
  await executeRun(algoKey);
}

/* Execute current algorithm with current form values */
async function executeRun(algoKey) {
  if (!algoKey) return;
  try {
    const payload = buildPayload(algoKey);
    const data = await api("/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    initRunFromServer(data);
  } catch (e) {
    showToast("Error starting algorithm: " + e.message, "error");
  }
}

/* Populate complexity + presets + extra fields */
function populateAlgoUI(algoKey) {
  const presets = PRESET_DATA[algoKey] || [];
  presetSelect.innerHTML = '<option value="">-- Select a preset --</option>';
  presets.forEach(p => {
    const opt = document.createElement("option");
    opt.value = JSON.stringify({ input: p.input, extra: p.extra });
    opt.textContent = p.name;
    presetSelect.appendChild(opt);
  });

  extraFieldsContainer.innerHTML = "";
  const defs = EXTRA_FIELD_DEFS[algoKey] || [];
  defs.forEach(def => {
    const div = document.createElement("div");
    div.className = "extra-field";
    div.innerHTML = `
      <label for="${def.id}" style="display:block;font-size:0.8rem;margin-bottom:0.2rem;color:var(--muted);">${def.label}</label>
      <input id="${def.id}" type="${def.type}" placeholder="${def.placeholder}" style="width:110px;padding:0.5rem;border:1px solid var(--border);border-radius:8px;font-family:ui-monospace,monospace;background:#fff;">
    `;
    extraFieldsContainer.appendChild(div);
  });

  stepViewer.classList.add("hidden");
  resultPanel.classList.add("hidden");

  if (presets.length > 0) {
    presetSelect.selectedIndex = 1;
    applyPreset(presets[0]);
  } else {
    presetSelect.selectedIndex = 0;
    customTextarea.value = "";
  }
}

function applyPreset(preset) {
  if (!preset) { customTextarea.value = ""; return; }
  customTextarea.value = preset.input || "";
  const extra = JSON.parse(preset.extra || "{}");
  const defs = EXTRA_FIELD_DEFS[currentAlgoKey] || [];
  defs.forEach(def => {
    const el = document.getElementById(def.id);
    if (!el) return;
    const key = def.id === "extra-target" ? "target" : def.id === "extra-start" ? "start" : def.id;
    if (extra[key] !== undefined) el.value = extra[key];
  });
}

/* Build JSON payload for /run */
function buildPayload(algoKey) {
  const rawInput = (customTextarea.value || "").trim();
  if (!rawInput) throw new Error("Please provide input or choose a preset.");

  const extra = {};
  const domExtra = extraFieldsContainer.querySelectorAll("input");
  domExtra.forEach(inp => {
    const key = inp.id === "extra-target" ? "target" : inp.id === "extra-start" ? "start" : inp.id;
    if (inp.type === "number") extra[key] = Number(inp.value);
    else extra[key] = inp.value;
  });

  if (algoKey === "binary_search" && (extra.target === undefined || Number.isNaN(extra.target))) {
    throw new Error("Please enter a target value for Binary Search.");
  }
  if ((algoKey === "bfs" || algoKey === "dfs") && (extra.start === undefined || Number.isNaN(extra.start))) {
    extra.start = 0;
  }

  let inputValues;
  if (algoKey === "bfs" || algoKey === "dfs") {
    try { inputValues = JSON.parse(rawInput); } catch (_) {
      throw new Error("Graph input must be valid JSON, e.g. {\"0\": [1, 2], \"1\": [0]}");
    }
  } else {
    inputValues = rawInput.split(",").map(s => Number(s.trim())).filter(n => !isNaN(n));
    if (inputValues.length === 0) throw new Error("Please enter at least one numeric value.");
  }

  return { algorithm: algoKey, input: inputValues, ...extra };
}

/* ---- Initialize run from /run response ---- */
function initRunFromServer(data) {
  currentRunId = data.run_id;
  totalStepsEl.textContent = (data.steps_total || 0) + 1;
  currentStepEl.textContent = 1;
  prevBtn.disabled = true;
  nextBtn.disabled = data.steps_total <= 0;
  autoBtn.disabled = false;
  pauseBtn.disabled = true;
  resetBtn.disabled = false;

  RUN_STORE[currentRunId] = { steps: [], current_idx: 0 };

  if (data.steps && data.steps.length > 0) {
    RUN_STORE[currentRunId].steps = [data.steps];
    renderStep(data.steps[0]);
  } else if (data.step) {
    RUN_STORE[currentRunId].steps = [data.step];
    renderStep(data.step);
  }

  resultOutput.textContent = JSON.stringify(data.result, null, 2);
  resultPanel.classList.remove("hidden");
  stepViewer.classList.remove("hidden");

  prevBtn.disabled = true;
  nextBtn.disabled = false;
  autoBtn.disabled = false;
}

/* ---- Navigation ---- */
async function stepForward() {
  if (!currentRunId) return;
  const data = await api(`/next/${currentRunId}`);
  RUN_STORE[currentRunId].current_idx = data.step_idx;
  if (data.step) RUN_STORE[currentRunId].steps.push(data.step);
  renderStep(data.step);
  prevBtn.disabled = data.step_idx === 0;
  nextBtn.disabled = data.finished;
  autoBtn.disabled = data.finished;
  pauseBtn.disabled = data.finished;
  currentStepEl.textContent = data.step_idx + 1;
  return data;
}

async function stepBack() {
  if (!currentRunId) return;
  const data = await api(`/prev/${currentRunId}`);
  RUN_STORE[currentRunId].current_idx = data.step_idx;
  if (data.step) RUN_STORE[currentRunId].steps.push(data.step);
  renderStep(data.step);
  prevBtn.disabled = data.step_idx === 0;
  nextBtn.disabled = false;
  autoBtn.disabled = false;
  pauseBtn.disabled = false;
  currentStepEl.textContent = data.step_idx + 1;
}

async function stepReset() {
  if (!currentRunId) return;
  const data = await api(`/reset/${currentRunId}`);
  RUN_STORE[currentRunId].current_idx = data.step_idx;
  RUN_STORE[currentRunId].steps = [data.step];
  renderStep(data.step);
  prevBtn.disabled = true;
  nextBtn.disabled = false;
  autoBtn.disabled = false;
  pauseBtn.disabled = true;
  currentStepEl.textContent = 1;
}

/* ---- Auto play ---- */
function stopAuto() {
  if (autoId) { clearInterval(autoId); autoId = null; }
  autoPaused = false;
  autoBtn.textContent = "⏯ Auto Play";
  autoBtn.disabled = false;
  pauseBtn.disabled = true;
}

function toggleAuto() {
  if (autoId) { stopAuto(); return; }
  autoBtn.textContent = "⏹ Stop";
  autoBtn.disabled = false;
  pauseBtn.disabled = false;
  autoPaused = false;
  autoId = setInterval(() => {
    if (autoPaused) return;
    stepForward().then(d => {
      if (d && d.finished) { stopAuto(); }
    });
  }, parseInt(speedSlider.value));
}

/* ---- Render a single step ---- */
function renderStep(step) {
  // Story / plain-English explanation
  const story = step.story || step.description || "No description.";
  storyText.textContent = story;
  storyChip.style.display = "block";
  stepDescription.textContent = step.description || story;

  // Variables
  const vars = step.variables || {};
  let varsHtml = "";
  for (const [k, v] of Object.entries(vars)) {
    if (["array","graph","order","queue","stack","call_stack","L","R"].includes(k)) continue;
    varsHtml += `${escapeHtml(k)}: ${String(v).substring(0, 40)}\n`;
  }
  variablesDisplay.textContent = varsHtml || "(no variables)";

  const algo = document.documentElement.dataset.currentAlgo || "";

  // Pointer chips
  pointerRow.innerHTML = "";
  const ptr = step.pointers || {};
  for (const [name, val] of Object.entries(ptr)) {
    if (name === "graph" || name === "order" || name === "queue" || name === "stack" || name === "call_stack" || name === "visited") continue;
    const color = PTR_COLORS[name] || "var(--accent)";
    const chip = document.createElement("div");
    chip.className = "ptr-chip";
    chip.style.background = color;
    chip.textContent = `${name} = ${escapeHtml(val)}`;
    pointerRow.appendChild(chip);
  }

  // Visualisation
  visualization.innerHTML = "";
  statePanels.innerHTML = "";
  orderTrail.style.display = "none";

  if (/^sort/.test(algo) || algo === "max_subarray_dc" || algo === "max_profit_stock") {
    renderArrayBars(step);
  } else if (algo === "binary_search") {
    renderBinarySearchBars(step);
  } else if (algo === "bfs" || algo === "dfs") {
    renderGraphStep(step);
  } else if (step.array) {
    visualization.textContent = `Array: ${step.array.join(", ")}`;
  }
}

/* ---- Array bars + pointer labels ---- */
function renderArrayBars(step) {
  const arr = step.array || [];
  if (arr.length === 0) { visualization.textContent = "(empty array)"; return; }

  const min = Math.min(...arr);
  const max = Math.max(...arr);
  const range = Math.max(max - min, 1);
  const height = 130;

  const sortedTo = step.sorted_to || -1;
  const comparing = new Set(step.comparing || []);
  const swapping = new Set(step.swapping || []);
  const active = new Set(step.active || []);
  const keyIdx = typeof step.key_index === "number" ? step.key_index : -1;

  let bars = "";
  arr.forEach((v, i) => {
    const perc = (v - min) / range;
    const h = Math.max(2, Math.round(perc * height));
    let cls = "bar";
    if (sortedTo > 0 && i < sortedTo) cls += " sorted";
    else if (swapping.has(i)) cls += " active";
    else if (comparing.has(i)) cls += " comparing";
    else if (active.has(i)) cls += " active";
    if (i === keyIdx) cls += " key-bar";
    bars += `<div class="${cls}" style="height:${h}px;"><span class="bar-label">${v}</span></div>`;
  });
  visualization.innerHTML = `<div class="array-visual">${bars}</div>`;
}

function renderBinarySearchBars(step) {
  const arr = step.array || [];
  if (arr.length === 0) { visualization.textContent = "(empty array)"; return; }
  const height = 100;
  let bars = "";
  const mid = step.pointers && step.pointers.mid !== undefined ? Number(step.pointers.mid) : -1;
  arr.forEach((v, i) => {
    const cls = i === mid ? "bar active" : "bar";
    bars += `<div class="${cls}" style="height:${height}px;"><span class="bar-label">${v}</span></div>`;
  });
  visualization.innerHTML = `<div class="array-visual">${bars}</div>`;
  if (mid >= 0 && mid < arr.length) {
    const label = document.createElement("div");
    label.style.position = "absolute";
    label.style.bottom = "-1.7rem";
    label.style.left = `${mid * 30 + 15}px`;
    label.style.transform = "translateX(-50%)";
    label.style.color = "var(--danger)";
    label.style.fontSize = "0.7rem";
    label.style.fontWeight = "700";
    label.textContent = `mid=${arr[mid]}`;
    visualization.appendChild(label);
  }
}

/* ---- Graph step (BFS/DFS) ---- */
function renderGraphStep(step) {
  const graph = step.graph || {};
  const order = step.order || [];
  const queue = step.queue || [];
  const stack = step.stack || [];
  const current = step.pointers && step.pointers.current !== undefined ? step.pointers.current : null;
  const backtrack = step.backtrack === true;

  const nodes = Object.keys(graph).map(Number).sort((a, b) => a - b);
  const n = nodes.length;
  const cx = 210, cy = 130, radius = 95;

  function pos(index) {
    const angle = (index / Math.max(n, 1)) * 2 * Math.PI - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  }

  let svg = `<svg width="420" height="270" style="display:block;margin:0 auto;font-family:ui-sans-serif,sans-serif;">`;
  // edges (draw each once)
  const drawn = new Set();
  for (const u of nodes) {
    const [ux, uy] = pos(nodes.indexOf(u));
    for (const v of graph[u]) {
      const vi = nodes.indexOf(Number(v));
      const pair = `${Math.min(u, Number(v))}-${Math.max(u, Number(v))}`;
      if (vi < 0 || drawn.has(pair)) continue;
      drawn.add(pair);
      const [vx, vy] = pos(vi);
      svg += `<line x1="${ux}" y1="${uy}" x2="${vx}" y2="${vy}" stroke="#cbd5e1" stroke-width="2" marker-end="url(#arrow)"/>`;
    }
  }
  svg += `<defs><marker id="arrow" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto"><polygon points="0 0, 10 3.5, 0 7" fill="#94a3b8"/></marker></defs>`;
  // nodes
  const visitedSet = new Set(order);
  const queueSet = new Set(queue);
  const stackSet = new Set(stack);
  for (let idx = 0; idx < n; idx++) {
    const u = nodes[idx];
    const [ux, uy] = pos(idx);
    const isCurrent = u === current;
    const isVisited = visitedSet.has(u);
    const inQueue = queueSet.has(u);
    const inStack = stackSet.has(u);
    let fill = "#94a3b8";
    if (isCurrent) fill = "#2563eb";
    else if (isVisited) fill = "#16a34a";
    else if (inQueue) fill = "#f59e0b";
    else if (inStack) fill = "#7c3aed";
    svg += `<circle cx="${ux}" cy="${uy}" r="20" fill="${fill}" stroke="#fff" stroke-width="2.5"/>`;
    svg += `<text x="${ux}" y="${uy+5}" text-anchor="middle" fill="#fff" font-weight="700" font-size="13">${u}</text>`;
  }
  svg += `</svg>`;
  visualization.innerHTML = svg;

  // Queue panel (BFS)
  // Stack panel (DFS)
  // Call stack + backtrack
  let panels = "";
  if (algoIs(algo => algo === "bfs")) {
    panels += `
      <div class="state-panel">
        <h5>🟦 FIFO Queue</h5>
        <div class="queue-boxes">${queue.map(v => `<div class="q-node${queue.indexOf(v)===0?' q-front':''}${queue.indexOf(v)===queue.length-1?' q-rear':''}">${v}</div>`).join("") || "<div style='font-size:0.7rem;color:var(--muted)'>empty</div>"}</div>
        <div class="state-label">Front ← Queue → Rear</div>
      </div>`;
  }
  if (algoIs(algo => algo === "dfs")) {
    panels += `
      <div class="state-panel">
        <h5>🟪 Stack</h5>
        <div class="stack-boxes">${stack.map(v => `<div class="s-node${stack.indexOf(v)===stack.length-1?' s-top':''}">${v}</div>`).reverse().join("") || "<div style='font-size:0.7rem;color:var(--muted)'>empty</div>"}</div>
        <div class="state-label">Top ↑ Stack ↓</div>
      </div>`;
  }
  if (backtrack) {
    panels += `<div class="state-panel" style="border-color:var(--danger);background:#fef2f2;">
      <h5 style="color:var(--danger)">⏎ Backtracking</h5>
      <div style="font-size:0.8rem;color:var(--danger)">No unvisited neighbours — pop back.</div>
    </div>`;
  }
  statePanels.innerHTML = panels;

  // Order trail
  if (order.length > 0) {
    orderTrail.style.display = "block";
    orderTrail.innerHTML = `<b>Visited order:</b> ${order.map(String).join(" → ")}`;
  }
}

function algoIs(fn) {
  const algo = document.documentElement.dataset.currentAlgo || "";
  return fn(algo);
}

/* ---- Event listeners ---- */
presetSelect.addEventListener("change", (e) => {
  stopAuto();
  const val = e.target.value;
  if (!val) { customTextarea.value = ""; return; }
  applyPreset(JSON.parse(val));
  stepViewer.classList.add("hidden");
  resultPanel.classList.add("hidden");
});

customTextarea.addEventListener("input", () => {
  stopAuto();
  stepViewer.classList.add("hidden");
  resultPanel.classList.add("hidden");
});

runBtn.addEventListener("click", () => {
  if (!currentAlgoKey) {
    showToast("Please select an algorithm from the sidebar first.", "error");
    return;
  }
  executeRun(currentAlgoKey);
});

randomBtn.addEventListener("click", () => {
  stopAuto();
  if (!currentAlgoKey) {
    showToast("Please select an algorithm from the sidebar first.", "error");
    return;
  }
  generateRandomInput(currentAlgoKey);
  stepViewer.classList.add("hidden");
  resultPanel.classList.add("hidden");
});

prevBtn.addEventListener("click", () => { stopAuto(); stepBack(); });
nextBtn.addEventListener("click", () => { stopAuto(); stepForward(); });
resetBtn.addEventListener("click", () => { stopAuto(); stepReset(); });

autoBtn.addEventListener("click", toggleAuto);
pauseBtn.addEventListener("click", () => { autoPaused = true; pauseBtn.disabled = true; });

speedSlider.addEventListener("input", (e) => {
  speedLabel.textContent = `${e.target.value} ms`;
  if (autoId) {
    clearInterval(autoId);
    autoId = setInterval(() => {
      if (autoPaused) return;
      stepForward();
    }, parseInt(e.target.value));
  }
});

/* ---- Random input generation ---- */
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

function generateRandomInput(algoKey) {
  if (!algoKey) return;
  if (algoKey === "binary_search") {
    const n = randomInt(6, 10);
    const arr = [];
    let cur = randomInt(1, 5);
    for (let i = 0; i < n; i++) { cur += randomInt(1, 5); arr.push(cur); }
    const target = Math.random() < 0.7 ? arr[randomInt(0, arr.length - 1)] : randomInt(1, 100);
    customTextarea.value = arr.join(", ");
    const ti = document.getElementById("extra-target");
    if (ti) ti.value = target;
  } else if (algoKey === "bfs" || algoKey === "dfs") {
    const n = 6;
    const graph = {};
    for (let i = 0; i < n; i++) graph[i] = [];
    for (let i = 1; i < n; i++) {
      const p = randomInt(0, i - 1);
      graph[i].push(p); graph[p].push(i);
    }
    for (let e = 0; e < 3; e++) {
      const a = randomInt(0, n - 1), b = randomInt(0, n - 1);
      if (a !== b && !graph[a].includes(b)) { graph[a].push(b); graph[b].push(a); }
    }
    Object.values(graph).forEach(l => l.sort((x, y) => x - y));
    customTextarea.value = JSON.stringify(graph);
    const si = document.getElementById("extra-start");
    if (si) si.value = 0;
  } else if (algoKey === "max_subarray_dc") {
    const n = randomInt(8, 12);
    customTextarea.value = Array.from({ length: n }, () => randomInt(-20, 20)).join(", ");
  } else if (algoKey === "max_profit_stock") {
    const n = randomInt(8, 12);
    const arr = [];
    let price = randomInt(50, 150);
    for (let i = 0; i < n; i++) { price += randomInt(-15, 15); arr.push(Math.max(1, price)); }
    customTextarea.value = arr.join(", ");
  } else {
    const n = randomInt(5, 10);
    customTextarea.value = Array.from({ length: n }, () => randomInt(1, 99)).join(", ");
  }
  presetSelect.selectedIndex = 0;
}

/* ---- Extra field definitions ---- */
const EXTRA_FIELD_DEFS = {
  binary_search: [
    { id: "extra-target", label: "Target value", type: "number", placeholder: "e.g. 9" },
  ],
  bfs: [
    { id: "extra-start", label: "Start node", type: "number", placeholder: "e.g. 0" },
  ],
  dfs: [
    { id: "extra-start", label: "Start node", type: "number", placeholder: "e.g. 0" },
  ],
};

/* ---- Boot ---- */
init();

// Initially hide algo UI, show placeholder
placeholder.classList.remove("hidden");
algoUi.classList.add("hidden");
