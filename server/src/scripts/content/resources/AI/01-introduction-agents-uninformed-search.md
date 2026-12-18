---
title: Artificial Intelligence Unit 1: Introduction, Agents and Uninformed Search
type: notes
description: What AI is, intelligent agents, PEAS and environment types, problem formulation, and uninformed search (BFS, DFS, UCS, DLS, IDDFS) with worked traces.
---
Artificial Intelligence (AI) is the branch of computer science that builds systems able to do tasks that normally need human intelligence, such as reasoning, planning and learning. This unit explains what AI is, how we describe an AI system as an **agent** in an **environment**, how to formulate a problem for **search**, and the basic **uninformed search** strategies.

## What is Artificial Intelligence?

### Four approaches to AI

| | Human-like | Rational (ideal) |
|---|---|---|
| **Thinking** | Thinking humanly (cognitive modelling) | Thinking rationally (laws of thought, logic) |
| **Acting** | Acting humanly (Turing test) | Acting rationally (rational agent approach) |

- **Turing test** (Alan Turing, 1950): a human judge chats by text with a machine and a human. If the judge cannot reliably tell which is the machine, the machine passes. Passing needs natural language processing, knowledge representation, automated reasoning and machine learning.
- Most modern textbooks follow the **acting rationally** approach: build agents that do the right thing with the information they have.

### Narrow AI and general AI

- **Narrow (weak) AI** does one specific task well: spam filters, chess engines, face unlock, voice assistants.
- **General (strong) AI** would match humans across all intellectual tasks. It remains a research goal.

Common applications: medical diagnosis, recommendation systems, self-driving cars, speech recognition, machine translation and game playing.

## Intelligent agents

An **agent** is anything that **perceives** its environment through **sensors** and **acts** on it through **actuators**.

- **Percept**: what the agent senses at one instant. **Percept sequence**: the complete history of everything it has sensed.
- **Agent function**: an abstract mapping from any percept sequence to an action.
- **Agent program**: the actual code that implements the agent function on a physical system.
- `Agent = Architecture + Program`

### Rational agent

A **rational agent** selects the action expected to maximise its **performance measure**, given its percept sequence and built-in knowledge. Rational is not the same as all-knowing (omniscient): it means doing the best with the information available.

### PEAS description

A task environment is specified using **PEAS**: Performance measure, Environment, Actuators, Sensors.

| Agent | Performance measure | Environment | Actuators | Sensors |
|---|---|---|---|---|
| Automated taxi | Safe, fast, legal, comfortable trip | Roads, traffic, pedestrians, passengers | Steering, accelerator, brake, horn, display | Cameras, GPS, speedometer, sonar, odometer |
| Vacuum cleaner robot | Cleanliness, battery used | Rooms, floor, dirt | Wheels, suction, brushes | Dirt sensor, bump sensor, camera |

### Properties of task environments

| Property | Question it answers | Example |
|---|---|---|
| Fully vs partially observable | Can the sensors see the complete relevant state? | Chess: fully; poker: partially |
| Deterministic vs stochastic | Is the next state fully decided by the current state and action? | 8-puzzle: deterministic; taxi driving: stochastic |
| Episodic vs sequential | Does the current decision affect future decisions? | Classifying images: episodic; chess: sequential |
| Static vs dynamic | Can the environment change while the agent is thinking? | Crossword: static; taxi driving: dynamic |
| Discrete vs continuous | Are states and actions distinct and countable? | Chess: discrete; driving: continuous |
| Single vs multi-agent | Is the agent alone, or are there other agents? | Crossword: single; chess: multi-agent (competitive) |

Taxi driving is the hardest combination: partially observable, stochastic, sequential, dynamic, continuous and multi-agent.

### Types of agents

1. **Simple reflex agent**: acts only on the current percept using **condition–action rules** such as `if dirty then suck`. It works well only when the environment is fully observable.
2. **Model-based reflex agent**: keeps an **internal state** (a model of how the world changes and what its actions do), so it can handle partial observability.
3. **Goal-based agent**: uses **goal** information and searches or plans for a sequence of actions that reaches the goal.
4. **Utility-based agent**: uses a **utility function** to compare states, so it can choose between several goals or paths (faster, safer, cheaper).
5. **Learning agent**: improves with experience. It has four parts: the **performance element** (chooses actions), the **learning element** (makes improvements), the **critic** (gives feedback against a fixed standard) and the **problem generator** (suggests new, exploratory actions).

## Problem formulation

A goal-based agent solves problems by **searching**. A well-defined problem has five components:

1. **Initial state**: where the agent starts.
2. **Actions**: the moves available in a state.
3. **Transition model**: the state that results from doing an action, written `Result(s, a)`.
4. **Goal test**: checks whether a state is a goal state.
5. **Path cost**: the numeric cost of a path, the sum of the step costs.

The set of all states reachable from the initial state is the **state space**. A **solution** is an action sequence from the initial state to a goal; an **optimal solution** has the lowest path cost among all solutions.

### Example: 8-puzzle

- **States**: positions of the 8 tiles and the blank on a 3×3 board.
- **Initial state**: any given arrangement.
- **Actions**: move the blank Left, Right, Up or Down.
- **Goal test**: does the board match the goal arrangement?
- **Path cost**: 1 per move.

Other standard examples are the water jug problem, missionaries and cannibals, the vacuum world and route finding on a map.

## Uninformed (blind) search

Uninformed strategies use **only the information in the problem definition**. They have no idea which state is closer to the goal. We compare strategies on four criteria:

- **Completeness**: does it always find a solution if one exists?
- **Optimality**: does it find the lowest-cost solution?
- **Time complexity** and **space complexity**, using `b` = branching factor, `d` = depth of the shallowest goal, `m` = maximum depth, `l` = depth limit, `C*` = cost of the optimal solution and `ε` = smallest step cost.

### Breadth-first search (BFS)

BFS expands the **shallowest** unexpanded node first, using a **FIFO queue**. It finds the goal with the fewest steps, which is optimal when every step costs the same. Its weakness is memory: it keeps a whole level of the tree in the frontier.

### Depth-first search (DFS)

DFS expands the **deepest** node first, using a **LIFO stack** (or recursion). It needs little memory, but can go down an infinite path or loop, and its first solution may be deep and costly.

### Depth-limited search (DLS) and IDDFS

- **DLS** is DFS with a depth limit `l`: nodes at depth `l` are not expanded. It fails if the shallowest goal is deeper than `l`.
- **Iterative deepening DFS (IDDFS)** runs DLS with `l = 0, 1, 2, ...` until it finds a goal. It combines the low memory of DFS with the completeness of BFS. Re-generating the upper levels looks wasteful, but most nodes of a tree are in the bottom level, so the extra work is small. IDDFS is the preferred uninformed method when the search space is large and the depth of the solution is unknown.

### Uniform-cost search (UCS)

UCS expands the node with the **lowest path cost g(n)**, using a **priority queue**. It is optimal for any positive step costs. The goal test is done when a node is **removed** from the queue for expansion, not when it is first generated; otherwise a cheaper path found later could be missed.

**Bidirectional search** runs two searches, forward from the start and backward from the goal, and stops when they meet, giving about `O(b^(d/2))` time and space.

### Worked example: BFS, DFS and IDDFS order

```text
            A
          /   \
         B     C
        / \   / \
       D   E F   G      goal = G, children visited left to right
```

- **BFS** visits: A, B, C, D, E, F, G
- **DFS** visits: A, B, D, E, C, F, G
- **IDDFS**: limit 0 visits A; limit 1 visits A, B, C; limit 2 visits A, B, D, E, C, F, G and finds G.

### Worked example: UCS

Edges: `S→A = 1`, `S→B = 4`, `A→B = 2`, `A→G = 12`, `B→G = 5`. Find the cheapest path from S to G.

| Step | Node expanded (g) | Frontier after expansion |
|---|---|---|
| 1 | S (0) | A(1), B(4) |
| 2 | A (1) | B(3) via A replaces B(4); G(13) |
| 3 | B (3) | G(8) via B replaces G(13) |
| 4 | G (8) | Goal test passes, stop |

Optimal path: **S → A → B → G with cost 1 + 2 + 5 = 8**. BFS on the same graph, testing the goal when it is generated, returns S → A → G with cost 13, because BFS counts edges, not cost.

### Comparison of uninformed strategies

| Strategy | Complete? | Optimal? | Time | Space |
|---|---|---|---|---|
| BFS | Yes (if b is finite) | Yes, if all step costs are equal | `O(b^d)` | `O(b^d)` |
| UCS | Yes (if step cost ≥ ε > 0) | Yes | `O(b^(1 + C*/ε))` | `O(b^(1 + C*/ε))` |
| DFS | No (infinite paths, loops) | No | `O(b^m)` | `O(b·m)` |
| DLS | No (if l < d) | No | `O(b^l)` | `O(b·l)` |
| IDDFS | Yes | Yes, if all step costs are equal | `O(b^d)` | `O(b·d)` |
| Bidirectional | Yes (with BFS both ways) | Yes, if step costs are equal | `O(b^(d/2))` | `O(b^(d/2))` |

In graph search (with an explored set), DFS becomes complete on finite state spaces, but it is still not optimal.

## Quick revision

- AI approaches: thinking humanly, thinking rationally, acting humanly (Turing test), acting rationally (rational agent).
- An agent perceives through sensors and acts through actuators; `Agent = Architecture + Program`.
- A rational agent maximises its expected performance measure; it is not omniscient.
- PEAS = Performance, Environment, Actuators, Sensors.
- Agent types: simple reflex, model-based reflex, goal-based, utility-based, learning.
- A search problem = initial state, actions, transition model, goal test, path cost.
- BFS uses a FIFO queue, DFS a LIFO stack, UCS a priority queue on g(n).
- IDDFS gives BFS-like completeness with DFS-like memory `O(b·d)`.

## Important exam questions

1. Explain the four approaches to defining AI. What is the Turing test?
2. Define a rational agent. How is rationality different from omniscience?
3. Write the PEAS description of an automated taxi driver and classify its environment.
4. Explain the five types of agents with their structure.
5. What are the components of a well-defined problem? Formulate the 8-puzzle as a search problem.
6. Compare BFS, DFS, UCS, DLS and IDDFS on completeness, optimality, time and space.
7. Explain iterative deepening DFS with an example. Why is its overhead small?
8. Apply uniform-cost search on a weighted graph and show the frontier at every step.
