"""Algorithms package for the visual learning studio.

Each module groups related algorithms and exposes a uniform interface:

    from algorithms.sorting import insertion_sort, bubble_sort, merge_sort
    from algorithms.searching import binary_search
    from algorithms.graph import bfs, dfs
    from algorithms.dijkstra import dijkstra
    from algorithms.nqueens import n_queens
    from algorithms.coin_change import coin_change
    from algorithms.roof_holes import roof_holes
    from algorithms.maximum_subarray import max_subarray_dc, max_profit_stock
"""

from .sorting import insertion_sort, bubble_sort, merge_sort  # noqa: F401
from .searching import binary_search  # noqa: F401
from .graph import bfs, dfs  # noqa: F401
from .dijkstra import dijkstra  # noqa: F401
from .nqueens import n_queens  # noqa: F401
from .coin_change import coin_change  # noqa: F401
from .roof_holes import roof_holes  # noqa: F401
from .maximum_subarray import max_subarray_dc, max_profit_stock  # noqa: F401

__all__ = [
    "insertion_sort",
    "bubble_sort",
    "merge_sort",
    "binary_search",
    "bfs",
    "dfs",
    "dijkstra",
    "n_queens",
    "coin_change",
    "roof_holes",
    "max_subarray_dc",
    "max_profit_stock",
]
