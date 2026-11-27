"""Algorithms package for the visual learning studio.

Contains pure Python implementations of the algorithms covered in the
course problem set. Each module groups related algorithms and exposes a
uniform interface:

    from algorithms.sorting import insertion_sort, bubble_sort, merge_sort
    from algorithms.searching import binary_search
    from algorithms.graph import bfs, dfs
    from algorithms.maximum_subarray import max_subarray_dc, max_profit_stock

Design goal: modular by feature/algorithm so a team can explain and defend
each part independently.
"""

from .sorting import insertion_sort, bubble_sort, merge_sort  # noqa: F401
from .searching import binary_search  # noqa: F401
from .graph import bfs, dfs  # noqa: F401
from .maximum_subarray import max_subarray_dc, max_profit_stock  # noqa: F401

__all__ = [
    "insertion_sort",
    "bubble_sort",
    "merge_sort",
    "binary_search",
    "bfs",
    "dfs",
    "max_subarray_dc",
    "max_profit_stock",
]