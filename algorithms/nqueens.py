"""N-Queens backtracking for the visual learning studio.

Every function returns:

    {
        "steps": [ ... ],
        "result": {...},
        "complexity": {...},
    }

Each snapshot carries:
    board      -- N x N grid, 1 where a queen stands
    queens     -- placed queen coordinates [[row, col], ...]
    size       -- board size N
    row / col  -- cell currently being tried (None when not applicable)
    conflicts  -- queens that attack the current cell
    backtrack  -- True when a placement is being undone
    story      -- plain-English sentence describing why this step happened
    pointers   -- dict (row, col, queens)
    active     -- the cell currently being acted on
"""

from __future__ import annotations

from typing import Any


def _snapshot(
    n: int,
    queens: list[tuple[int, int]],
    story: str,
    *,
    action: str = "info",
    row: int | None = None,
    col: int | None = None,
    conflicts: list[tuple[int, int]] | None = None,
    backtrack: bool = False,
    variables: dict[str, Any] | None = None,
) -> dict[str, Any]:
    board = [[0] * n for _ in range(n)]
    for r, c in queens:
        board[r][c] = 1
    pointers: dict[str, Any] = {"queens": len(queens)}
    if row is not None:
        pointers["row"] = row
    if col is not None:
        pointers["col"] = col
    return {
        "board": board,
        "queens": [[r, c] for r, c in queens],
        "size": n,
        "row": row,
        "col": col,
        "conflicts": [[r, c] for r, c in (conflicts or [])],
        "backtrack": backtrack,
        "story": story,
        "action": action,
        "pointers": pointers,
        "active": [[row, col]] if row is not None and col is not None else [],
        "variables": variables or {},
    }


NQUEENS_COMPLEXITY = {
    "time": "O(N!) -- one branch per safe column",
    "space": "\u0398(N) -- recursion depth and queen list",
    "notes": (
        "The search places one queen per row and immediately rejects any "
        "column that shares a column or a diagonal with a placed queen. "
        "When a row has no safe column, the last queen is removed and the "
        "search backtracks to try the next column."
    ),
}


def n_queens(n: int) -> dict[str, Any]:
    """Place ``n`` non-attacking queens on an ``n`` x ``n`` board."""
    steps: list[dict[str, Any]] = []
    queens: list[tuple[int, int]] = []
    solution: list[tuple[int, int]] | None = None

    steps.append(
        _snapshot(
            n,
            queens,
            f"N-Queens: place {n} queens on a {n} x {n} board so that no two "
            f"share a row, column or diagonal. Start with row 0.",
            action="init",
            variables={"n": n, "placed": 0},
        )
    )

    def conflict_reason(row: int, col: int, other: tuple[int, int]) -> str:
        qr, qc = other
        if qc == col:
            return "same column"
        return "same diagonal"

    def conflicts_for(row: int, col: int) -> list[tuple[int, int]]:
        found = []
        for qr, qc in queens:
            if qc == col or abs(qr - row) == abs(qc - col):
                found.append((qr, qc))
        return found

    def solve(row: int) -> bool:
        nonlocal solution
        if row == n:
            solution = list(queens)
            steps.append(
                _snapshot(
                    n,
                    queens,
                    f"All {n} queens are placed safely. Solution found!",
                    action="solution",
                    variables={"n": n, "placed": len(queens)},
                )
            )
            return True

        for col in range(n):
            blockers = conflicts_for(row, col)
            if blockers:
                first = blockers[0]
                reason = conflict_reason(row, col, first)
                steps.append(
                    _snapshot(
                        n,
                        queens,
                        f"Try cell ({row}, {col}): attacked by the queen at "
                        f"({first[0]}, {first[1]}) -- {reason}. Skip this column.",
                        action="conflict",
                        row=row,
                        col=col,
                        conflicts=blockers,
                        variables={
                            "row": row,
                            "col": col,
                            "conflicts": len(blockers),
                            "reason": reason,
                        },
                    )
                )
                continue

            queens.append((row, col))
            steps.append(
                _snapshot(
                    n,
                    queens,
                    f"Cell ({row}, {col}) is safe. Place queen {len(queens)} "
                    f"and move to row {row + 1}.",
                    action="place",
                    row=row,
                    col=col,
                    variables={"row": row, "col": col, "placed": len(queens)},
                )
            )

            if solve(row + 1):
                return True

            queens.pop()
            steps.append(
                _snapshot(
                    n,
                    queens,
                    f"Row {row + 1} has no safe column. Remove the queen at "
                    f"({row}, {col}) and backtrack.",
                    action="backtrack",
                    row=row,
                    col=col,
                    backtrack=True,
                    variables={"row": row, "col": col, "placed": len(queens)},
                )
            )

        return False

    found = solve(0)

    if not found:
        steps.append(
            _snapshot(
                n,
                queens,
                f"No arrangement of {n} queens exists on a {n} x {n} board. "
                f"Backtracking exhausted every possibility.",
                action="no-solution",
                variables={"n": n, "found": False},
            )
        )
    else:
        steps.append(
            _snapshot(
                n,
                queens,
                "N-Queens complete. Final queen positions: "
                + ", ".join(f"({r}, {c})" for r, c in (solution or []))
                + ".",
                action="done",
                variables={"n": n, "found": True},
            )
        )

    return {
        "steps": steps,
        "result": {
            "n": n,
            "found": found,
            "solution": [[r, c] for r, c in (solution or [])],
        },
        "complexity": NQUEENS_COMPLEXITY,
    }
