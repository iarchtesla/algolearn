"""Maximum Subarray problem for the visual learning studio.

Implements Divide & Conquer Maximum Subarray and the Stock Price Profit
example (reduced to maximum subarray on daily price changes).

Every function returns:

    {
        "steps": [ ... ],
        "result": {...},
        "complexity": {...},
    }

Each snapshot carries:
    array      -- current array state
    story      -- plain-English sentence describing *why* this step happened
    pointers   -- dict (low, mid, high, max_left, max_right, sums...)
    active     -- list of array indices currently being acted on
    comparing  -- pair/triple being examined
    left_sum / right_sum / cross_sum -- running sums during scans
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
    return {
        "array": list(array),
        "story": story,
        "action": action,
        "pointers": pointers or {},
        "active": active or [],
        "comparing": comparing or [],
        "variables": variables or {},
    }


MAX_SUBARRAY_COMPLEXITY = {
    "best": "\u0398(n log n)",
    "average": "\u0398(n log n)",
    "worst": "\u0398(n log n)",
    "space": "\u0398(log n) -- recursion stack",
    "notes": (
        "The recurrence T(n) = 2T(n/2) + \u0398(n) solves to "
        "\u0398(n log n). The crossing subarray is found in linear time by "
        "scanning left from mid and right from mid+1."
    ),
}


def _find_max_crossing_subarray(
    a: list[int],
    low: int,
    mid: int,
    high: int,
    steps: list[dict[str, Any]],
) -> tuple[int, int, int]:
    """Find the maximum subarray crossing the midpoint."""
    left_sum = float("-inf")
    total = 0
    max_left = mid

    steps.append(
        _snapshot(
            a,
            f"Scan LEFT from mid = {mid} down to low = {low}, tracking the "
            f"best sum ending at mid.",
            action="cross-left-start",
            pointers={"low": low, "mid": mid, "high": high, "left_sum": "-inf", "total": 0},
            active=list(range(low, mid + 1)),
            variables={"i": mid, "total": 0, "left_sum": left_sum, "max_left": max_left},
        )
    )

    for i in range(mid, low - 1, -1):
        total += a[i]
        if total > left_sum:
            left_sum = total
            max_left = i
            steps.append(
                _snapshot(
                    a,
                    f"Left scan: including A[{i}] = {a[i]} gives running "
                    f"total = {total}, better than previous best "
                    f"left_sum = {left_sum}. Update left_sum = {total}, "
                    f"max_left = {i}.",
                    action="cross-left-update",
                    pointers={"i": i, "total": total, "left_sum": total, "max_left": max_left},
                    active=list(range(max_left, mid + 1)),
                    variables={"i": i, "total": total, "left_sum": total, "max_left": max_left},
                )
            )

    right_sum = float("-inf")
    total = 0
    max_right = mid + 1

    steps.append(
        _snapshot(
            a,
            f"Scan RIGHT from mid+1 = {mid + 1} up to high = {high}, "
            f"tracking the best sum starting at mid+1.",
            action="cross-right-start",
            pointers={"low": low, "mid": mid, "high": high, "right_sum": "-inf", "total": 0},
            active=list(range(mid + 1, high + 1)),
            variables={"j": mid + 1, "total": 0, "right_sum": right_sum, "max_right": max_right},
        )
    )

    for j in range(mid + 1, high + 1):
        total += a[j]
        if total > right_sum:
            right_sum = total
            max_right = j
            steps.append(
                _snapshot(
                    a,
                    f"Right scan: including A[{j}] = {a[j]} gives running "
                    f"total = {total}, better than previous best "
                    f"right_sum = {right_sum}. Update right_sum = {total}, "
                    f"max_right = {j}.",
                    action="cross-right-update",
                    pointers={"j": j, "total": total, "right_sum": total, "max_right": max_right},
                    active=list(range(mid + 1, max_right + 1)),
                    variables={"j": j, "total": total, "right_sum": total, "max_right": max_right},
                )
            )

    steps.append(
        _snapshot(
            a,
            f"Crossing subarray found: A[{max_left}..{max_right}] with "
            f"cross_sum = {left_sum + right_sum}.",
            action="cross-result",
            pointers={"max_left": max_left, "max_right": max_right, "left_sum": left_sum, "right_sum": right_sum, "cross_sum": left_sum + right_sum},
            active=list(range(max_left, max_right + 1)),
            variables={"max_left": max_left, "max_right": max_right, "left_sum": left_sum, "right_sum": right_sum, "cross_sum": left_sum + right_sum},
        )
    )
    return max_left, max_right, left_sum + right_sum


def _find_max_subarray(
    a: list[int],
    low: int,
    high: int,
    steps: list[dict[str, Any]],
) -> tuple[int, int, int]:
    """Recursive divide & conquer for maximum subarray."""
    if low == high:
        steps.append(
            _snapshot(
                a,
                f"Base case: subarray of length 1 at index {low}. Best sum "
                f"here = {a[low]}.",
                action="base",
                pointers={"low": low, "high": high, "sum": a[low]},
                active=[low],
                variables={"low": low, "high": high, "sum": a[low]},
            )
        )
        return low, high, a[low]

    mid = (low + high) // 2
    steps.append(
        _snapshot(
            a,
            f"Divide A[{low}..{high}] at mid = {mid}. Recurse left, right, "
            f"and check crossing.",
            action="divide",
            pointers={"low": low, "mid": mid, "high": high},
            active=list(range(low, high + 1)),
            variables={"low": low, "mid": mid, "high": high},
        )
    )

    left_low, left_high, left_sum = _find_max_subarray(a, low, mid, steps)
    steps.append(
        _snapshot(
            a,
            f"Conquer LEFT: best subarray in A[{low}..{mid}] is "
            f"A[{left_low}..{left_high}] with sum = {left_sum}.",
            action="conquer-left",
            pointers={"left_low": left_low, "left_high": left_high, "left_sum": left_sum},
            active=list(range(left_low, left_high + 1)),
            variables={"low": low, "mid": mid, "left_low": left_low, "left_high": left_high, "left_sum": left_sum},
        )
    )

    right_low, right_high, right_sum = _find_max_subarray(a, mid + 1, high, steps)
    steps.append(
        _snapshot(
            a,
            f"Conquer RIGHT: best subarray in A[{mid + 1}..{high}] is "
            f"A[{right_low}..{right_high}] with sum = {right_sum}.",
            action="conquer-right",
            pointers={"right_low": right_low, "right_high": right_high, "right_sum": right_sum},
            active=list(range(right_low, right_high + 1)),
            variables={"mid": mid, "high": high, "right_low": right_low, "right_high": right_high, "right_sum": right_sum},
        )
    )

    cross_low, cross_high, cross_sum = _find_max_crossing_subarray(a, low, mid, high, steps)

    if left_sum >= right_sum and left_sum >= cross_sum:
        winner = "LEFT"
        result = (left_low, left_high, left_sum)
    elif right_sum >= left_sum and right_sum >= cross_sum:
        winner = "RIGHT"
        result = (right_low, right_high, right_sum)
    else:
        winner = "CROSS"
        result = (cross_low, cross_high, cross_sum)

    steps.append(
        _snapshot(
            a,
            f"Combine: best of LEFT={left_sum}, RIGHT={right_sum}, "
            f"CROSS={cross_sum} -> choose {winner} for "
            f"A[{result[0]}..{result[1]}] with sum = {result[2]}.",
            action="combine",
            pointers={
                "low": low, "high": high,
                "left_sum": left_sum, "right_sum": right_sum, "cross_sum": cross_sum,
                "winner": winner,
            },
            active=list(range(result[0], result[1] + 1)),
            variables={"winner": winner, "left_sum": left_sum, "right_sum": right_sum, "cross_sum": cross_sum, "chosen_sum": result[2]},
        )
    )
    return result


def max_subarray_dc(values: list[int]) -> dict[str, Any]:
    """Divide & Conquer maximum subarray."""
    if not values:
        return {"steps": [], "result": {"low": -1, "high": -1, "sum": 0}, "complexity": MAX_SUBARRAY_COMPLEXITY}

    a = list(values)
    steps: list[dict[str, Any]] = [
        _snapshot(
            a,
            "Maximum Subarray: find a contiguous subarray with the largest "
            "possible sum.",
            action="init",
            variables={"n": len(a)},
        )
    ]
    low, high, total = _find_max_subarray(a, 0, len(a) - 1, steps)
    steps.append(
        _snapshot(
            a,
            f"Maximum subarray is A[{low}..{high}] with sum = {total}.",
            action="done",
            active=list(range(low, high + 1)),
            variables={"low": low, "high": high, "sum": total},
        )
    )
    return {"steps": steps, "result": {"low": low, "high": high, "sum": total}, "complexity": MAX_SUBARRAY_COMPLEXITY}


def max_profit_stock(prices: list[int]) -> dict[str, Any]:
    """Stock profit example reduced to maximum subarray.

    The maximum profit from one buy and one sell equals the maximum subarray
    sum of the daily price changes (differences). Buy on the day before the
    best difference starts, sell on the day after it ends.
    """
    if len(prices) < 2:
        return {
            "steps": [],
            "result": {"buy_day": -1, "sell_day": -1, "profit": 0},
            "complexity": MAX_SUBARRAY_COMPLEXITY,
        }

    diffs = [prices[i + 1] - prices[i] for i in range(len(prices) - 1)]
    steps: list[dict[str, Any]] = [
        _snapshot(
            prices,
            f"Stock prices: {prices}. Convert to daily price changes "
            f"(differences): {diffs}.",
            action="init",
            variables={"prices": prices, "differences": diffs},
        )
    ]
    # Reuse D&C on differences
    low, high, total = _find_max_subarray(diffs, 0, len(diffs) - 1, steps)

    if total <= 0:
        buy_day, sell_day, profit = -1, -1, 0
        steps.append(
            _snapshot(
                prices,
                "All daily changes are non-positive; every transaction loses "
                "money. Best profit = 0 (do not trade).",
                action="done",
                active=[],
                variables={"buy_day": buy_day, "sell_day": sell_day, "profit": profit, "max_subarray_sum": total},
            )
        )
    else:
        buy_day = low
        sell_day = high + 1
        profit = total
        steps.append(
            _snapshot(
                prices,
                f"Buy on day {buy_day} (price {prices[buy_day]}) and sell on "
                f"day {sell_day} (price {prices[sell_day]}) for profit = "
                f"{profit}.",
                action="done",
                active=[buy_day, sell_day],
                variables={"buy_day": buy_day, "sell_day": sell_day, "profit": profit, "max_subarray_sum": total},
            )
        )

    return {
        "steps": steps,
        "result": {"buy_day": buy_day, "sell_day": sell_day, "profit": profit},
        "complexity": MAX_SUBARRAY_COMPLEXITY,
    }