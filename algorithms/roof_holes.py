"""Roof Holes (trapping rainwater) for the visual learning studio.

Every function returns:

    {
        "steps": [ ... ],
        "result": {...},
        "complexity": {...},
    }

Each snapshot carries:
    array      -- roof heights
    water      -- water trapped above each index so far
    total      -- total water trapped so far
    left/right -- two-pointer bounds
    left_max / right_max -- tallest roof seen from each side
    story      -- plain-English sentence describing why this step happened
    pointers   -- dict (left, right, left_max, right_max, total)
    active     -- index whose water level was just decided
"""

from __future__ import annotations

from typing import Any


def _snapshot(
    heights: list[int],
    water: list[int],
    total: int,
    left: int,
    right: int,
    left_max: int,
    right_max: int,
    story: str,
    *,
    action: str = "info",
    active: list[int] | None = None,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    return {
        "array": list(heights),
        "water": list(water),
        "total": total,
        "left": left,
        "right": right,
        "left_max": left_max,
        "right_max": right_max,
        "story": story,
        "action": action,
        "pointers": {
            "left": left,
            "right": right,
            "left_max": left_max,
            "right_max": right_max,
            "total": total,
        },
        "active": active or [],
        "variables": variables or {},
    }


ROOF_HOLES_COMPLEXITY = {
    "time": "\u0398(n) -- each bar is processed once",
    "space": "\u0398(n) -- water per index, or \u0398(1) for the total only",
    "notes": (
        "Water above a bar equals min(tallest roof on the left, tallest roof "
        "on the right) minus the bar height. The two-pointer scan always "
        "moves the shorter side, so the smaller maximum is already known."
    ),
}


def roof_holes(heights: list[int]) -> dict[str, Any]:
    """Total rainwater trapped between roof bars."""
    h = [max(0, int(v)) for v in heights]
    n = len(h)
    water = [0] * n
    total = 0
    left = 0
    right = n - 1
    left_max = 0
    right_max = 0
    steps: list[dict[str, Any]] = []

    if n == 0:
        return {
            "steps": [],
            "result": {"total_water": 0, "water": []},
            "complexity": ROOF_HOLES_COMPLEXITY,
        }

    steps.append(
        _snapshot(
            h,
            water,
            total,
            left,
            right,
            left_max,
            right_max,
            f"Roof Holes: heights = {h}. Two pointers start at both ends. "
            f"Water above a bar is limited by the shorter side.",
            action="init",
            variables={"n": n, "total": total},
        )
    )

    while left <= right:
        if h[left] <= h[right]:
            if h[left] >= left_max:
                left_max = h[left]
                steps.append(
                    _snapshot(
                        h,
                        water,
                        total,
                        left,
                        right,
                        left_max,
                        right_max,
                        f"Left bar at index {left} (height {h[left]}) is the "
                        f"tallest left roof so far. Update left_max = {left_max}.",
                        action="update-left",
                        active=[left],
                        variables={
                            "left": left,
                            "left_max": left_max,
                            "total": total,
                        },
                    )
                )
            else:
                trapped = left_max - h[left]
                water[left] = trapped
                total += trapped
                steps.append(
                    _snapshot(
                        h,
                        water,
                        total,
                        left,
                        right,
                        left_max,
                        right_max,
                        f"Water above index {left} = left_max {left_max} - "
                        f"height {h[left]} = {trapped}. Total water = {total}.",
                        action="trap-left",
                        active=[left],
                        variables={
                            "left": left,
                            "trapped": trapped,
                            "total": total,
                        },
                    )
                )
            left += 1
        else:
            if h[right] >= right_max:
                right_max = h[right]
                steps.append(
                    _snapshot(
                        h,
                        water,
                        total,
                        left,
                        right,
                        left_max,
                        right_max,
                        f"Right bar at index {right} (height {h[right]}) is "
                        f"the tallest right roof so far. Update right_max = "
                        f"{right_max}.",
                        action="update-right",
                        active=[right],
                        variables={
                            "right": right,
                            "right_max": right_max,
                            "total": total,
                        },
                    )
                )
            else:
                trapped = right_max - h[right]
                water[right] = trapped
                total += trapped
                steps.append(
                    _snapshot(
                        h,
                        water,
                        total,
                        left,
                        right,
                        left_max,
                        right_max,
                        f"Water above index {right} = right_max {right_max} - "
                        f"height {h[right]} = {trapped}. Total water = {total}.",
                        action="trap-right",
                        active=[right],
                        variables={
                            "right": right,
                            "trapped": trapped,
                            "total": total,
                        },
                    )
                )
            right -= 1

    steps.append(
        _snapshot(
            h,
            water,
            total,
            left,
            right,
            left_max,
            right_max,
            f"Roof Holes complete. Total water trapped = {total} units. "
            f"Per-index water = {water}.",
            action="done",
            variables={"total_water": total, "water": water},
        )
    )

    return {
        "steps": steps,
        "result": {"total_water": total, "water": water},
        "complexity": ROOF_HOLES_COMPLEXITY,
    }
