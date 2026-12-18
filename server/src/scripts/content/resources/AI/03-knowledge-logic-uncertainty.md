---
title: Artificial Intelligence Unit 3: Knowledge, Logic, Uncertainty and Neural Networks
type: notes
description: Knowledge representation, propositional and first-order logic, resolution and chaining, probability and Bayes' theorem, Bayesian networks and the perceptron.
---
An intelligent agent needs to **store what it knows** and **reason** with it to reach new conclusions. This unit covers knowledge representation, propositional and first-order logic with their inference methods, how AI handles **uncertainty** using probability and Bayes' theorem, and a short introduction to **neural networks**.

## Knowledge-based agents

A **knowledge-based agent** has a **knowledge base (KB)**: a set of sentences written in a knowledge representation language. It uses two operations:

- **TELL**: add a new sentence (fact or rule) to the KB.
- **ASK**: query the KB; the answer is found by **inference**, deriving new sentences from old ones.

### Knowledge representation techniques

| Technique | Idea | Example |
|---|---|---|
| Logical representation | Facts and rules as logic sentences | `∀x Dog(x) → Animal(x)` |
| Semantic network | Graph: nodes are concepts, labelled edges are relations (is-a, has-part) | Sparrow is-a Bird, Bird has-part Wings |
| Frames | Record-like structures with slots and fillers | Frame Car: wheels = 4, fuel = petrol |
| Production rules | IF condition THEN action, used in expert systems | IF fever AND rash THEN suspect measles |

A good representation system should have **representational adequacy**, **inferential adequacy**, **inferential efficiency** and **acquisitional efficiency** (it should be easy to add new knowledge).

## Propositional logic

### Syntax

- **Atomic sentences**: single symbols such as P, Q, R that are either true or false.
- **Connectives**: ¬ (not), ∧ (and), ∨ (or), → (implies), ↔ (if and only if). Precedence from highest: ¬, ∧, ∨, →, ↔.

### Semantics (truth table)

| P | Q | ¬P | P ∧ Q | P ∨ Q | P → Q | P ↔ Q |
|---|---|---|---|---|---|---|
| T | T | F | T | T | T | T |
| T | F | F | F | T | F | F |
| F | T | T | F | T | T | F |
| F | F | T | F | F | T | T |

`P → Q` is false only when P is true and Q is false, so `P → Q ≡ ¬P ∨ Q`.

- **Valid (tautology)**: true in every model, e.g. `P ∨ ¬P`.
- **Unsatisfiable (contradiction)**: false in every model, e.g. `P ∧ ¬P`.
- **Satisfiable**: true in at least one model.
- **Entailment** `KB ⊨ α`: α is true in every model in which the KB is true. **Model checking** tests this by listing all `2^n` rows of the truth table for n symbols.

Useful equivalences: De Morgan's laws `¬(P ∧ Q) ≡ ¬P ∨ ¬Q` and `¬(P ∨ Q) ≡ ¬P ∧ ¬Q`; contrapositive `P → Q ≡ ¬Q → ¬P`; biconditional `P ↔ Q ≡ (P → Q) ∧ (Q → P)`.

### Inference rules

- **Modus Ponens**: from `P → Q` and `P`, infer `Q`.
- **Modus Tollens**: from `P → Q` and `¬Q`, infer `¬P`.
- **And-elimination**: from `P ∧ Q`, infer `P`.
- **Resolution**: from `A ∨ B` and `¬B ∨ C`, infer `A ∨ C`. Resolution is sound, and with proof by contradiction it is complete for propositional logic.

### Converting to CNF

Resolution works on **conjunctive normal form (CNF)**: an AND of clauses, where each clause is an OR of literals.

1. Eliminate ↔: replace `A ↔ B` with `(A → B) ∧ (B → A)`.
2. Eliminate →: replace `A → B` with `¬A ∨ B`.
3. Move ¬ inwards using De Morgan's laws and remove double negation (`¬¬A ≡ A`).
4. Distribute ∨ over ∧: `A ∨ (B ∧ C) ≡ (A ∨ B) ∧ (A ∨ C)`.

### Worked example: proof by resolution

KB: "If it rains, the ground is wet" (`R → W`), "If the ground is wet, the match is cancelled" (`W → C`), "It rains" (`R`). Prove C.

```text
1. ¬R ∨ W        (from R → W)
2. ¬W ∨ C        (from W → C)
3. R
4. ¬C            (negated goal, added for proof by contradiction)
5. ¬W            resolve 2 and 4
6. ¬R            resolve 1 and 5
7. empty clause  resolve 3 and 6  → contradiction, so KB ⊨ C
```

### Forward and backward chaining

Both work efficiently on **Horn clauses** (clauses with at most one positive literal), for example `A ∧ B → C`.

| Forward chaining | Backward chaining |
|---|---|
| Data-driven | Goal-driven |
| Starts from known facts, fires rules whose premises are true, adds conclusions until the goal appears | Starts from the goal, finds rules that conclude it, then tries to prove their premises |
| May derive many facts not needed for the goal | Looks only at relevant facts |
| Used in production systems and monitoring | Used in Prolog and diagnosis systems |

## First-order logic (FOL)

Propositional logic cannot say "all students" or "some student" compactly. **First-order (predicate) logic** adds objects, relations and quantifiers.

- **Constants**: Ram, Delhi, Python
- **Variables**: x, y
- **Predicates**: `Student(x)`, `Likes(x, y)`
- **Functions**: `FatherOf(x)`
- **Quantifiers**: universal ∀ ("for all") and existential ∃ ("there exists")

| English | First-order logic |
|---|---|
| Ram is a student | `Student(Ram)` |
| All students are intelligent | `∀x Student(x) → Intelligent(x)` |
| Some students like Python | `∃x Student(x) ∧ Likes(x, Python)` |
| No student is lazy | `∀x Student(x) → ¬Lazy(x)` |
| Everyone loves someone | `∀x ∃y Loves(x, y)` |

**Common mistake**: use → with ∀ and ∧ with ∃. Writing `∀x Student(x) ∧ Intelligent(x)` would mean "everything in the world is a student and is intelligent".

**Negating quantifiers**: `¬∀x P(x) ≡ ∃x ¬P(x)` and `¬∃x P(x) ≡ ∀x ¬P(x)`.

### Inference in FOL

- **Universal instantiation**: from `∀x P(x)`, infer `P(Ram)` for any constant.
- **Existential instantiation**: from `∃x P(x)`, infer `P(K)` for a new constant K (a Skolem constant).
- **Unification**: finding a substitution θ that makes two expressions identical. `UNIFY(Knows(Ram, x), Knows(y, Sita)) = {y/Ram, x/Sita}`.
- **Generalized Modus Ponens**: from `∀x Man(x) → Mortal(x)` and `Man(Socrates)`, with θ = {x/Socrates}, infer `Mortal(Socrates)`.
- Resolution in FOL needs the sentences in CNF, which requires removing existential quantifiers by **Skolemization**.

## Uncertainty and probability

Logic needs facts to be certainly true or false, but real agents face **uncertainty** because of partial observability, noisy sensors, too many exceptions to list (laziness) and incomplete knowledge (ignorance). **Probability** gives a way to summarise this uncertainty.

- `0 ≤ P(A) ≤ 1` and `P(¬A) = 1 − P(A)`
- Conditional probability: `P(A | B) = P(A ∧ B) / P(B)`
- Product rule: `P(A ∧ B) = P(A | B) · P(B)`
- Independence: A and B are independent if `P(A ∧ B) = P(A) · P(B)`
- **Bayes' theorem**: `P(A | B) = P(B | A) · P(A) / P(B)`

### Worked example: Bayes' theorem

A disease affects 1% of people. A test detects it in 90% of sick people, and wrongly gives a positive result for 5% of healthy people. A person tests positive. What is the chance they have the disease?

```text
P(D) = 0.01        P(+ | D) = 0.90        P(+ | ¬D) = 0.05
P(+) = 0.90 × 0.01 + 0.05 × 0.99 = 0.009 + 0.0495 = 0.0585
P(D | +) = 0.009 / 0.0585 ≈ 0.154
```

The answer is only about **15.4%**, because the disease is rare and most positive results come from the large healthy group.

### Bayesian networks

A **Bayesian network** is a **directed acyclic graph (DAG)**: each node is a random variable, an edge X → Y means X directly influences Y, and each node has a **conditional probability table (CPT)** giving `P(X | Parents(X))`. The full joint probability is the product of these local probabilities:

`P(x1, ..., xn) = Π P(xi | Parents(Xi))`

Example: Burglary → Alarm ← Earthquake, Alarm → JohnCalls, Alarm → MaryCalls. With assumed CPT values `P(J | A) = 0.9`, `P(M | A) = 0.7`, `P(A | ¬B, ¬E) = 0.001`, `P(¬B) = 0.999`, `P(¬E) = 0.998`, the probability that both call and the alarm rings with no burglary or earthquake is `0.9 × 0.7 × 0.001 × 0.999 × 0.998 ≈ 0.000628`.

## Introduction to neural networks

An **artificial neuron** takes inputs x1 ... xn, multiplies them by **weights** w1 ... wn, adds a **bias** b and passes the sum through an **activation function**:

`z = w1·x1 + w2·x2 + ... + wn·xn + b` and `y = f(z)`

### Perceptron

The **perceptron** uses a step activation: output 1 if z ≥ 0, else 0. It is a linear binary classifier.

Worked example, AND gate with `w1 = 1`, `w2 = 1`, `b = −1.5`:

| x1 | x2 | z = x1 + x2 − 1.5 | Output |
|---|---|---|---|
| 0 | 0 | −1.5 | 0 |
| 0 | 1 | −0.5 | 0 |
| 1 | 0 | −0.5 | 0 |
| 1 | 1 | 0.5 | 1 |

**Perceptron learning rule**: `wi = wi + η·(t − y)·xi` and `b = b + η·(t − y)`, where t is the target, y the output and η the learning rate. It converges if the data is **linearly separable**. A single perceptron **cannot learn XOR**, because no straight line separates XOR's classes. This needs a **multi-layer perceptron (MLP)** with at least one hidden layer.

### Activation functions

| Function | Formula | Output range |
|---|---|---|
| Step | 1 if z ≥ 0, else 0 | 0 or 1 |
| Sigmoid | `1 / (1 + e^(−z))` | 0 to 1 |
| tanh | `(e^z − e^(−z)) / (e^z + e^(−z))` | −1 to 1 |
| ReLU | `max(0, z)` | 0 to ∞ |

An MLP is trained by a **forward pass** (compute the output), a **loss** (measure the error), **backpropagation** (use the chain rule to find each weight's gradient) and **gradient descent** (update the weights). Networks with many hidden layers are called **deep learning**.

## Quick revision

- A KB stores sentences; TELL adds knowledge, ASK queries it through inference.
- `P → Q` is false only when P is true and Q is false; `P → Q ≡ ¬P ∨ Q`.
- Resolution proof: convert to CNF, add the negated goal, derive the empty clause.
- Forward chaining is data-driven; backward chaining is goal-driven.
- In FOL, use → with ∀ and ∧ with ∃.
- Bayes: `P(A | B) = P(B | A) · P(A) / P(B)`.
- A Bayesian network is a DAG with a CPT at each node.
- A single perceptron cannot solve XOR; an MLP with a hidden layer can.

## Important exam questions

1. What is a knowledge-based agent? Compare semantic networks, frames and production rules.
2. Explain propositional logic syntax and semantics with a truth table.
3. Convert a given sentence to CNF and prove a goal using resolution.
4. Differentiate between forward chaining and backward chaining with an example.
5. Translate English sentences into first-order logic. Explain unification with an example.
6. Why is probability needed in AI? State Bayes' theorem and solve a numerical problem.
7. What is a Bayesian network? How is the joint probability computed from it?
8. Explain the perceptron and its learning rule. Why can it not learn XOR?
