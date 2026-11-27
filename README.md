# Fun & Visual Algorithms Learning Studio

A **Flask + HTML/CSS/JavaScript** web app that turns classic algorithms into a
fun, visual, step-by-step learning experience. Open the app, pick an algorithm
from the home screen, and watch every comparison, swap, queue operation and
recursive call play out one step at a time.

The project satisfies the course rules:

1. **GUI + user inputs** – a browser interface where learners can type custom
   inputs, load presets, or generate random data.
2. **Algorithms in Python** – every algorithm is implemented in pure Python and
   mirrors the standard pseudocode and complexity analysis taught in the course.
3. **Original, modular code** – the codebase is split by algorithm/feature so a
   6-member team can each own, explain and defend one part.

---

## 1. What the app does

### Home / landing view
- A welcome screen with the prompt **"What algorithm do you want to learn today?"**
- Every implemented algorithm appears as a clickable card, grouped by category
  (Sorting, Searching, Graph Traversal, Maximum Subarray).
- Each card shows the algorithm name, a one-line description, its complexity and
  the example input it will load.
- Choosing a card opens the workspace; **⟵ Back to Home** returns to the cards.

### Workspace
- **Default example loaded automatically** – the first preset is filled in and
  executed as soon as the workspace opens, so **Run / Next / Auto Play** work
  immediately with no typing required.
- **Custom input** – comma-separated numbers for arrays, JSON adjacency lists for
  graphs, plus a target value (Binary Search) or start node (BFS/DFS).
- **Preset examples** – a dropdown of curated examples per algorithm.
- **🎲 Random** – generates valid random input for the current algorithm and runs it.
- **Step-by-step playback** – Previous / Next, step counter, Auto Play, Pause and
  a speed slider (100–2000 ms), plus Reset to return to step 1.
- **Result hidden until the end** – intermediate steps never reveal the answer.
  On the **final step only**, the app shows the final result **and** the complete
  Python solution code for that algorithm.
- **Visual teaching aids** – highlighted array bars, pointer chips (`i`, `j`,
  `key`, `beg`, `mid`, `end`, `low`, `high`, `current`, …), FIFO queue and stack
  panels, visited-order trail, recursion/backtracking state and a plain-English
  explanation for every step.

### Outline-only topics
Some course-outline topics are **not** implemented as interactive modules and are
listed on the home screen for completeness:

- Dijkstra's Algorithm
- N-Queens problem
- Greedy algorithms / Coin Change
- Roof Holes / Boards (binary search + greedy feasibility check)

They are intentionally marked as outline / bonus material rather than faked with
incomplete implementations.

---

## 2. Implemented algorithms

| Algorithm | Category | Module | Time | Space |
|---|---|---|---|---|
| Insertion Sort | Sorting | `algorithms/sorting.py` | Ω(n) · Θ(n²) · O(n²) | O(1) |
| Bubble Sort (early exit) | Sorting | `algorithms/sorting.py` | Ω(n) · Θ(n²) · O(n²) | O(1) |
| Merge Sort | Sorting | `algorithms/sorting.py` | Θ(n log n) | Θ(n) |
| Binary Search | Searching | `algorithms/searching.py` | Θ(log n) | O(1) |
| Breadth-First Search | Graph Traversal | `algorithms/graph.py` | Θ(V + E) | Θ(V) |
| Depth-First Search | Graph Traversal | `algorithms/graph.py` | Θ(V + E) | Θ(V) |
| Maximum Subarray (divide & conquer) | Maximum Subarray | `algorithms/maximum_subarray.py` | Θ(n log n) | Θ(log n) |
| Stock Profit (max subarray variant) | Maximum Subarray | `algorithms/maximum_subarray.py` | Θ(n) | O(1) |

Every algorithm returns a list of **trace snapshots**. A snapshot may contain:

| Key | Meaning |
|---|---|
| `story` | Plain-English explanation of the step |
| `pointers` | Named indices/values (`i`, `j`, `key`, `beg`, `mid`, …) |
| `active` / `comparing` / `swapping` | Indices to highlight |
| `sorted_to` | Boundary of the sorted prefix |
| `key_index` | Index of the insertion-sort key |
| `queue` / `stack` | FIFO queue / LIFO stack contents |
| `order` / `visited` | Traversal order |
| `call_stack` | Recursive calls in progress |
| `backtrack` | True when DFS pops back up |
| `variables` | Live variable values shown in the state panel |

---

## 3. Project structure

```
algo_web_workbench/
├── app.py                     # Flask app, routes, algorithm registry, solution code
├── algorithms/
│   ├── __init__.py            # exports the algorithm functions
│   ├── sorting.py             # insertion, bubble, merge sort
│   ├── searching.py           # binary search
│   ├── graph.py               # BFS and DFS
│   └── maximum_subarray.py    # divide & conquer + stock profit
├── data/
│   ├── __init__.py
│   └── presets.py             # curated example inputs per algorithm
├── static/
│   ├── css/style.css          # home cards, workspace, visualisers, code panel
│   └── js/app.js              # home view, playback, rendering, API calls
├── templates/
│   └── index.html             # single-page home + workspace shell
└── README.md
```

### Suggested 6-member split

| Member | Area |
|---|---|
| 1 | `algorithms/sorting.py` + sorting visualiser |
| 2 | `algorithms/searching.py` + binary-search visualiser |
| 3 | `algorithms/graph.py` + graph / queue / stack visualiser |
| 4 | `algorithms/maximum_subarray.py` + array highlighting |
| 5 | `app.py`, `data/presets.py`, API + solution code registry |
| 6 | `templates/index.html`, `static/css`, `static/js` UX & home view |

---

## 4. Running the app

Requirements: Python 3.9+ and Flask.

```bash
cd algo_web_workbench
pip install flask          # or: pip install --break-system-packages flask
python3 app.py
```

Then open <http://localhost:5000>.

### Quick sanity checks

```bash
python3 -m py_compile app.py algorithms/*.py data/*.py
node --check static/js/app.js
```

---

## 5. API reference

| Method | Route | Description |
|---|---|---|
| `GET` | `/` | Home + workspace page |
| `GET` | `/algorithms` | Metadata for all algorithms (name, category, description, complexity, example, `solution_code`) |
| `GET` | `/presets` | Preset examples per algorithm |
| `POST` | `/run` | Start a run; returns `run_id`, `steps_total`, first `step`, and the final `result` |
| `GET` | `/next/<run_id>` | Advance one step; returns `step`, `step_idx`, `finished` |
| `GET` | `/prev/<run_id>` | Go back one step |
| `GET` | `/reset/<run_id>` | Return to the first step |
| `GET` | `/info/<run_id>` | Run metadata (algorithm, total steps, result, complexity) |

### `POST /run` payload examples

```json
{ "algorithm": "insertion_sort", "input": [31, 41, 59, 26, 41, 58] }
```

```json
{ "algorithm": "binary_search", "input": [1, 3, 5, 7, 9], "target": 7 }
```

```json
{ "algorithm": "bfs", "input": { "0": [1, 2], "1": [0, 3], "2": [0], "3": [1] }, "start": 0 }
```

```json
{ "algorithm": "max_subarray_dc", "input": [13, -3, -25, 20, -3, -16, -23, 18, 20, -7, 12] }
```

Invalid input returns HTTP `400` with a short explanation, which the UI shows as
a toast.

---

## 6. Design notes

- **Runs are stored server-side** in an in-memory `RUN_STORE` keyed by `run_id`,
  so the client only needs to request `next` / `prev` / `reset`.
- **The result is never sent inside intermediate steps.** The UI keeps the result
  panel and solution-code panel hidden until the last step is rendered.
- **Solution code lives in `ALGORITHM_META`** in `app.py` and is served once via
  `GET /algorithms`, so the code shown on the final step always matches the
  algorithm that was actually executed.
- **All trace generation is deterministic** for a given input, which makes the
  Previous / Next navigation reliable.
