"""Dijkstra's shortest-path algorithm for the visual learning studio.

Every function returns:

    {
        "steps": [ ... ],
        "result": {...},
        "complexity": {...},
    }

Each snapshot carries:
    graph      -- weighted adjacency list {node: [[neighbour, weight], ...]}
    distances  -- best known distance to every node (None means infinity)
    visited    -- nodes whose shortest distance is finalised
    frontier   -- candidate [node, distance] pairs still to explore
    story      -- plain-English sentence describing why this step happened
    pointers   -- dict (current, neighbour, weight, candidate, best)
    active     -- nodes currently being acted on
"""

from __future__ import annotations

import heapq
from typing import Any


INF = float("inf")


def _snapshot(
    graph: dict[int, list[tuple[int, int]]],
    distances: dict[int, float],
    visited: list[int],
    frontier: list[tuple[int, int]],
    story: str,
    *,
    action: str = "info",
    pointers: dict[str, Any] | None = None,
    active: list[int] | None = None,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "graph": {
            str(u): [[v, w] for v, w in edges] for u, edges in graph.items()
        },
        "distances": {
            str(u): (None if d == INF else d) for u, d in distances.items()
        },
        "visited": list(visited),
        "frontier": [[u, d] for d, u in frontier],
        "story": story,
        "action": action,
        "pointers": pointers or {},
        "active": active or [],
        "variables": variables or {},
    }


DIJKSTRA_COMPLEXITY = {
    "time": "\u0398((V + E) log V) -- binary heap",
    "space": "\u0398(V) -- distances, previous and heap",
    "notes": (
        "Dijkstra always finalises the unfinalised node with the smallest "
        "tentative distance. Because every edge weight is non-negative, that "
        "distance can never be improved later, so the greedy choice is safe."
    ),
}


def dijkstra(graph: dict[int, list[tuple[int, int]]], start: int) -> dict[str, Any]:
    """Shortest paths from ``start`` on a non-negative weighted graph."""
    nodes = set(graph)
    for edges in graph.values():
        for v, _ in edges:
            nodes.add(v)
    if not nodes:
        return {"steps": [], "result": {}, "complexity": DIJKSTRA_COMPLEXITY}

    nodes = sorted(nodes)
    graph = {u: list(graph.get(u, [])) for u in nodes}

    distances: dict[int, float] = {u: INF for u in nodes}
    previous: dict[int, int | None] = {u: None for u in nodes}
    visited: list[int] = []
    frontier: list[tuple[int, int]] = []
    steps: list[dict[str, Any]] = []

    if start not in distances:
        return {"steps": [], "result": {}, "complexity": DIJKSTRA_COMPLEXITY}

    distances[start] = 0
    heapq.heappush(frontier, (0, start))

    steps.append(
        _snapshot(
            graph,
            distances,
            visited,
            sorted(frontier),
            f"Dijkstra initialisation: source {start} has distance 0. "
            f"Every other node starts at infinity.",
            action="init",
            pointers={"current": start, "distance": 0},
            active=[start],
            variables={"start": start, "distance": 0},
        )
    )

    while frontier:
        d, u = heapq.heappop(frontier)
        if u in visited or d > distances[u]:
            continue

        visited.append(u)
        steps.append(
            _snapshot(
                graph,
                distances,
                visited,
                sorted((nd, nv) for nd, nv in frontier if nv not in visited),
                f"Pop {u} with the smallest tentative distance {d}. "
                f"Its shortest distance is now final.",
                action="finalise",
                pointers={"current": u, "distance": d},
                active=[u],
                variables={"current": u, "distance": d, "visited": list(visited)},
            )
        )

        for v, w in graph[u]:
            if v in visited:
                continue
            candidate = d + w
            best = distances[v]
            if candidate < best:
                distances[v] = candidate
                previous[v] = u
                heapq.heappush(frontier, (candidate, v))
                best_text = "\u221e" if best == INF else str(best)
                steps.append(
                    _snapshot(
                        graph,
                        distances,
                        visited,
                        sorted((nd, nv) for nd, nv in frontier if nv not in visited),
                        f"Relax edge {u} \u2192 {v} (weight {w}): "
                        f"{d} + {w} = {candidate} < {best_text}. "
                        f"Update distance[{v}] = {candidate}.",
                        action="relax",
                        pointers={
                            "current": u,
                            "neighbour": v,
                            "weight": w,
                            "candidate": candidate,
                            "best": None if best == INF else best,
                        },
                        active=[u, v],
                        variables={
                            "from": u,
                            "to": v,
                            "weight": w,
                            "candidate": candidate,
                            "distance": candidate,
                        },
                    )
                )
            else:
                steps.append(
                    _snapshot(
                        graph,
                        distances,
                        visited,
                        sorted((nd, nv) for nd, nv in frontier if nv not in visited),
                        f"Edge {u} \u2192 {v} (weight {w}) gives {candidate}, "
                        f"not better than the current distance {best}. Keep it.",
                        action="skip",
                        pointers={
                            "current": u,
                            "neighbour": v,
                            "weight": w,
                            "candidate": candidate,
                            "best": None if best == INF else best,
                        },
                        active=[u, v],
                        variables={
                            "from": u,
                            "to": v,
                            "weight": w,
                            "candidate": candidate,
                            "distance": best,
                        },
                    )
                )

    result_distances = {
        u: (None if distances[u] == INF else distances[u]) for u in nodes
    }
    paths: dict[int, list[int] | None] = {}
    for u in nodes:
        if distances[u] == INF:
            paths[u] = None
            continue
        path = []
        cur: int | None = u
        while cur is not None:
            path.append(cur)
            cur = previous[cur]
        paths[u] = list(reversed(path))

    distance_parts = []
    for u in nodes:
        if distances[u] == INF:
            distance_parts.append(f"{u} = \u221e")
        else:
            distance_parts.append(f"{u} = {distances[u]}")

    steps.append(
        _snapshot(
            graph,
            distances,
            visited,
            [],
            "Dijkstra complete. Distances: " + ", ".join(distance_parts) + ".",
            action="done",
            pointers={"start": start},
            variables={
                "distances": {
                    str(u): (None if distances[u] == INF else distances[u])
                    for u in nodes
                }
            },
        )
    )

    return {
        "steps": steps,
        "result": {
            "start": start,
            "distances": {str(u): result_distances[u] for u in nodes},
            "paths": {str(u): paths[u] for u in nodes},
        },
        "complexity": DIJKSTRA_COMPLEXITY,
    }
