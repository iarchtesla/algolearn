"""Searching algorithms for the visual learning studio.

Implements Binary Search with interval halving using beg/mid/end pointers.

Every function returns:

    {
        "steps": [ ... ],        # rich trace snapshots for the visual GUI
        "result": index or -1,
        "complexity": {...},     # complexity notes (Omega, Theta, O, space)
    }

Each snapshot carries:
    array     -- current (sorted) array
    story     -- plain-English sentence describing *why* this step happened
    pointers  -- dict of named pointers (beg, mid, end, target, result)
    active    -- list of array indices currently being acted on
    comparing -- index being compared (orange)
    result    -- found index if known so far
"""

from __future__ import annotations

from typing import Any


def _snapshot(
    array: list[int],
    story: str,
    *,
    action: str = "info",
    pointers: dict[str, Any] | None = None,
    active: list[int] | None = None,
    comparing: list[int] | None = None,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build one rich trace snapshot for the visual front end."""
    return {
        "array": list(array),
        "story": story,
        "action": action,
        "pointers": pointers or {},
        "active": active or [],
        "comparing": comparing or [],
        "variables": variables or {},
    }


def binary_search(values: list[int], target: int) -> dict[str, Any]:
    """Binary Search.

    Works on a sorted list. Repeatedly halves the search interval until the
    target is found or the interval is empty.

    Returns:
        steps: list of trace snapshots for the web UI.
        result: index of target in the list, or -1 if not found.
        complexity: complexity notes (Omega, Theta, O, space).
    """
    a = list(values)
    n = len(a)
    steps: list[dict[str, Any]] = []

    beg = 0
    end = n - 1
    result = -1

    steps.append(
        _snapshot(
            a,
            f"Binary Search start: looking for target = {target} in sorted "
            f"array A[0..{end}].",
            action="init",
            pointers={"beg": beg, "end": end, "mid": None, "target": target, "result": result},
            active=[],
            variables={"beg": beg, "end": end, "target": target},
        )
    )

    while beg <= end:
        mid = (beg + end) // 2
        steps.append(
            _snapshot(
                a,
                f"mid = ({beg} + {end}) // 2 = {mid}. Compare A[{mid}] = "
                f"{a[mid]} with target = {target}.",
                action="compare",
                pointers={"beg": beg, "mid": mid, "end": end, "target": target, "result": result},
                active=[mid],
                comparing=[mid],
                variables={"beg": beg, "mid": mid, "end": end, "a[mid]": a[mid], "target": target},
            )
        )
        if a[mid] == target:
            result = mid
            steps.append(
                _snapshot(
                    a,
                    f"Target found! A[{mid}] = {target}. Result index = {mid}.",
                    action="found",
                    pointers={"beg": beg, "mid": mid, "end": end, "target": target, "result": result},
                    active=[mid],
                    comparing=[],
                    variables={"beg": beg, "mid": mid, "end": end, "target": target, "found": True},
                )
            )
            return {"steps": steps, "result": result, "complexity": {
                "best": "\u0398(1)",
                "average": "\u0398(log n)",
                "worst": "\u0398(log n)",
                "space": "\u0398(1)",
                "notes": "Each iteration halves the remaining search interval.",
            }}
        elif a[mid] < target:
            beg = mid + 1
            steps.append(
                _snapshot(
                    a,
                    f"Target {target} is larger than A[{mid}]. Eliminate "
                    f"left half: new interval [{beg}, {end}].",
                    action="adjust",
                    pointers={"beg": beg, "mid": mid, "end": end, "target": target, "result": result},
                    active=[],
                    variables={"beg": beg, "mid": mid, "end": end, "target": target, "comparison": "target > A[mid]"},
                )
            )
        else:
            end = mid - 1
            steps.append(
                _snapshot(
                    a,
                    f"Target {target} is smaller than A[{mid}]. Eliminate "
                    f"right half: new interval [{beg}, {end}].",
                    action="adjust",
                    pointers={"beg": beg, "mid": mid, "end": end, "target": target, "result": result},
                    active=[],
                    variables={"beg": beg, "mid": mid, "end": end, "target": target, "comparison": "target < A[mid]"},
                )
            )

    steps.append(
        _snapshot(
            a,
            f"Search interval empty. Target {target} not found in the array. "
            f"Result = -1.",
            action="not-found",
            pointers={"beg": beg, "end": end, "target": target, "result": -1},
            active=[],
            variables={"beg": beg, "end": end, "target": target, "found": False},
        )
    )
    return {"steps": steps, "result": -1, "complexity": {
        "best": "\u0398(1)",
        "average": "\u0398(log n)",
        "worst": "\u0398(log n)",
        "space": "\u0398(1)",
        "notes": "Each iteration halves the remaining search interval.",
    }}