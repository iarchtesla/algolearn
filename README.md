# Fun & Visual Algorithms Learning Studio

An interactive, visual algorithm-learning web app. Pick an algorithm on the home
screen and step through every comparison, swap, queue operation, and recursive
call one step at a time — with plain-English explanations, pointer chips,
highlighted arrays/queues/stacks/subarrays, and graph visualisations. A default
example is loaded automatically, custom inputs and presets are supported, and
there's a **light / dark mode** toggle.

Final results and the **complete Python solution code** are hidden during
playback and revealed only on the **final step**.

**Algorithms:** insertion sort, bubble sort, merge sort, binary search, BFS, DFS,
Dijkstra, N-Queens, greedy coin change, roof holes (trapping rainwater), maximum
subarray and stock profit.

**Stack:** Python + Flask backend · plain HTML/CSS/JavaScript frontend (no build step).

## Run it

```bash
cd algo_web_workbench
pip install -r requirements.txt
python3 app.py
```

Then open <http://localhost:5000>.
