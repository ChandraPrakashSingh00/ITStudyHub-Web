---
title: Artificial Intelligence model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. Define a rational agent.
2. Write the PEAS description of a vacuum cleaner agent.
3. Differentiate between BFS and DFS in terms of the data structure used and space complexity.
4. What is an admissible heuristic? Give one example.
5. What is the role of α and β in alpha-beta pruning?
6. Define a constraint satisfaction problem and name its three components.
7. Using a truth table, show that `P → Q` is equivalent to `¬P ∨ Q`.
8. Write "Every student who studies passes" in first-order logic.
9. State Bayes' theorem.
10. Why can a single-layer perceptron not learn the XOR function?

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain the properties of task environments (observable, deterministic, episodic, static, discrete, single-agent) with one example each.
2. Explain iterative deepening depth-first search with an example. Why is it preferred when the depth of the solution is not known?
3. Compare greedy best-first search and A* search. Under what condition is A* optimal?
4. Explain forward checking and arc consistency using the map colouring problem.
5. Differentiate between forward chaining and backward chaining with a suitable example.
6. What is a Bayesian network? Explain with an example how the joint probability is computed from the conditional probability tables.

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. (a) Draw and explain the structure of a learning agent. **(5)**

   (b) Formulate the water jug problem as a search problem: you have a 4-litre jug and a 3-litre jug with no markings, a tap and a drain, and you must get exactly 2 litres in the 4-litre jug. Give the states, actions, goal test and path cost, and one solution sequence. **(5)**

2. Apply A* search to find the cheapest path from S to G in the directed graph below. Show the open and closed lists at every step, give the final path and its cost, and state whether the heuristic is admissible. **(10)**

   ```text
   Edges (cost):  S→A = 2, S→B = 2, A→C = 2, B→C = 4, B→D = 6, C→G = 3, D→G = 2
   Heuristic:     h(S) = 5, h(A) = 4, h(B) = 6, h(C) = 2, h(D) = 2, h(G) = 0
   ```

3. Consider the game tree below, where A is a MAX node and B, C and D are MIN nodes.

   ```text
                        A (MAX)
             /             |             \
         B (MIN)        C (MIN)        D (MIN)
        /   |   \      /   |   \      /   |   \
       3    5   10    2    9    7    6    4    8
   ```

   (a) Find the minimax value of every node and the best move for MAX. **(4)**

   (b) Apply alpha-beta pruning from left to right. Show the α and β values and list the leaves that are pruned. **(4)**

   (c) Explain how move ordering affects the efficiency of alpha-beta pruning. **(2)**

4. (a) Consider the knowledge base: "If it is a holiday, Ravi goes to the beach." "If Ravi goes to the beach and it is sunny, Ravi swims." "It is a holiday." "It is sunny." Represent it in propositional logic, convert it to CNF and prove "Ravi swims" using resolution. **(6)**

   (b) What is unification? Find the most general unifier of `Knows(John, x)` and `Knows(y, Mother(y))`. **(4)**

5. (a) In a mailbox, 20% of emails are spam. The word "free" appears in 60% of spam emails and in 5% of non-spam emails. An email contains the word "free". Using Bayes' theorem, find the probability that it is spam. **(5)**

   (b) Explain the perceptron and its learning rule. Choose weights and a bias for a perceptron that implements the OR gate and verify it with a truth table. **(5)**

## Answer hints for Section A

1. An agent that chooses the action expected to maximise its performance measure, given its percept sequence and built-in knowledge.
2. P: cleanliness, time and battery used; E: rooms, floor, dirt; A: wheels, suction, brushes; S: dirt sensor, bump sensor, camera.
3. BFS uses a FIFO queue and needs `O(b^d)` space; DFS uses a LIFO stack (or recursion) and needs only `O(b·m)` space.
4. A heuristic that never overestimates the true cost to the goal, `h(n) ≤ h*(n)`; for example, straight-line distance in route finding.
5. α is the best value found so far for MAX and β the best for MIN along the path; a branch is pruned when α ≥ β.
6. A CSP has variables, domains and constraints; a solution is a complete assignment that satisfies every constraint (e.g. map colouring).
7. For PQ = TT, TF, FT, FF, both `P → Q` and `¬P ∨ Q` give T, F, T, T, so the two columns are identical.
8. `∀x ((Student(x) ∧ Studies(x)) → Passes(x))`: use → with ∀, not ∧.
9. `P(A | B) = P(B | A) · P(A) / P(B)`: the posterior is the likelihood times the prior, divided by the evidence.
10. XOR is not linearly separable, and a single perceptron can only draw one straight decision line; a hidden layer (MLP) is needed.
