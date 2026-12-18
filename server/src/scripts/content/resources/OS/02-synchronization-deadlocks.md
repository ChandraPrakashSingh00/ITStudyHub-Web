---
title: OS Unit 2: Process Synchronization and Deadlocks
type: notes
description: Race conditions, the critical-section problem, Peterson's solution, mutex locks, semaphores, classic synchronization problems, and deadlock handling with the Banker's algorithm.
---
When processes share data, the order in which they run can change the result. This unit explains how the OS and programmers keep shared data consistent using locks and semaphores, and what happens when processes end up waiting for each other forever: a **deadlock**.

## Race conditions

Suppose a producer runs `counter++` and a consumer runs `counter--` on a shared variable. Each statement is really three machine instructions:

```text
counter++ :  reg1 = counter        counter-- :  reg2 = counter
             reg1 = reg1 + 1                    reg2 = reg2 - 1
             counter = reg1                     counter = reg2
```

If counter = 5 and the instructions interleave (both load 5, one stores 6, the other stores 4), the final value can be 4 or 6 instead of the correct 5. A **race condition** occurs when the result depends on the order in which processes access shared data.

## The critical-section problem

A **critical section** is the part of a program that accesses shared data. Each process follows this structure:

```text
do {
    entry section        // ask permission to enter
        critical section
    exit section         // announce that it has left
        remainder section
} while (true);
```

A correct solution must satisfy three requirements:

1. **Mutual exclusion**: at most one process is in its critical section at a time.
2. **Progress**: if no process is in its critical section, the choice of the next one cannot be postponed forever, and only processes that want to enter take part in the decision.
3. **Bounded waiting**: there is a limit on how many times other processes can enter their critical sections after a process has requested entry.

### Peterson's solution (two processes)

```c
int turn;                       // whose turn it is
bool flag[2] = {false, false};  // flag[i] = true means Pi wants to enter

// Code for process Pi (the other process is Pj, j = 1 - i)
do {
    flag[i] = true;
    turn = j;                       // politely give the turn away
    while (flag[j] && turn == j)
        ;                           // busy wait
    /* critical section */
    flag[i] = false;
    /* remainder section */
} while (true);
```

Peterson's solution satisfies all three requirements. However, it is not guaranteed to work on modern processors that reorder memory operations, so real systems use hardware support.

### Hardware support and mutex locks

Modern CPUs provide **atomic instructions** such as `test_and_set()` and `compare_and_swap()`, which read and modify a memory word in one uninterruptible step. These are used to build a **mutex lock**: a process calls `acquire()` before the critical section and `release()` after it. A mutex that busy-waits is called a **spinlock**; it wastes CPU time but avoids a context switch when locks are held only briefly.

## Semaphores

A **semaphore** S is an integer variable accessed only through two atomic operations, **wait()** (also called P) and **signal()** (also called V):

```c
wait(S) {
    while (S <= 0)
        ;        // busy wait
    S--;
}

signal(S) {
    S++;
}
```

- **Binary semaphore**: takes only the values 0 and 1; works like a mutex lock.
- **Counting semaphore**: can take any non-negative value; controls access to a resource with several instances.

To avoid busy waiting, real implementations keep a **waiting queue**: a process that cannot proceed is blocked and put in the queue, and signal() wakes one blocked process. In this version the value can become negative, and its magnitude is the number of waiting processes.

**Exam-style example:** a counting semaphore starts at 10. After 6 wait (P) and 4 signal (V) operations, its value is 10 - 6 + 4 = **8**.

## Classic synchronization problems

### Bounded-buffer (producer-consumer) problem

A producer puts items into a buffer of size n and a consumer removes them. Three semaphores are used: **mutex = 1** (mutual exclusion on the buffer), **empty = n** (free slots) and **full = 0** (filled slots).

```text
Producer                          Consumer
do {                              do {
    produce an item                   wait(full);
    wait(empty);                      wait(mutex);
    wait(mutex);                      remove an item from the buffer
    add the item to the buffer        signal(mutex);
    signal(mutex);                    signal(empty);
    signal(full);                     consume the item
} while (true);                   } while (true);
```

The order of the wait() calls matters: if a producer called wait(mutex) before wait(empty) while the buffer was full, it would block while holding the mutex, and the system would deadlock.

### Readers-writers problem

Many readers may read shared data at the same time, but a writer needs exclusive access. In the first readers-writers solution, a semaphore **rw_mutex** gives writers exclusive access, an integer **read_count** counts active readers, and a semaphore **mutex** protects read_count. The first reader locks rw_mutex and the last reader releases it. In this version, writers may starve.

### Dining-philosophers problem

Five philosophers sit around a table with one chopstick between each pair. A philosopher needs both neighbouring chopsticks to eat. If each chopstick is a semaphore and every philosopher picks up the left one first, all five can pick up their left chopstick at once and wait forever for the right one: a deadlock. Remedies include:

- allow at most four philosophers at the table at a time;
- let a philosopher pick up chopsticks only if both are free (inside a critical section);
- use an asymmetric order: odd-numbered philosophers pick up the left chopstick first, even-numbered ones the right.

### Monitors

A **monitor** is a high-level language construct in which only one process can be active at a time. It contains shared data, procedures and **condition variables** with `x.wait()` and `x.signal()` operations, which makes synchronization less error-prone than using raw semaphores.

## Deadlocks

A **deadlock** is a situation in which every process in a set is waiting for an event that only another process in the set can cause. A process uses a resource in the order **request → use → release**.

### Necessary conditions (Coffman conditions)

A deadlock can arise only if all four hold at the same time:

1. **Mutual exclusion**: at least one resource is non-sharable.
2. **Hold and wait**: a process holds at least one resource while waiting for another.
3. **No preemption**: a resource cannot be taken away; it is released only voluntarily.
4. **Circular wait**: P0 waits for P1, P1 waits for P2, ..., Pn waits for P0.

### Resource-allocation graph (RAG)

A **request edge** P → R means P is waiting for R; an **assignment edge** R → P means R is held by P. If the graph has **no cycle**, there is no deadlock. If every resource has a **single instance**, a cycle means deadlock. With **multiple instances**, a cycle means deadlock is possible but not certain.

### Methods for handling deadlocks

| Method | Idea |
|---|---|
| Prevention | Make sure at least one of the four conditions can never hold |
| Avoidance | Grant a request only if the system stays in a safe state (Banker's algorithm) |
| Detection and recovery | Let deadlocks happen, detect them and recover |
| Ignore the problem | Assume deadlocks never occur (the approach used by most general-purpose OSs) |

**Prevention examples:** make resources sharable where possible (mutual exclusion); request all resources at once (hold and wait); take resources away from a waiting process (no preemption); number all resource types and request them only in increasing order (circular wait).

### Banker's algorithm (avoidance)

A state is **safe** if there is at least one order (a **safe sequence**) in which every process can get its maximum need and finish. The algorithm uses **Available**, **Max**, **Allocation** and **Need = Max - Allocation**.

**Example:** five processes and resources A (10 instances), B (5) and C (7).

```text
        Allocation   Max      Need
        A B C        A B C    A B C
P0      0 1 0        7 5 3    7 4 3
P1      2 0 0        3 2 2    1 2 2
P2      3 0 2        9 0 2    6 0 0
P3      2 1 1        2 2 2    0 1 1
P4      0 0 2        4 3 3    4 3 1

Available = (10, 5, 7) - (7, 2, 5) = (3, 3, 2)
```

Safety check, starting with Work = (3, 3, 2):

```text
P1: Need (1,2,2) <= (3,3,2)  yes   Work = (3,3,2) + (2,0,0) = (5,3,2)
P3: Need (0,1,1) <= (5,3,2)  yes   Work = (5,3,2) + (2,1,1) = (7,4,3)
P4: Need (4,3,1) <= (7,4,3)  yes   Work = (7,4,3) + (0,0,2) = (7,4,5)
P0: Need (7,4,3) <= (7,4,5)  yes   Work = (7,4,5) + (0,1,0) = (7,5,5)
P2: Need (6,0,0) <= (7,5,5)  yes   Work = (7,5,5) + (3,0,2) = (10,5,7)
```

All processes can finish, so the system is **safe** with safe sequence **P1, P3, P4, P0, P2**. When a new request arrives, the OS pretends to grant it and runs this check; it grants the request only if the new state is still safe.

### Detection and recovery

With single-instance resources, the OS looks for a cycle in the **wait-for graph** (the RAG with resource nodes removed). With multiple instances, it runs a detection algorithm similar to the safety check. To recover, it can **terminate processes** (all deadlocked ones, or one at a time until the cycle breaks) or **preempt resources**, which needs victim selection and rollback, and care to avoid starving the same victim.

## Quick revision

- A race condition happens when the result depends on the order of access to shared data.
- A critical-section solution needs mutual exclusion, progress and bounded waiting.
- wait() decrements a semaphore and may block; signal() increments it.
- Producer-consumer uses mutex = 1, empty = n and full = 0.
- Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait together.
- With single-instance resources, a cycle in the RAG means deadlock.
- Banker's algorithm avoids deadlock by keeping the system in a safe state.

## Important exam questions

1. What is a race condition? Explain the critical-section problem and its three requirements.
2. Explain Peterson's solution and show that it satisfies mutual exclusion, progress and bounded waiting.
3. What is a semaphore? Differentiate between binary and counting semaphores.
4. Solve the bounded-buffer problem using semaphores.
5. Explain the dining-philosophers problem and a deadlock-free solution.
6. State the four necessary conditions for deadlock and explain how each can be prevented.
7. Explain the Banker's algorithm with an example and find a safe sequence.
8. Explain deadlock detection using a wait-for graph and the methods of recovery.
