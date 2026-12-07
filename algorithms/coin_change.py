"""Greedy Coin Change for the visual learning studio.

Every function returns:

    {
        "steps": [ ... ],
        "result": {...},
        "complexity": {...},
    }

Each snapshot carries:
    coins      -- denominations sorted from largest to smallest
    chosen     -- coins taken so far
    remaining  -- amount still to make
    coin       -- denomination currently under consideration
    taken      -- how many of that denomination were taken
    story      -- plain-English sentence describing why this step happened
    pointers   -- dict (coin, remaining, used)
    active     -- index of the denomination being considered
"""

from __future__ import annotations

from typing import Any


def _snapshot(
    coins: list[int],
    chosen: list[int],
    remaining: int,
    story: str,
    *,
    action: str = "info",
    coin: int | None = None,
    taken: int = 0,
    active: list[int] | None = None,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    pointers: dict[str, Any] = {
        "remaining": remaining,
        "used": len(chosen),
    }
    if coin is not None:
        pointers["coin"] = coin
        pointers["taken"] = taken
    return {
        "coins": list(coins),
        "chosen": list(chosen),
        "remaining": remaining,
        "coin": coin,
        "taken": taken,
        "story": story,
        "action": action,
        "pointers": pointers,
        "active": active or [],
        "variables": variables or {},
    }


COIN_CHANGE_COMPLEXITY = {
    "time": "O(n log n + n) -- sort denominations, then one pass",
    "space": "\u0398(n) -- chosen coins",
    "notes": (
        "Greedy takes as many of the largest coin as possible, then moves on. "
        "It is optimal for many real currencies, but not for every coin "
        "system. For example, coins {1, 3, 4} and amount 6: greedy gives "
        "4 + 1 + 1 (3 coins) while 3 + 3 uses only 2."
    ),
}


def _optimal_count(coins: list[int], amount: int) -> int | None:
    unreachable = amount + 1
    best = [unreachable] * (amount + 1)
    best[0] = 0
    for value in range(1, amount + 1):
        for coin in coins:
            if coin <= value and best[value - coin] + 1 < best[value]:
                best[value] = best[value - coin] + 1
    return None if best[amount] >= unreachable else best[amount]


def coin_change(coins: list[int], amount: int) -> dict[str, Any]:
    """Make ``amount`` with the fewest coins by a greedy largest-first pass."""
    denominations = sorted({c for c in coins if c > 0}, reverse=True)
    steps: list[dict[str, Any]] = []

    if amount < 0 or not denominations:
        return {
            "steps": [],
            "result": {
                "coins_used": [],
                "count": 0,
                "remaining": max(amount, 0),
                "exact": False,
                "optimal_count": None,
                "greedy_is_optimal": False,
            },
            "complexity": COIN_CHANGE_COMPLEXITY,
        }

    steps.append(
        _snapshot(
            denominations,
            [],
            amount,
            f"Coin Change: make {amount} using denominations "
            f"{denominations}. Greedy always starts with the largest coin.",
            action="init",
            variables={"amount": amount, "coins": denominations},
        )
    )

    chosen: list[int] = []
    remaining = amount

    for index, coin in enumerate(denominations):
        if remaining <= 0:
            break
        taken = remaining // coin
        if taken > 0:
            steps.append(
                _snapshot(
                    denominations,
                    chosen,
                    remaining,
                    f"Consider coin {coin}: {remaining} // {coin} = {taken}. "
                    f"Take {taken} coin{'s' if taken != 1 else ''}.",
                    action="consider",
                    coin=coin,
                    taken=taken,
                    active=[index],
                    variables={
                        "coin": coin,
                        "taken": taken,
                        "remaining": remaining,
                    },
                )
            )
            for _ in range(taken):
                chosen.append(coin)
                remaining -= coin
            steps.append(
                _snapshot(
                    denominations,
                    chosen,
                    remaining,
                    f"Took {taken} x {coin}. Remaining amount = {remaining}, "
                    f"coins used so far = {len(chosen)}.",
                    action="take",
                    coin=coin,
                    taken=taken,
                    active=[index],
                    variables={
                        "coin": coin,
                        "taken": taken,
                        "remaining": remaining,
                        "used": len(chosen),
                    },
                )
            )
        else:
            steps.append(
                _snapshot(
                    denominations,
                    chosen,
                    remaining,
                    f"Coin {coin} is larger than the remaining amount "
                    f"{remaining}. Skip it.",
                    action="skip",
                    coin=coin,
                    taken=0,
                    active=[index],
                    variables={
                        "coin": coin,
                        "taken": 0,
                        "remaining": remaining,
                    },
                )
            )

    optimal = _optimal_count(denominations, amount)
    exact = remaining == 0
    greedy_is_optimal = exact and optimal is not None and len(chosen) == optimal

    if exact:
        caveat = (
            "Greedy matches the optimal coin count."
            if greedy_is_optimal
            else f"Greedy is not optimal here: the best solution uses {optimal} coins."
        )
        steps.append(
            _snapshot(
                denominations,
                chosen,
                remaining,
                f"Exact change made with {len(chosen)} coins: {chosen}. {caveat}",
                action="done",
                variables={
                    "coins_used": chosen,
                    "count": len(chosen),
                    "optimal_count": optimal,
                    "greedy_is_optimal": greedy_is_optimal,
                },
            )
        )
    else:
        steps.append(
            _snapshot(
                denominations,
                chosen,
                remaining,
                f"Greedy cannot make exact change: {remaining} remains. "
                f"Coins used: {chosen}. A different coin system or a "
                f"dynamic-programming solution may be required.",
                action="done",
                variables={
                    "coins_used": chosen,
                    "count": len(chosen),
                    "remaining": remaining,
                    "optimal_count": optimal,
                    "greedy_is_optimal": False,
                },
            )
        )

    return {
        "steps": steps,
        "result": {
            "coins_used": chosen,
            "count": len(chosen),
            "remaining": remaining,
            "exact": exact,
            "optimal_count": optimal,
            "greedy_is_optimal": greedy_is_optimal,
        },
        "complexity": COIN_CHANGE_COMPLEXITY,
    }
