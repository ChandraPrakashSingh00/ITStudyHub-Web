---
title: Artificial Intelligence Unit 2: Informed Search, Adversarial Search and CSPs
type: notes
description: Heuristics, greedy best-first and A* search with a full trace, minimax and alpha-beta pruning on a game tree, and constraint satisfaction problems with backtracking.
---
Uninformed search wastes time because it does not know which direction leads to the goal. This unit covers **informed search**, which uses a heuristic estimate to search smarter, **adversarial search** for two-player games, and **constraint satisfaction problems (CSPs)**, where the goal is an assignment of values that obeys a set of rules.

## Informed (heuristic) search

Informed search uses problem-specific knowledge in the form of a **heuristic function h(n)**: the estimated cost of the cheapest path from node n to a goal. For any goal node, `h(goal) = 0`.

Best-first search keeps a priority queue ordered by an **evaluation function f(n)** and always expands the node with the smallest f(n). The choice of f(n) gives different algorithms.

### Examples of heuristics

- **Route finding**: straight-line distance from a city to the destination.
- **8-puzzle**: `h1` = number of misplaced tiles; `h2` = sum of the **Manhattan distances** of the tiles from their goal positions.

```text
Current state        Goal state
2 8 3                1 2 3
1 6 4                8 _ 4
7 _ 5                7 6 5
```

- Misplaced tiles: 2, 8, 1 and 6, so `h1 = 4`.
- Manhattan distances: tile 2 = 1, tile 8 = 2, tile 1 = 1, tile 6 = 1, all others 0, so `h2 = 5`.

Both are admissible. Since `h2(n) ≥ h1(n)` for every state, h2 **dominates** h1, and A* using h2 expands fewer nodes.

### Admissible and consistent heuristics

- **Admissible**: h never overestimates the true cost: `h(n) ≤ h*(n)`, where h*(n) is the real cheapest cost from n to a goal.
- **Consistent (monotonic)**: for every node n and successor n' reached with step cost c(n, n'): `h(n) ≤ c(n, n') + h(n')`. This is a form of the triangle inequality.
- Every consistent heuristic is also admissible.

### Greedy best-first search

- `f(n) = h(n)`: expand the node that **looks** closest to the goal.
- Often fast, but **not optimal**, and the tree-search version is **not complete** (it can loop).
- Worst-case time and space: `O(b^m)`.

### A* search

- `f(n) = g(n) + h(n)`, where g(n) is the cost so far and h(n) the estimated cost to go. So f(n) estimates the cost of the cheapest solution through n.
- **Complete** (finite branching, positive step costs) and **optimal** if h is admissible (tree search) or consistent (graph search).
- Main drawback: it keeps all generated nodes in memory, so space grows exponentially. Memory-bounded variants include IDA* (iterative deepening A*), RBFS (recursive best-first search) and SMA* (simplified memory-bounded A*).

### Worked example: A* versus greedy search

Directed edges with costs: `S→A = 1`, `S→B = 4`, `A→B = 2`, `A→C = 5`, `B→C = 2`, `B→G = 7`, `C→G = 3`.

Heuristic values: `h(S) = 7`, `h(A) = 6`, `h(B) = 4`, `h(C) = 2`, `h(G) = 0`.

This h is consistent. For example, `h(A) = 6 ≤ c(A, B) + h(B) = 2 + 4 = 6` and `h(B) = 4 ≤ c(B, C) + h(C) = 2 + 2 = 4`.

**A* trace** (f = g + h):

| Step | Node expanded (g, f) | Frontier after expansion |
|---|---|---|
| 1 | S (0, 7) | A: 1 + 6 = 7; B: 4 + 4 = 8 |
| 2 | A (1, 7) | B: 3 + 4 = 7 (better path, replaces 8); C: 6 + 2 = 8 |
| 3 | B (3, 7) | C: 5 + 2 = 7 (replaces 8); G: 10 + 0 = 10 |
| 4 | C (5, 7) | G: 8 + 0 = 8 (replaces 10) |
| 5 | G (8, 8) | Goal reached, stop |

A* returns **S → A → B → C → G with cost 1 + 2 + 2 + 3 = 8**, which is optimal.

**Greedy trace** (f = h): from S, B has h = 4 and A has h = 6, so it picks B. From B, G has h = 0 and C has h = 2, so it picks G. Greedy returns **S → B → G with cost 4 + 7 = 11**, which is not optimal.

## Adversarial search (games)

In games, other agents work against us. Classic AI game search handles **two-player, zero-sum, deterministic games with perfect information**, such as tic-tac-toe and chess. The players are called **MAX** (us) and **MIN** (the opponent).

A game is defined by: the initial state, `PLAYER(s)` (whose turn), `ACTIONS(s)`, `RESULT(s, a)`, `TERMINAL-TEST(s)` (is the game over?) and `UTILITY(s, p)` (the final score, for example +1 win, 0 draw, −1 loss).

### Minimax algorithm

The **minimax value** of a node is the best utility MAX can guarantee if both players play optimally:

- For a terminal node: its utility.
- For a MAX node: the **maximum** of its children's values.
- For a MIN node: the **minimum** of its children's values.

Minimax does a complete depth-first exploration of the game tree. It is complete for finite trees and optimal against an optimal opponent. Time is `O(b^m)` and space is `O(b·m)`. Real games are too large, so programs stop at a depth limit and use an **evaluation function** to estimate how good a position is.

### Worked example: minimax

```text
                      A (MAX)
           /             |             \
       B (MIN)        C (MIN)        D (MIN)
      /   |   \      /   |   \      /   |   \
     3   12    8    2    4    6    14   5    2
```

- B = min(3, 12, 8) = **3**
- C = min(2, 4, 6) = **2**
- D = min(14, 5, 2) = **2**
- A = max(3, 2, 2) = **3**, so MAX's best move is towards B.

### Alpha-beta pruning

Alpha-beta pruning returns the **same value as minimax** but skips branches that cannot affect the final decision.

- **α (alpha)**: the best (highest) value found so far for MAX on the current path. Starts at −∞.
- **β (beta)**: the best (lowest) value found so far for MIN on the current path. Starts at +∞.
- Stop exploring a node's remaining children as soon as **α ≥ β**.

Applied to the same tree:

1. Explore B: leaves 3, 12, 8 give B = 3. At root A, α = 3.
2. Explore C: the first leaf is 2, so C ≤ 2. Since 2 ≤ α = 3, MAX will never choose C. The leaves **4 and 6 are pruned**.
3. Explore D: after 14, D ≤ 14; after 5, D ≤ 5; after 2, D = 2. Nothing is pruned, because the bound stayed above 3 until the last leaf.
4. A = max(3, 2, 2) = 3, the same answer as minimax, with 2 leaves skipped.

The amount of pruning depends on **move ordering**. With perfect ordering, alpha-beta needs about `O(b^(m/2))` time, so it can search roughly twice as deep as minimax in the same time. The worst case is still `O(b^m)`.

## Constraint satisfaction problems (CSPs)

A CSP has three parts:

- **Variables** `X = {X1, X2, ..., Xn}`
- **Domains** `D = {D1, D2, ..., Dn}`, the allowed values for each variable
- **Constraints** `C`, rules that say which combinations of values are allowed

A **solution** is a **complete** assignment (every variable has a value) that is **consistent** (no constraint is broken). Constraints can be **unary** (one variable), **binary** (two variables) or **global** (many variables, such as Alldiff). A binary CSP can be drawn as a **constraint graph**, with variables as nodes and constraints as edges.

Examples: map colouring, Sudoku, N-queens, cryptarithmetic (SEND + MORE = MONEY), exam timetabling.

### Example: map colouring of Australia

- Variables: WA, NT, SA, Q, NSW, V, T
- Domain of each: {red, green, blue}
- Constraints: neighbours differ: WA≠NT, WA≠SA, NT≠SA, NT≠Q, SA≠Q, SA≠NSW, SA≠V, Q≠NSW, NSW≠V. (T is an island with no neighbours.)
- One solution: WA = red, NT = green, SA = blue, Q = red, NSW = green, V = red, T = red.

### Backtracking search

Backtracking is depth-first search that assigns **one variable at a time** and goes back (backtracks) as soon as a variable has no legal value left. It is improved by these heuristics:

- **Minimum remaining values (MRV)**: choose the variable with the fewest legal values left ("fail-first").
- **Degree heuristic**: to break ties, choose the variable involved in the most constraints with unassigned variables. In the map, SA has degree 5, so it is a good first choice.
- **Least constraining value**: for the chosen variable, try first the value that removes the fewest options from its neighbours.

### Forward checking and arc consistency

**Forward checking**: after assigning a variable, remove conflicting values from the domains of its unassigned neighbours. If any domain becomes empty, backtrack at once.

| After assigning | WA | NT | SA | Q | NSW | V |
|---|---|---|---|---|---|---|
| (start) | RGB | RGB | RGB | RGB | RGB | RGB |
| WA = R | R | GB | GB | RGB | RGB | RGB |
| Q = G | R | B | B | G | RB | RGB |
| V = B | R | B | empty | G | R | B |

After V = B, SA has no values left, so the algorithm backtracks. Notice that after Q = G, both NT and SA had only {B} although they are neighbours. Forward checking did not see this, but **arc consistency** would. An arc X → Y is **arc-consistent** if every value in X's domain has some allowed value in Y's domain. The **AC-3** algorithm enforces arc consistency on all arcs and detects such failures earlier.

## Quick revision

- Heuristic h(n) estimates the cost from n to the goal; h(goal) = 0.
- Admissible: never overestimates. Consistent: `h(n) ≤ c(n, n') + h(n')`; consistent implies admissible.
- Greedy best-first uses `f = h` (fast, not optimal); A* uses `f = g + h` (optimal with an admissible or consistent h).
- Minimax: MAX takes the maximum, MIN takes the minimum; time `O(b^m)`.
- Alpha-beta prunes when α ≥ β and gives the same result as minimax; best case `O(b^(m/2))`.
- A CSP = variables, domains, constraints; a solution is complete and consistent.
- Backtracking improves with MRV, degree heuristic, least constraining value, forward checking and AC-3.

## Important exam questions

1. What is a heuristic function? Explain admissible and consistent heuristics with examples.
2. Compare greedy best-first search and A* search. Prove or justify why A* is optimal with an admissible heuristic.
3. Apply A* search on a given graph with heuristic values and show the open list at every step.
4. Explain the minimax algorithm. Find the minimax value of a given game tree.
5. Explain alpha-beta pruning with an example. Which nodes are pruned, and why does move ordering matter?
6. Define a CSP. Formulate map colouring and cryptarithmetic as CSPs.
7. Explain backtracking search with MRV, degree heuristic and least constraining value.
8. Differentiate between forward checking and arc consistency (AC-3).
