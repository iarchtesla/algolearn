"""Sample inputs and presets for the web GUI.

The presets are simple dictionaries that the front end can display as
buttons or dropdown choices. The Flask backend forwards them to the
algorithm modules.
"""

from typing import Any


PRESETS: dict[str, list[dict[str, Any]]] = {
    "insertion_sort": [
        {
            "name": "Example array",
            "input": [31, 41, 59, 26, 41, 58],
            "note": "The classic unsorted-to-sorted sorting example.",
        },
        {
            "name": "Small hand-sorted cards",
            "input": [5, 2, 4, 1, 3],
            "note": "Insertion sort introduced like sorting a hand of cards.",
        },
        {
            "name": "Already sorted (best case)",
            "input": [1, 2, 3, 4, 5],
            "note": "Demonstrates the Theta(n) best case where t_j = 1 for every j.",
        },
        {
            "name": "Reverse sorted (worst case)",
            "input": [5, 4, 3, 2, 1],
            "note": "Demonstrates the Theta(n^2) worst case.",
        },
    ],
    "bubble_sort": [
        {
            "name": "Swapped early-exit example",
            "input": [5, 1, 4, 2, 8],
            "note": "Illustrates the swapped flag early-exit optimisation.",
        },
        {
            "name": "Nearly sorted",
            "input": [2, 1, 3, 4, 5],
            "note": "Early exit after at most two passes.",
        },
        {
            "name": "Reverse sorted",
            "input": [5, 4, 3, 2, 1],
            "note": "Worst case: every pass performs swaps.",
        },
    ],
    "merge_sort": [
        {
            "name": "Example array",
            "input": [38, 27, 43, 3, 9, 82, 10],
            "note": "Classic Merge Sort example with divide, conquer and MERGE steps.",
        },
        {
            "name": "Small unsorted",
            "input": [12, 11, 13, 5, 6, 7],
            "note": "A simple unsorted array.",
        },
    ],
    "binary_search": [
        {
            "name": "Sorted list example",
            "input": [1, 3, 5, 7, 9, 11, 13, 15],
            "target": 9,
            "note": "Target present in the middle-ish of the array.",
        },
        {
            "name": "Target at the end",
            "input": [2, 4, 6, 8, 10, 12],
            "target": 12,
            "note": "Search that succeeds at the last index.",
        },
        {
            "name": "Target missing",
            "input": [2, 4, 6, 8, 10, 12],
            "target": 5,
            "note": "Search that exhausts the interval and returns -1.",
        },
    ],
    "bfs": [
        {
            "name": "Simple undirected graph",
            "input": {
                "0": [1, 2],
                "1": [0, 3, 4],
                "2": [0, 4],
                "3": [1, 5],
                "4": [1, 2, 5],
                "5": [3, 4],
            },
            "start": 0,
            "note": "A small connected graph for level-by-level BFS.",
        },
        {
            "name": "Binary tree as graph",
            "input": {
                "1": [2, 3],
                "2": [1, 4, 5],
                "3": [1, 6, 7],
                "4": [2],
                "5": [2],
                "6": [3],
                "7": [3],
            },
            "start": 1,
            "note": "BFS from the root of a binary tree.",
        },
    ],
    "dfs": [
        {
            "name": "Simple undirected graph",
            "input": {
                "0": [1, 2],
                "1": [0, 3, 4],
                "2": [0, 4],
                "3": [1, 5],
                "4": [1, 2, 5],
                "5": [3, 4],
            },
            "start": 0,
            "note": "Same graph as the BFS preset, explored depth-first.",
        },
        {
            "name": "Binary tree as graph",
            "input": {
                "1": [2, 3],
                "2": [1, 4, 5],
                "3": [1, 6, 7],
                "4": [2],
                "5": [2],
                "6": [3],
                "7": [3],
            },
            "start": 1,
            "note": "DFS from the root of a binary tree.",
        },
    ],
    "max_subarray_dc": [
        {
            "name": "Example array",
            "input": [13, -3, -25, 20, -3, -16, -23, 18, 20, -7, 12],
            "note": "Classic maximum subarray example.",
        },
        {
            "name": "All negatives",
            "input": [-2, -3, -1, -5],
            "note": "The maximum subarray is the single largest element.",
        },
        {
            "name": "Simple positive array",
            "input": [1, 2, 3, 4, 5],
            "note": "The whole array is the maximum subarray.",
        },
    ],
    "max_profit_stock": [
        {
            "name": "Stock price example",
            "input": [100, 113, 110, 85, 105, 102, 86, 63, 81, 101, 94, 106, 94, 78, 96],
            "note": "A sample stock-price sequence illustrating buying low and selling high.",
        },
        {
            "name": "Small example",
            "input": [7, 1, 5, 3, 6, 4],
            "note": "Buy at 1 and sell at 6 for profit 5.",
        },
        {
            "name": "Falling prices",
            "input": [5, 4, 3, 2, 1],
            "note": "No profitable transaction exists; best action is do nothing.",
        },
    ],
}