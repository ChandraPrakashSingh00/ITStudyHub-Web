---
title: DSA Unit 1: Complexity, Arrays, Linked Lists, Stacks and Queues
type: notes
description: Algorithm analysis with Big-O notation, arrays and address calculation, linked lists, stacks with expression conversion, and types of queues.
---
This unit builds the base for the whole subject. You will learn how to measure the efficiency of an algorithm and then study the four basic linear data structures: arrays, linked lists, stacks and queues. Almost every exam paper has questions on complexity, linked-list operations and infix-to-postfix conversion from this unit.

## Algorithms and their analysis

An **algorithm** is a finite sequence of well-defined steps that solves a problem. A good algorithm has these properties:

- **Input**: zero or more inputs are supplied.
- **Output**: at least one output is produced.
- **Definiteness**: every step is clear and unambiguous.
- **Finiteness**: it stops after a finite number of steps.
- **Effectiveness**: every step is simple enough to be carried out.

### Time and space complexity

- **Time complexity** is the amount of time an algorithm takes as a function of the input size n. We count basic operations, not seconds.
- **Space complexity** is the extra memory the algorithm needs as a function of n.

We usually study the **worst case** (the maximum number of steps for any input of size n), because it gives a guarantee. The **best case** and **average case** are also used. For linear search, the best case is O(1) (key at the first position) and the worst case is O(n) (key at the end or not present).

### Asymptotic notations

| Notation | Meaning | Read as |
|---|---|---|
| **Big-O**, O(g(n)) | Upper bound: f(n) ≤ c·g(n) for all n ≥ n₀ | "grows at most as fast as" |
| **Omega**, Ω(g(n)) | Lower bound: f(n) ≥ c·g(n) for all n ≥ n₀ | "grows at least as fast as" |
| **Theta**, Θ(g(n)) | Tight bound: both O and Ω hold | "grows exactly as fast as" |

Example: f(n) = 3n² + 5n + 2 is O(n²), because 3n² + 5n + 2 ≤ 10n² for all n ≥ 1. It is also Ω(n²), so it is Θ(n²).

Common growth rates, from slowest-growing (best) to fastest-growing (worst):

```text
O(1) < O(log n) < O(n) < O(n log n) < O(n²) < O(n³) < O(2ⁿ) < O(n!)
```

### Counting steps in loops

```c
// 1. Single loop: runs n times -> O(n)
for (i = 0; i < n; i++)
    sum += a[i];

// 2. Nested loops: n * n iterations -> O(n²)
for (i = 0; i < n; i++)
    for (j = 0; j < n; j++)
        count++;

// 3. Doubling loop: i = 1, 2, 4, 8, ... -> about log₂ n iterations -> O(log n)
for (i = 1; i < n; i = i * 2)
    count++;
```

Rules of thumb: drop constants and lower-order terms; consecutive blocks add (O(n) + O(n²) = O(n²)); nested blocks multiply.

## Arrays

An **array** is a collection of elements of the same type stored in **contiguous** memory locations. Each element is reached by its index, so access takes O(1) time.

### Address calculation

For a 1-D array with base address B and element size w (0-based index):

```text
Address of A[i] = B + i × w
```

For a 2-D array with R rows and C columns:

```text
Row-major order:    Address of A[i][j] = B + (i × C + j) × w
Column-major order: Address of A[i][j] = B + (j × R + i) × w
```

**Worked example.** int A[3][4], base address 2000, w = 2 bytes. Find the address of A[2][1].

```text
Row-major:    2000 + (2 × 4 + 1) × 2 = 2000 + 18 = 2018
Column-major: 2000 + (1 × 3 + 2) × 2 = 2000 + 10 = 2010
```

C stores arrays in row-major order; Fortran uses column-major order.

### Operations on arrays

| Operation | Time |
|---|---|
| Access by index | O(1) |
| Linear search | O(n) |
| Binary search (sorted array) | O(log n) |
| Insert or delete at the end | O(1) |
| Insert or delete at position k | O(n), elements must shift |

The main drawback is the **fixed size**: a static array cannot grow, and inserting in the middle is costly.

## Linked lists

A **linked list** is a chain of **nodes**. Each node stores data and a pointer to the next node. Nodes can be anywhere in memory, so the list can grow and shrink at run time.

```c
struct Node {
    int data;
    struct Node *next;
};
```

### Types

- **Singly linked list**: each node points to the next; the last node points to NULL.
- **Doubly linked list**: each node has `prev` and `next` pointers, so you can move both ways and delete a given node in O(1).
- **Circular linked list**: the last node points back to the first node. Useful for round-robin scheduling.

```text
Singly:   head -> [10|*] -> [20|*] -> [30|NULL]

Circular: head -> [10|*] -> [20|*] -> [30|*] --+
                    ^                          |
                    +--------------------------+
```

### Insertion at the beginning and reversal

```c
struct Node* insertFront(struct Node *head, int x) {
    struct Node *n = malloc(sizeof(struct Node));
    n->data = x;
    n->next = head;      // new node points to the old first node
    return n;            // new node becomes the head
}

struct Node* reverse(struct Node *head) {
    struct Node *prev = NULL, *cur = head, *next;
    while (cur != NULL) {
        next = cur->next;    // save the rest of the list
        cur->next = prev;    // reverse the link
        prev = cur;
        cur = next;
    }
    return prev;             // prev is the new head
}
```

| Operation (singly linked list with a head pointer) | Time |
|---|---|
| Insert or delete at the beginning | O(1) |
| Insert at the end (no tail pointer) | O(n) |
| Search for a value | O(n) |
| Access the k-th element | O(k) |

Linked lists have no wasted capacity and cheap insertion, but they need extra memory for pointers and allow only sequential access.

## Stacks

A **stack** is a linear structure that follows **LIFO** (Last In, First Out). Insertion (**push**) and deletion (**pop**) happen at one end called the **top**. Pushing onto a full array stack causes **overflow**; popping from an empty stack causes **underflow**.

```c
#define MAX 100
int stack[MAX], top = -1;

void push(int x) {
    if (top == MAX - 1) { printf("Overflow\n"); return; }
    stack[++top] = x;
}

int pop(void) {
    if (top == -1) { printf("Underflow\n"); return -1; }
    return stack[top--];
}
```

**Applications:** function calls and recursion, undo in editors, the browser back button, checking balanced parentheses, and converting and evaluating expressions.

### Infix to postfix conversion

In **postfix** (Reverse Polish) notation the operator comes after its operands, so no brackets are needed. Rules: operands go straight to the output; an incoming operator first pops every operator of higher or equal precedence (for left-associative operators); `(` is pushed; `)` pops everything up to the matching `(`. At the end, pop all remaining operators.

**Example:** convert A + B * C - D / E.

```text
Symbol  Stack   Output
A               A
+       +       A
B       +       A B
*       + *     A B
C       + *     A B C
-       -       A B C * +        (* and + popped, then - pushed)
D       -       A B C * + D
/       - /     A B C * + D
E       - /     A B C * + D E
end             A B C * + D E / -
```

Postfix: **A B C * + D E / -**

### Evaluating a postfix expression

Scan from left to right: push operands; for an operator, pop two values, apply the operator (the second value popped is the left operand) and push the result.

**Example:** 5 3 2 * + 4 -

```text
push 5, push 3, push 2       stack: 5 3 2
*  ->  3 * 2 = 6             stack: 5 6
+  ->  5 + 6 = 11            stack: 11
push 4                       stack: 11 4
-  ->  11 - 4 = 7            stack: 7      Result = 7
```

## Queues

A **queue** follows **FIFO** (First In, First Out). Elements are added at the **rear** (**enqueue**) and removed from the **front** (**dequeue**).

In a simple array queue, the slots freed by dequeue are never reused, so the queue can report "full" while the front slots are empty. A **circular queue** fixes this by wrapping the indices around with the modulo operator.

```c
#define SIZE 5
int q[SIZE], front = -1, rear = -1;

void enqueue(int x) {
    if ((rear + 1) % SIZE == front) { printf("Queue full\n"); return; }
    if (front == -1) front = 0;
    rear = (rear + 1) % SIZE;
    q[rear] = x;
}

int dequeue(void) {
    if (front == -1) { printf("Queue empty\n"); return -1; }
    int x = q[front];
    if (front == rear) front = rear = -1;      // last element removed
    else front = (front + 1) % SIZE;
    return x;
}
```

### Types of queues

| Type | Description |
|---|---|
| Simple (linear) queue | Insert at the rear, delete at the front |
| Circular queue | The last position is connected to the first, so space is reused |
| Deque (double-ended queue) | Insert and delete at both ends; can be input-restricted or output-restricted |
| Priority queue | The element with the highest priority is removed first; usually built with a heap |

**Applications:** CPU and printer scheduling, buffers for keyboards and network packets, and breadth-first search.

## Quick revision

- Big-O gives an upper bound, Omega a lower bound and Theta a tight bound.
- A loop whose counter doubles each time runs about log₂ n times.
- Row-major address of A[i][j] = B + (i × C + j) × w.
- A linked list gives O(1) insertion at the head but O(n) access by position.
- A stack is LIFO; push and pop are O(1).
- The postfix form of A + B * C - D / E is A B C * + D E / -.
- A circular queue is full when (rear + 1) % SIZE == front.

## Important exam questions

1. Define time and space complexity. Explain Big-O, Omega and Theta notations with examples.
2. Derive the address formula for a 2-D array in row-major and column-major order and solve an example.
3. Write C functions to insert a node at the beginning, at the end and after a given node of a singly linked list.
4. Compare singly, doubly and circular linked lists with diagrams.
5. Convert (A + B) * (C - D) / E into postfix using a stack, showing every step.
6. Evaluate the postfix expression 6 2 3 + - 3 8 2 / + * and show the stack after each symbol.
7. What is a circular queue? Why is it better than a linear queue? Write its enqueue and dequeue operations.
8. Explain the deque and the priority queue with applications.
