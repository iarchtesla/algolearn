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
    "dijkstra": [
        {
            "name": "Small directed graph",
            "input": {
                "0": [[1, 4], [2, 1]],
                "1": [[3, 1]],
                "2": [[1, 2], [3, 5]],
                "3": [[4, 3]],
                "4": [],
            },
            "start": 0,
            "note": "Shortest distances from node 0 become 0, 3, 1, 4 and 7.",
        },
        {
            "name": "Classic undirected network",
            "input": {
                "0": [[1, 7], [2, 9], [5, 14]],
                "1": [[0, 7], [2, 10], [3, 15]],
                "2": [[0, 9], [1, 10], [3, 11], [5, 2]],
                "3": [[1, 15], [2, 11], [4, 6]],
                "4": [[3, 6], [5, 9]],
                "5": [[0, 14], [2, 2], [4, 9]],
            },
            "start": 0,
            "note": "A six-node network with many competing routes from node 0.",
        },
        {
            "name": "Disconnected graph",
            "input": {
                "0": [[1, 2]],
                "1": [[0, 2]],
                "2": [],
                "3": [[4, 1]],
                "4": [[3, 1]],
            },
            "start": 0,
            "note": "Nodes 3 and 4 are unreachable, so their distance stays infinite.",
        },
    ],
    "nqueens": [
        {
            "name": "4 queens",
            "input": [4],
            "note": "The classic 4 x 4 board with two valid solutions.",
        },
        {
            "name": "5 queens",
            "input": [5],
            "note": "A larger board that needs several backtracking steps.",
        },
        {
            "name": "6 queens",
            "input": [6],
            "note": "A fuller search tree that shows backtracking in action.",
        },
        {
            "name": "3 queens (no solution)",
            "input": [3],
            "note": "Backtracking exhausts every column and proves no solution exists.",
        },
    ],
    "coin_change": [
        {
            "name": "US coins, amount 63",
            "input": [25, 10, 5, 1],
            "amount": 63,
            "note": "Greedy takes two quarters, one dime and three pennies.",
        },
        {
            "name": "Greedy is not optimal",
            "input": [1, 3, 4],
            "amount": 6,
            "note": "Greedy uses 4 + 1 + 1, while 3 + 3 uses fewer coins.",
        },
        {
            "name": "Exact amount 30",
            "input": [1, 5, 10, 25],
            "amount": 30,
            "note": "A quarter plus a nickel makes 30 exactly.",
        },
    ],
    "roof_holes": [
        {
            "name": "Classic roof",
            "input": [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1],
            "note": "The classic trapping-rainwater example holds 6 units.",
        },
        {
            "name": "Simple valley",
            "input": [4, 2, 0, 3, 2, 5],
            "note": "A single valley between two tall roofs holds 9 units.",
        },
        {
            "name": "Small gap",
            "input": [3, 0, 2, 0, 4],
            "note": "Two small holes between three roofs hold 7 units.",
        },
    ],
}