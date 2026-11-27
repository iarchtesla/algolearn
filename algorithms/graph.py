"""Graph traversal algorithms from the lecture.

BFS and DFS are covered in slides 61-69. The lecture presents:
* BFS: queue-based, level by level (slides 61-64).
* DFS: recursion-based, explores as deep as possible before backtracking (slides 66-69).

Every function returns:

    {
        "steps": [ ... ],
        "result": traversal order list,
        "complexity": {...},
    }

Each snapshot carries:
    graph          -- adjacency list {node: [neighbours...]}
    order          -- traversal order so far
    story          -- plain-English sentence describing *why* this step happened
    pointers       -- dict (current, start, queue, stack, visited...)
    active         -- list of nodes currently being acted on
    queue          -- current FIFO queue contents (BFS)
    stack          -- current LIFO stack contents (DFS)
    call_stack     -- current recursion-stack simulation (DFS backtrack)
    backtrack      -- True when we're backtracking (dotted visual)
    completed      -- True when traversal is finished
"""

from __future__ import annotations

from typing import Any
from collections import deque


def _snapshot(
    graph: dict[int, list[int]],
    order: list[int],
    description: str,
    *,
    action: str = "info",
    pointers: dict[str, Any] | None = None,
    active: list[int] | None = None,
    queue: list[int] | None = None,
    stack: list[int] | None = None,
    call_stack: list[int] | None = None,
    backtrack: bool = False,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Create a snapshot for BFS/DFS."""
    return {
        "graph": {k: list(v) for k, v in graph.items()},
        "order": list(order),
        "story": description,
        "action": action,
        "pointers": pointers or {},
        "active": active or [],
        "queue": queue or [],
        "stack": stack or [],
        "call_stack": call_stack or [],
        "backtrack": backtrack,
        "variables": variables or {},
    }


BFS_COMPLEXITY = {
    "time": "\u0398(V + E) -- visits every vertex and edge once",
    "space": "\u0398(V)      -- queue stores vertices",
    "notes": (
        "The lecture states BFS is particularly useful when the goal is to find "
        "the shortest path in an unweighted graph. However, BFS can use a lot "
        "of memory, especially in wide graphs, because it must keep track of "
        "all of the nodes at each level."
    ),
}

DFS_COMPLEXITY = {
    "time": "\u0398(V + E)",
    "space": "\u0398(V)      -- recursion stack / explicit stack",
    "notes": (
        "The lecture stresses that DFS explores as far as possible along each "
        "branch before backtracking. It is more memory-efficient than BFS "
        "because it only keeps track of the current path. DFS is useful for "
        "puzzle-solving or finding cycles in a graph."
    ),
}


# ---------------------------------------------------------------------------
# Breadth-First Search (BFS)
# ---------------------------------------------------------------------------

def bfs(graph: dict[int, list[int]], start: int) -> dict[str, Any]:
    """BFS traversal starting from ``start`` using a FIFO queue."""
    if start not in graph:
        return {"steps": [], "result": [], "complexity": BFS_COMPLEXITY}

    visited = set([start])
    queue = deque([start])
    order: list[int] = []
    steps: list[dict[str, Any]] = []

    steps.append(
        _snapshot(
            graph,
            order,
            f"BFS initialisation: start at vertex {start}. Queue = [{start}]. Visited = {{{start}}}.",
            action="init",
            pointers={"start": start, "current": None, "queue": list(queue), "visited": sorted(visited)},
            queue=list(queue),
            variables={"start": start, "queue": list(queue), "visited": list(visited)},
        )
    )

    while queue:
        u = queue.popleft()
        order.append(u)

        steps.append(
            _snapshot(
                graph,
                order,
                f"Dequeue vertex {u} from the queue and add it to the traversal order.",
                action="visit",
                pointers={"current": u, "queue": list(queue), "visited": sorted(visited), "order": list(order)},
                active=[u],
                queue=list(queue),
                variables={"current": u, "queue": list(queue), "visited": list(visited), "order": list(order)},
            )
        )

        for v in graph[u]:
            if v not in visited:
                visited.add(v)
                queue.append(v)
                steps.append(
                    _snapshot(
                        graph,
                        order,
                        f"Neighbour {v} of {u} is unvisited -> mark visited and enqueue. Queue = {list(queue)}.",
                        action="enqueue",
                        pointers={"current": u, "neighbour": v, "queue": list(queue), "visited": sorted(visited)},
                        active=[u, v],
                        queue=list(queue),
                        variables={"current": u, "neighbour": v, "queue": list(queue), "visited": list(visited), "order": list(order)},
                    )
                )

    steps.append(
        _snapshot(
            graph,
            order,
            f"BFS finished. Traversal order: {order}",
            action="done",
            pointers={"order": order, "visited": sorted(visited)},
            queue=[],
            variables={"order": order, "visited": list(visited)},
        )
    )
    return {"steps": steps, "result": order, "complexity": BFS_COMPLEXITY}


# ---------------------------------------------------------------------------
# Depth-First Search (DFS) - explicit stack simulating recursion + backtrack
# ---------------------------------------------------------------------------

def dfs(graph: dict[int, list[int]], start: int) -> dict[str, Any]:
    """DFS traversal using an explicit stack that simulates recursive DFS.

    We push neighbours so that the first neighbour is processed first (mirrors
    recursive DFS visiting neighbours in the given order). The ``call_stack``
    field shows the recursion-stack simulation so learners can see backtracking.
    """
    if start not in graph:
        return {"steps": [], "result": [], "complexity": DFS_COMPLEXITY}

    visited = set()
    stack = [start]
    order: list[int] = []
    steps: list[dict[str, Any]] = []

    steps.append(
        _snapshot(
            graph,
            order,
            f"DFS initialisation: start at vertex {start}. Stack = [{start}].",
            action="init",
            pointers={"start": start, "current": None, "stack": list(stack), "visited": []},
            stack=list(stack),
            variables={"start": start, "stack": list(stack), "visited": list(visited)},
        )
    )

    while stack:
        u = stack.pop()
        if u in visited:
            continue
        visited.add(u)
        order.append(u)

        steps.append(
            _snapshot(
                graph,
                order,
                f"Pop vertex {u} from the stack, mark it visited, and add to traversal order.",
                action="visit",
                pointers={"current": u, "stack": list(stack), "visited": sorted(visited), "order": list(order)},
                active=[u],
                stack=list(stack),
                variables={"current": u, "stack": list(stack), "visited": list(visited), "order": list(order)},
            )
        )

        # Push neighbours in reverse order so the first neighbour is processed first.
        pushed_any = False
        for v in reversed(graph[u]):
            if v not in visited:
                stack.append(v)
                pushed_any = True
                steps.append(
                    _snapshot(
                        graph,
                        order,
                        f"Neighbour {v} of {u} is unvisited -> push onto stack (go deeper). Stack = {list(stack)}.",
                        action="push",
                        pointers={"current": u, "neighbour": v, "stack": list(stack), "visited": sorted(visited)},
                        active=[u, v],
                        stack=list(stack),
                        variables={"current": u, "neighbour": v, "stack": list(stack), "visited": list(visited), "order": list(order)},
                    )
                )

        # Backtrack marker: when we've exhausted exploring from u's branch
        if not pushed_any:
            steps.append(
                _snapshot(
                    graph,
                    order,
                    f"No unvisited neighbours left from {u}; backtrack to the previous branch.",
                    action="backtrack",
                    pointers={"current": u, "stack": list(stack), "visited": sorted(visited)},
                    active=[u],
                    backtrack=True,
                    stack=list(stack),
                    variables={"current": u, "stack": list(stack), "visited": list(visited), "order": list(order)},
                )
            )

    steps.append(
        _snapshot(
            graph,
            order,
            f"DFS finished. Traversal order: {order}",
            action="done",
            pointers={"order": order, "visited": sorted(visited)},
            stack=[],
            variables={"order": order, "visited": list(visited)},
        )
    )
    return {"steps": steps, "result": order, "complexity": DFS_COMPLEXITY}