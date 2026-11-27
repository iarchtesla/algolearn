# Fun & Visual Algorithms Learning Studio

A **Flask + HTML/CSS/JavaScript** web application that turns the algorithms from
**“Lecture 7 – Algorithms Midrevision”** (Dr. Ayman Youssef Mahgoub) into a fun,
intuitive, highly visual, step-by-step interactive learning tool.

The project satisfies the course rules:

1. **GUI + User Inputs** – a web interface where learners enter custom inputs and
   interact with each algorithm.
2. **Lecture algorithms in Python** – every algorithm is implemented in pure
   Python strictly following the logic, pseudocode, and code shown in the
   lecture slides.
3. **Original, modular code** – the codebase is split by algorithm/feature so a
   6-member team can each explain and defend their part cleanly.

---

## 1. Lecture File Inspection Summary

The attached file `Lecture 7 algorithms Midrevision.pptx` contains **91 slides**.
Everything present in the slide body is covered:

| # | Lecture topic | Slide(s) | Module |
|---|---|---|---|
| 1 | Insertion Sort (description, `key`/shift/insert pseudocode, analysis) | 22–29 | `algorithms/sorting.py` |
| 2 | Divide & Conquer paradigm | 31 | `algorithms/sorting.py` (Merge Sort) |
| 3 | Merge Sort + `MERGE` with infinity sentinels | 32–38 | `algorithms/sorting.py` |
| 4 | Bubble Sort (adjacent compare/swap, `swapped` early-exit) | 40–42 | `algorithms/sorting.py` |
| 5 | Asymptotic notation: Θ / O / Ω, growth rates | 44–48 | Complexity panels in UI |
| 6 | Maximum Subarray (left / right / crossing subarrays) | 48–53 | `algorithms/maximum_subarray.py` |
| 7 | Stock Price Profit example (Volatile Chemical Corporation) | 48–50 | `algorithms/maximum_subarray.py` |
| 8 | Binary Search (interval halving, beg/mid/end pointers) | 54–57 | `algorithms/searching.py` |
| 9 | Breadth-First Search (BFS, FIFO queue, level-by-level) | 61–64 | `algorithms/graph.py` |
| 10 | Depth-First Search (DFS, deep exploration, backtracking) | 66–69 | `algorithms/graph.py` |

### Examples extracted from the slides

| Example | Where it appears | Use in the app |
|---|---|---|
| Sorting `(31, 41, 59, 26, 41, 58)` → `(26, 31, 41, 41, 58, 59)` | Slide 7 | One-click preset |
| Sorting a hand of playing cards | Slide 22 | Explains Insertion Sort |
| Merge Sort divide / conquer / combine with sentinels | Slides 31–38 | Step trace + recursion-depth indent |
| Bubble Sort `swapped` early exit | Slides 40–42 | Pass-by-pass trace + early exit |
| Θ / O / Ω notation | Slides 44–48 | Complexity panel (Ω best · Θ avg · O worst) |
| Volatile Chemical Corporation stock prices | Slide 50 | Stock-profit preset |
| Maximum subarray left / right / crossing | Slides 51–53 | Max-subarray trace |
| Binary Search interval halving | Slides 54–57 | Binary-search trace |
| BFS level-by-level queue exploration | Slides 61–64 | Queue visualization |
| DFS deep exploration / backtracking | Slides 66–69 | Stack + backtrack visualization |

> Some code-heavy slides (e.g. 33–34, 40–41, 56–57) store pseudocode as images.
> The implementations follow the algorithm descriptions, pseudocode conventions,
> and complexity analysis present in the selectable slide text and the standard
> lecture pseudocode for those algorithms.

### Outline-only topics (labeled in the UI & README)

These appear in the lecture outlines but have **no full pseudocode/code walkthrough** in the slide body, so they are intentionally **not implemented** and are clearly marked “Outline / Bonus” in the sidebar:

- **Dijkstra's Algorithm** – outline only (slide 3).
- **N-Queens problem** – outline only (slide 4).
- **Greedy algorithms / Coin change** – outline only (slide 4).
- **Roof Holes / Boards binary-search + greedy check problem** – requested in
  the brief but not found as a complete problem statement/code in the slide text.

The implementations are original Python translations of the lecture pseudocode,
not copied solutions.

---

## 2. Fun & Visual Learning Features

### Interactive inputs & presets
- Type custom arrays (e.g. `31, 41, 59, 26, 41, 58`) or JSON adjacency lists.
- One-click **lecture presets** pulled from the slides.
- **🎲 Random** input generator (random / nearly-sorted / reverse-sorted arrays
  and random graphs) for exploration.
- Friendly validation feedback (toasts) for empty or invalid input.

### Step-by-step visual playback
- **Run / Next Step / Previous Step / Reset**.
- **Auto Play / Pause** with a speed slider (100 ms – 2000 ms).
- **Plain-English “story”** for every step (e.g. *“A[0] = 5 > A[1] = 1, so swap them”*).
- **Pointer chips** above the visual showing live values of `key`, `i`, `j`,
  `beg`, `mid`, `end`, `low`, `high`, `pass`, `swapped`, etc.
- **Bar animations**: green = sorted portion, orange = comparing, red =
  swapping/shifting, blue outline = key element.
- **BFS**: FIFO Queue panel (Front → Rear) + visited-order trail + graph nodes.
- **DFS**: Stack panel (Top) + call-stack simulation + backtrack indicator.
- **Live variables panel** showing the current pointer/sum values.

### Complexity & learning notes panel
For every algorithm: **Ω (best)**, **Θ (average)**, **O (worst)**, space, plus
lecture-specific notes (e.g. insertion-sort `t_j` values, Merge Sort recurrence
`T(n) = 2T(n/2) + Θ(n)`, BFS queue memory, DFS backtracking).

---

## 3. Implemented Algorithms

### Sorting – `algorithms/sorting.py`

| Algorithm | Lecture logic | Complexity |
|---|---|---|
| **Insertion Sort** | `key = A[j]`; shift larger elements right (`A[i+1] = A[i]`); insert `key`. | Best Ω(n) · Avg/Worst Θ(n²) · Space Θ(1) |
| **Bubble Sort** | Adjacent compare & swap; `swapped` flag exits early when sorted. | Best Ω(n) · Avg/Worst Θ(n²) · Space Θ(1) |
| **Merge Sort** | Divide at `q = ⌊(p+r)/2⌋`, recurse, `MERGE` with `∞` sentinels. | Best/Avg/Worst Θ(n log n) · Space Θ(n) |

### Searching – `algorithms/searching.py`

| Algorithm | Lecture logic | Complexity |
|---|---|---|
| **Binary Search** | `beg`/`mid`/`end` pointers; halve interval each step. | Best Ω(1) · Avg/Worst Θ(log n) · Space Θ(1) |

### Graph Traversal – `algorithms/graph.py`

| Algorithm | Lecture logic | Complexity |
|---|---|---|
| **BFS** | FIFO queue; level-by-level exploration; `visited` tracking. | Time Θ(V+E) · Space Θ(V) |
| **DFS** | Deep exploration with stack; backtracking when stuck. | Time Θ(V+E) · Space Θ(V) |

### Maximum Subarray – `algorithms/maximum_subarray.py`

| Algorithm | Lecture logic | Complexity |
|---|---|---|
| **Divide & Conquer Max Subarray** | Best of left half, right half, crossing subarray (scan from `mid`). | Best/Avg/Worst Θ(n log n) · Space Θ(log n) |
| **Stock Price Profit** | Daily price changes → max subarray → optimal buy/sell window. | Θ(n log n) via max-subarray |

Every algorithm function returns:

```python
{
    "steps": [ ... ],   # rich trace: array, story, pointers, active/comparing/swapping indices
    "result": ...,      # final answer
    "complexity": {...} # Ω / Θ / O / space / notes
}
```

---

## 4. Project Structure

```text
algo_web_workbench/
├── app.py                      # Flask server + JSON API
├── requirements.txt            # Flask dependency
├── README.md                   # This file
├── algorithms/                 # Pure Python lecture-aligned implementations
│   ├── __init__.py
│   ├── sorting.py              # Insertion, Bubble (swapped), Merge (sentinels)
│   ├── searching.py            # Binary Search
│   ├── graph.py                # BFS (queue), DFS (stack + backtrack)
│   └── maximum_subarray.py     # D&C max subarray + stock profit
├── data/
│   ├── __init__.py
│   └── presets.py              # Lecture examples / presets
├── templates/
│   └── index.html              # Single-page visual web UI
├── static/
│   ├── css/
│   │   └── style.css           # Responsive, card-based, animated styling
│   └── js/
│       └── app.js              # Story chips, pointer labels, bar/graph visualizers
└── .gitignore
```

---

## 5. Setup and Run

### Requirements
- Python 3.10+ (tested with Python 3.13)
- `pip`

### Installation
```bash
cd algo_web_workbench
pip install -r requirements.txt
```
(If your system blocks global installs, use a virtual environment:
`python3 -m venv venv && source venv/bin/activate && pip install -r requirements.txt`)

### Start the server
```bash
python3 app.py
```
Then open **http://localhost:5000** in a browser.

---

## 6. Using the Web Interface

1. **Choose an algorithm** from the left sidebar.
2. A **lecture preset** loads automatically. Pick another preset, type a custom
   input, or click **🎲 Random**.
3. Press **▶ Run**.
4. Play back with **Next / Previous / Reset**, or **Auto Play** with speed control.
5. Watch the story, pointer chips, animated bars, queue/stack panels, and
   visited-order trail. Read the complexity panel and final result.

### Input formats

| Algorithm type | Format | Example |
|---|---|---|
| Sorting / Max Subarray / Stock | Comma-separated integers | `31, 41, 59, 26, 41, 58` |
| Binary Search | Sorted integers + target field | `1, 3, 5, 7, 9, 11` target `9` |
| BFS / DFS | JSON adjacency + start node | `{"0": [1, 2], "1": [0, 3]}` start `0` |

---

## 7. API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/` | Serve the web UI |
| `GET` | `/algorithms` | Algorithm metadata (name, category, input type, example, complexity) |
| `GET` | `/presets` | Lecture presets as JSON |
| `POST` | `/run` | Start a run; returns `run_id`, first step, result, complexity |
| `GET` | `/next/<run_id>` | Advance one step |
| `GET` | `/prev/<run_id>` | Go back one step |
| `GET` | `/reset/<run_id>` | Reset to step 0 |
| `GET` | `/info/<run_id>` | Result, complexity, current step |

Example `POST /run` (Insertion Sort):
```json
{ "algorithm": "insertion_sort", "input": [31, 41, 59, 26, 41, 58] }
```

Example (Binary Search):
```json
{ "algorithm": "binary_search", "input": [1, 3, 5, 7, 9, 11], "target": 9 }
```

Example (BFS):
```json
{ "algorithm": "bfs", "input": {"0": [1, 2], "1": [0, 3]}, "start": 0 }
```

---

## 8. Team / Module Guide (6 members)

The architecture is split by algorithm so each member owns a self-contained part:

| Member | Module / responsibility | Key files |
|---|---|---|
| 1 | **Sorting** – Insertion, Bubble, Merge | `algorithms/sorting.py` |
| 2 | **Searching** – Binary Search | `algorithms/searching.py` |
| 3 | **Graph traversal** – BFS, DFS | `algorithms/graph.py` |
| 4 | **Maximum Subarray & stock profit** | `algorithms/maximum_subarray.py` |
| 5 | **Backend API & integration** | `app.py`, `requirements.txt` |
| 6 | **Frontend visual UI/UX** | `templates/index.html`, `static/css/style.css`, `static/js/app.js` |

Shared contract: every algorithm returns `{"steps", "result", "complexity"}`.
`app.py` maps algorithm keys to functions and exposes the step API.
`data/presets.py` holds lecture examples and can be extended without touching
algorithm code. The frontend consumes only the JSON step-snapshot shape.

---

## 9. Complexity Notations Displayed

The UI shows the notations taught in the lecture:

- **Θ (Theta)** – tight / average-case bound.
- **O (Big-O)** – upper bound (worst case).
- **Ω (Omega)** – lower bound (best case).
- Growth rates shown: `O(1)`, `O(log n)`, `O(n)`, `O(n log n)`, `O(n²)`.
- Best / average / worst-case notes per algorithm, plus space complexity.

---

## 10. Troubleshooting

| Problem | Fix |
|---|---|
| `ModuleNotFoundError: No module named 'flask'` | `pip install -r requirements.txt` |
| `python: command not found` | Use `python3 app.py` |
| Port 5000 in use | Stop the other process or change the port in `app.py` |
| Graph input error | Use valid JSON with quoted keys: `{"0": [1, 2], "1": [0]}` |
| Binary Search “target missing” | Enter a numeric target in the Target field |
| F-string syntax error on old Python | Requires Python 3.10+ (tested on 3.13) |
