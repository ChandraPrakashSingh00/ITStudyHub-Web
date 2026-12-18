---
title: DSA Unit 3: Graphs, Sorting, Searching and Algorithm Design
type: notes
description: Graph representation, BFS and DFS, minimum spanning trees, shortest paths, sorting and searching, and divide and conquer, greedy, DP and backtracking.
---
Graphs model networks such as roads, computer networks and social connections. This unit covers how graphs are stored and traversed, the classic minimum spanning tree and shortest-path algorithms, the main sorting and searching methods, and the design techniques behind all of them.

## Graph basics

A **graph** G = (V, E) is a set of **vertices** V and a set of **edges** E, where each edge connects a pair of vertices.

- **Undirected** graph: edges have no direction. **Directed** graph (digraph): each edge goes from one vertex to another.
- **Weighted** graph: every edge has a cost.
- **Degree** of a vertex: the number of edges touching it. A digraph has **in-degree** and **out-degree**.
- **Path**: a sequence of vertices joined by edges. **Cycle**: a path that starts and ends at the same vertex.
- **Connected** graph: there is a path between every pair of vertices.
- **DAG**: a directed acyclic graph.
- **Handshaking lemma**: the sum of the degrees of all vertices = 2 × |E|.
- A simple undirected graph with n vertices has at most n(n - 1) / 2 edges.

### Representation

We will use this undirected graph:

```text
    A ----- B
    |       |
    C ----- D ----- E
```

**Adjacency matrix**: a V × V matrix in which entry [i][j] = 1 if there is an edge from i to j.

```text
     A  B  C  D  E
A    0  1  1  0  0
B    1  0  0  1  0
C    1  0  0  1  0
D    0  1  1  0  1
E    0  0  0  1  0
```

**Adjacency list**: each vertex keeps a list of its neighbours.

```text
A: B, C
B: A, D
C: A, D
D: B, C, E
E: D
```

| | Adjacency matrix | Adjacency list |
|---|---|---|
| Space | O(V²) | O(V + E) |
| Check whether edge (u, v) exists | O(1) | O(degree of u) |
| Best for | Dense graphs | Sparse graphs |

## Graph traversal

### Breadth-first search (BFS)

BFS visits vertices level by level using a **queue**.

```text
BFS(G, s):
    mark s visited; enqueue s
    while the queue is not empty:
        u = dequeue
        visit u
        for each neighbour v of u:
            if v is not visited:
                mark v visited; enqueue v
```

BFS from A (neighbours taken in alphabetical order): **A B C D E**.

### Depth-first search (DFS)

DFS goes as deep as possible before backtracking, using a **stack** or recursion.

DFS from A: A → B → D → C (both neighbours of C already visited, so back to D) → E. Order: **A B D C E**.

Both traversals take **O(V + E)** time with an adjacency list and O(V²) with a matrix.

| BFS | DFS |
|---|---|
| Uses a queue | Uses a stack or recursion |
| Finds shortest paths (fewest edges) in unweighted graphs | Used for cycle detection, topological sort and connected components |
| Needs more memory on wide graphs | Needs more memory on deep graphs |

**Topological sort** of a DAG lists the vertices so that for every edge u → v, u comes before v. It can be done with DFS (reverse order of finishing times) or with Kahn's algorithm (repeatedly remove a vertex of in-degree 0).

## Minimum spanning tree (MST)

A **spanning tree** of a connected graph with V vertices contains all the vertices and exactly V - 1 edges, with no cycle. An **MST** is a spanning tree with the minimum total edge weight.

- **Kruskal's algorithm**: sort all edges by weight; add the next smallest edge if it does not form a cycle (checked with union-find). Time O(E log E).
- **Prim's algorithm**: start from any vertex and repeatedly add the cheapest edge that joins the tree to a new vertex. Time O(E log V) with a binary heap, or O(V²) with an adjacency matrix.

**Kruskal example:** edges A-B 1, B-C 2, A-C 3, C-D 4, B-D 5.

```text
A-B (1)  accept
B-C (2)  accept
A-C (3)  reject: forms the cycle A-B-C
C-D (4)  accept   -> 3 edges = V - 1, stop
MST cost = 1 + 2 + 4 = 7
```

## Shortest paths

**Dijkstra's algorithm** finds the shortest distance from one source to every vertex when **all edge weights are non-negative**. It repeatedly picks the unvisited vertex with the smallest distance and **relaxes** its edges: if dist[u] + w(u, v) < dist[v], then dist[v] = dist[u] + w(u, v).

**Example:** undirected edges A-B 4, A-C 1, C-B 2, B-D 1, C-D 5; source A.

```text
Step  Picked   A   B   C   D
init    -      0   ∞   ∞   ∞
1       A      0   4   1   ∞
2       C      0   3   1   6
3       B      0   3   1   4
4       D      0   3   1   4
```

Final distances: C = 1, B = 3 (A→C→B), D = 4 (A→C→B→D). With a binary heap the time is O((V + E) log V).

- **Bellman-Ford** works with negative edge weights and detects negative cycles; time O(V × E).
- **Floyd-Warshall** finds the shortest paths between all pairs using dynamic programming; time O(V³).

## Searching

- **Linear search** checks every element in turn: O(n). It works on unsorted data.
- **Binary search** works only on **sorted** data and halves the search range at each step: O(log n).

## Sorting

### Comparison of sorting algorithms

| Algorithm | Best | Average | Worst | Extra space | Stable |
|---|---|---|---|---|---|
| Bubble sort | O(n) with a swap flag | O(n²) | O(n²) | O(1) | Yes |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | No |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | Yes |
| Merge sort | O(n log n) | O(n log n) | O(n log n) | O(n) | Yes |
| Quick sort | O(n log n) | O(n log n) | O(n²) | O(log n) stack on average | No |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | No |
| Counting sort | O(n + k) | O(n + k) | O(n + k) | O(n + k) | Yes |

Here k is the range of key values. A **stable** sort keeps equal keys in their original relative order.

### Insertion sort example

Sort [5, 2, 4, 6, 1, 3]. Each pass inserts the next element into the sorted part on the left.

```text
Pass 1 (key 2): 2 5 4 6 1 3
Pass 2 (key 4): 2 4 5 6 1 3
Pass 3 (key 6): 2 4 5 6 1 3
Pass 4 (key 1): 1 2 4 5 6 3
Pass 5 (key 3): 1 2 3 4 5 6
```

### Merge sort

Divide the array into two halves, sort each half recursively, then **merge** the two sorted halves. The recurrence T(n) = 2T(n/2) + O(n) gives **O(n log n)** in every case.

```python
def merge_sort(a):
    if len(a) <= 1:
        return a
    mid = len(a) // 2
    left, right = merge_sort(a[:mid]), merge_sort(a[mid:])
    result, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            result.append(left[i]); i += 1
        else:
            result.append(right[j]); j += 1
    return result + left[i:] + right[j:]
```

### Quick sort

Pick a **pivot**, **partition** the array so that smaller elements go to its left and larger ones to its right, then sort both parts recursively. With the last element as the pivot (Lomuto partition), [2, 8, 7, 1, 3, 5, 6, 4] with pivot 4 becomes [2, 1, 3, **4**, 7, 5, 6, 8].

The worst case O(n²) happens when the pivot is always the smallest or largest element, for example an already sorted array with the last element as the pivot. Choosing a random or median-of-three pivot avoids this in practice.

## Algorithm design techniques

### Divide and conquer

Split the problem into smaller independent subproblems, solve them recursively and combine the answers. Examples: merge sort, quick sort, binary search and Strassen's matrix multiplication.

### Greedy method

Make the choice that looks best at each step and never reconsider it. It gives the optimal answer only when the problem has the **greedy-choice property** and **optimal substructure**. Examples: Kruskal, Prim, Dijkstra, Huffman coding, fractional knapsack and activity selection.

### Dynamic programming (DP)

Use DP when subproblems **overlap**: solve each subproblem once and store its answer, either top-down (**memoization**) or bottom-up (**tabulation**). Examples: 0/1 knapsack, longest common subsequence, matrix chain multiplication and Floyd-Warshall.

```python
def fib(n):                 # bottom-up DP: O(n) time instead of exponential time
    if n < 2:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]
```

### Backtracking

Build a solution step by step and undo (backtrack) a step as soon as it cannot lead to a valid solution. Examples: N-Queens, sudoku, subset sum and graph colouring.

| Greedy | Dynamic programming |
|---|---|
| One choice per step, never reconsidered | Considers all choices through stored subproblem results |
| Faster and uses less memory | Slower and needs a table |
| Not always optimal (fails for 0/1 knapsack) | Always optimal when optimal substructure holds |

## Quick revision

- An adjacency matrix uses O(V²) space; an adjacency list uses O(V + E).
- BFS uses a queue and DFS uses a stack; both are O(V + E).
- An MST of V vertices has V - 1 edges; Kruskal sorts edges, Prim grows one tree.
- Dijkstra fails with negative edge weights; use Bellman-Ford instead.
- Merge sort is always O(n log n) but needs O(n) extra space.
- Quick sort is O(n²) in the worst case but very fast on average.
- Greedy takes the local best choice; DP stores the answers of overlapping subproblems.

## Important exam questions

1. Explain the adjacency matrix and adjacency list representations of a graph with an example and compare them.
2. Write the BFS and DFS algorithms and trace both on a sample graph.
3. Find the MST of a given weighted graph using Kruskal's and Prim's algorithms.
4. Explain Dijkstra's algorithm with an example. Why does it fail with negative edge weights?
5. Sort 38, 27, 43, 3, 9, 82, 10 using merge sort and show every step.
6. Explain quick sort with its partition procedure and derive its best-case and worst-case complexity.
7. Compare the greedy method and dynamic programming with suitable examples.
8. What is a stable sort? Classify the common sorting algorithms as stable or unstable.
