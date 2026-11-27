"""Sorting algorithms for the visual learning studio.

Implements Insertion Sort, Bubble Sort (with swapped early-exit), and
Merge Sort (Divide & Conquer with MERGE using sentinels).

Every function returns:

    {
        "steps": [ ... ],        # rich trace snapshots for the visual GUI
        "result": [...],         # final sorted array / answer
        "complexity": {...},     # complexity notes (Omega, Theta, O, space)
    }

Each snapshot carries:
    array      -- current array state
    story      -- plain-English sentence describing *why* this step happened
    pointers   -- dict of named pointers (key, i, j, beg, mid, end, low, high...)
    active     -- list of array indices currently being acted on
    sorted_to  -- index up to which the array is known sorted (for green highlight)
    comparing  -- pair of indices being compared (orange)
    swapping   -- pair of indices being swapped (red)
    key_index  -- index of the key element (for insertion sort highlight)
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
    sorted_to: int = -1,
    comparing: list[int] | None = None,
    swapping: list[int] | None = None,
    key_index: int | None = None,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Build one rich trace snapshot for the visual front end."""
    return {
        "array": list(array),
        "story": story,
        "action": action,
        "pointers": pointers or {},
        "active": active or [],
        "sorted_to": sorted_to,
        "comparing": comparing or [],
        "swapping": swapping or [],
        "key_index": key_index if key_index is not None else [],
        "variables": variables or {},
    }


INSERTION_COMPLEXITY = {
    "best": "\u0398(n)   -- already sorted input (t_j = 1)",
    "average": "\u0398(n^2)",
    "worst": "\u0398(n^2) -- reverse sorted input (t_j = j)",
    "space": "\u0398(1)  -- in place",
    "notes": (
        "Counts how many times the while-loop test runs for each j "
        "(the t_j values). Best case: t_j = 1. Worst case: t_j = j."
    ),
}

MERGE_COMPLEXITY = {
    "best": "\u0398(n log n)",
    "average": "\u0398(n log n)",
    "worst": "\u0398(n log n)",
    "space": "\u0398(n) -- temporary L and R arrays",
    "notes": (
        "Divide-and-conquer recurrence: T(n) = 2T(n/2) + \u0398(n), "
        "therefore T(n) = \u0398(n log n). MERGE uses sentinels "
        "(\u221e) to avoid checking array bounds."
    ),
}

BUBBLE_COMPLEXITY = {
    "best": "\u0398(n)   -- with the swapped early-exit check",
    "average": "\u0398(n^2)",
    "worst": "\u0398(n^2)",
    "space": "\u0398(1)  -- in place",
    "notes": (
        "The swapped flag: if an entire pass performs no swaps, the array is "
        "already sorted and the algorithm exits early."
    ),
}


# ---------------------------------------------------------------------------
# Insertion Sort
# ---------------------------------------------------------------------------

def insertion_sort(values: list[int]) -> dict[str, Any]:
    """Insertion Sort.

    Pseudocode (1-based):
        for j = 2 to A.length
            key = A[j]
            i = j - 1
            while i > 0 and A[i] > key
                A[i + 1] = A[i]
                i = i - 1
            A[i + 1] = key
    """
    a = list(values)
    n = len(a)
    steps: list[dict[str, Any]] = []

    steps.append(
        _snapshot(
            a,
            "Unsorted array before Insertion Sort. We build a sorted left "
            "part one key at a time.",
            action="init",
            variables={"n": n},
        )
    )

    for j in range(1, n):
        key = a[j]
        steps.append(
            _snapshot(
                a,
                f"Pick key = A[{j}] = {key}. The left part A[0..{j-1}] "
                "is already sorted.",
                action="select-key",
                pointers={"j": j, "key": key, "i": j - 1},
                active=[j],
                sorted_to=j,
                key_index=j,
                variables={"j": j, "key": key, "i": j - 1},
            )
        )

        i = j - 1
        while i >= 0 and a[i] > key:
            steps.append(
                _snapshot(
                    a,
                    f"A[{i}] = {a[i]} is greater than key = {key}, so "
                    f"shift A[{i}] one position right.",
                    action="shift",
                    pointers={"j": j, "key": key, "i": i},
                    active=[i],
                    comparing=[i, j],
                    key_index=j,
                    variables={"j": j, "key": key, "i": i},
                )
            )
            a[i + 1] = a[i]
            i -= 1

        a[i + 1] = key
        steps.append(
            _snapshot(
                a,
                f"Place key = {key} at index {i + 1}. A[0..{j}] is now sorted.",
                action="insert",
                pointers={"j": j, "key": key, "i": i + 1},
                active=[i + 1],
                sorted_to=j + 1,
                key_index=i + 1,
                variables={"j": j, "key": key, "i": i + 1},
            )
        )

    steps.append(
        _snapshot(
            a,
            "Insertion Sort finished: the whole array is now sorted.",
            action="done",
            sorted_to=n,
            variables={"result": a},
        )
    )
    return {"steps": steps, "result": a, "complexity": INSERTION_COMPLEXITY}


# ---------------------------------------------------------------------------
# Bubble Sort
# ---------------------------------------------------------------------------

def bubble_sort(values: list[int]) -> dict[str, Any]:
    """Bubble Sort with the swapped early-exit optimisation."""
    a = list(values)
    n = len(a)
    steps: list[dict[str, Any]] = []

    steps.append(
        _snapshot(
            a,
            "Unsorted array before Bubble Sort. Each pass bubbles the largest "
            "remaining element to the right.",
            action="init",
            variables={"n": n},
        )
    )

    for i in range(n - 1):
        swapped = False
        steps.append(
            _snapshot(
                a,
                f"Start pass {i + 1}: swapped = False. We bubble through "
                f"A[0..{n - 1 - i}].",
                action="pass-start",
                pointers={"pass": i + 1, "swapped": swapped},
                sorted_to=n - i,
                variables={"pass": i + 1, "swapped": swapped},
            )
        )

        for j in range(n - 1 - i):
            left_val = a[j]
            right_val = a[j + 1]
            steps.append(
                _snapshot(
                    a,
                    f"Compare A[{j}] = {left_val} with A[{j + 1}] = {right_val}.",
                    action="compare",
                    pointers={"pass": i + 1, "j": j, "swapped": swapped},
                    active=[j, j + 1],
                    comparing=[j, j + 1],
                    variables={"pass": i + 1, "j": j, "swapped": swapped},
                )
            )
            if left_val > right_val:
                steps.append(
                    _snapshot(
                        a,
                        f"A[{j}] = {left_val} > A[{j + 1}] = {right_val}, "
                        "so swap them.",
                        action="swap",
                        pointers={"pass": i + 1, "j": j, "swapped": True},
                        active=[j, j + 1],
                        swapping=[j, j + 1],
                        variables={"pass": i + 1, "j": j, "swapped": True},
                    )
                )
                a[j], a[j + 1] = right_val, left_val
                swapped = True

        steps.append(
            _snapshot(
                a,
                f"End of pass {i + 1}: largest remaining element is at "
                f"index {n - 1 - i}. swapped = {swapped}.",
                action="pass-end",
                pointers={"pass": i + 1, "swapped": swapped},
                sorted_to=n - i,
                variables={"pass": i + 1, "swapped": swapped},
            )
        )
        if not swapped:
            steps.append(
                _snapshot(
                    a,
                    "No swaps this pass -> array is already sorted. Early "
                    "exit via the swapped flag.",
                    action="early-exit",
                    pointers={"pass": i + 1, "swapped": False},
                    sorted_to=n,
                    variables={"pass": i + 1, "swapped": False},
                )
            )
            break

    steps.append(
        _snapshot(
            a,
            "Bubble Sort finished.",
            action="done",
            sorted_to=n,
            variables={"result": a},
        )
    )
    return {"steps": steps, "result": a, "complexity": BUBBLE_COMPLEXITY}


# ---------------------------------------------------------------------------
# Merge Sort (Divide & Conquer + MERGE with sentinels)
# ---------------------------------------------------------------------------

def _merge_with_sentinels(
    a: list[int],
    p: int,
    q: int,
    r: int,
    steps: list[dict[str, Any]],
) -> None:
    """MERGE(A, p, q, r).

    Copies halves into L and R, appends infinity sentinels to each, then
    merges back into A. Sentinels remove explicit bounds checks inside the
    main loop.
    """
    n1 = q - p + 1
    n2 = r - q
    left = [0] * (n1 + 1)
    right = [0] * (n2 + 1)

    for i in range(n1):
        left[i] = a[p + i]
    for j in range(n2):
        right[j] = a[q + 1 + j]

    left[n1] = float("inf")   # sentinel
    right[n2] = float("inf")  # sentinel

    steps.append(
        _snapshot(
            a,
            f"MERGE A[{p}..{q}] with A[{q + 1}..{r}] using "
            f"sentinels \u221e.",
            action="merge-start",
            pointers={"p": p, "q": q, "r": r},
            active=list(range(p, r + 1)),
            variables={"L": left[:-1], "R": right[:-1], "p": p, "q": q, "r": r},
        )
    )

    i = 0
    j = 0
    for k in range(p, r + 1):
        if left[i] <= right[j]:
            a[k] = left[i]
            i += 1
        else:
            a[k] = right[j]
            j += 1
        steps.append(
            _snapshot(
                a,
                f"Merged A[{k}] = {a[k]} from "
                f"{'left' if (i > 0 and a[k] == left[i - 1]) else 'right'} subarray.",
                action="merge-write",
                pointers={"p": p, "q": q, "r": r, "k": k, "i": i, "j": j},
                active=[k],
                variables={
                    "k": k, "i": i, "j": j,
                    "L_i": left[i - 1] if i > 0 else None,
                    "R_j": right[j - 1] if j > 0 else None,
                },
            )
        )


def _merge_sort_recursive(
    a: list[int],
    p: int,
    r: int,
    depth: int,
    steps: list[dict[str, Any]],
) -> None:
    indent = "  " * depth
    if p < r:
        q = (p + r) // 2
        steps.append(
            _snapshot(
                a,
                f"{indent}DIVIDE A[{p}..{r}] at mid q = {q}.",
                action="divide",
                pointers={"p": p, "q": q, "r": r, "depth": depth},
                active=list(range(p, r + 1)),
                variables={"p": p, "q": q, "r": r, "depth": depth},
            )
        )
        _merge_sort_recursive(a, p, q, depth + 1, steps)
        _merge_sort_recursive(a, q + 1, r, depth + 1, steps)
        _merge_with_sentinels(a, p, q, r, steps)
        steps.append(
            _snapshot(
                a,
                f"{indent}COMBINE: merged A[{p}..{q}] and "
                f"A[{q + 1}..{r}] into sorted A[{p}..{r}].",
                action="merge-done",
                pointers={"p": p, "q": q, "r": r, "depth": depth},
                active=list(range(p, r + 1)),
                sorted_to=r + 1,
                variables={"p": p, "q": q, "r": r, "depth": depth},
            )
        )


def merge_sort(values: list[int]) -> dict[str, Any]:
    """Merge Sort using Divide & Conquer and MERGE with sentinels."""
    a = list(values)
    n = len(a)
    steps: list[dict[str, Any]] = [
        _snapshot(
            a,
            "Unsorted array before Merge Sort. Divide & Conquer: split, "
            "recurse, merge.",
            action="init",
            variables={"n": n},
        )
    ]
    _merge_sort_recursive(a, 0, n - 1, 0, steps)
    steps.append(
        _snapshot(
            a,
            "Merge Sort finished: the whole array is sorted.",
            action="done",
            sorted_to=n,
            variables={"result": a},
        )
    )
    return {"steps": steps, "result": a, "complexity": MERGE_COMPLEXITY}
