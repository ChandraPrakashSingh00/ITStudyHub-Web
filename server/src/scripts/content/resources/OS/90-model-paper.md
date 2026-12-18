---
title: Operating Systems model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. What is a system call? Give two examples.
2. Differentiate between a program and a process.
3. What is a process control block (PCB)?
4. What is the convoy effect in FCFS scheduling?
5. Define race condition and critical section.
6. A counting semaphore S is initialised to 7. After 20 wait (P) and 15 signal (V) operations, what is the value of S?
7. State the four necessary conditions for a deadlock.
8. Differentiate between internal and external fragmentation.
9. What is Belady's anomaly?
10. What is thrashing?

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Draw the process state diagram and explain each state and transition.
2. Differentiate between user-level and kernel-level threads. Explain the many-to-one, one-to-one and many-to-many models.
3. Explain Peterson's solution to the critical-section problem and show that it satisfies mutual exclusion, progress and bounded waiting.
4. Explain the dining-philosophers problem. How can deadlock be avoided in it?
5. Explain paging with a neat diagram. How does a TLB reduce the effective memory access time?
6. Compare contiguous, linked and indexed file allocation methods.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. Consider the processes below (a lower priority number means a higher priority).

   | Process | Arrival time | Burst time | Priority |
   |---|---|---|---|
   | P1 | 0 | 8 | 3 |
   | P2 | 1 | 4 | 1 |
   | P3 | 2 | 9 | 4 |
   | P4 | 3 | 5 | 2 |

   Draw the Gantt charts and find the average waiting time and average turnaround time for (a) FCFS, (b) SRTF and (c) non-preemptive priority scheduling. (10)
2. A system has five processes P0 to P4 and four resource types A, B, C, D. Allocation: P0 (0, 0, 1, 2), P1 (1, 0, 0, 0), P2 (1, 3, 5, 4), P3 (0, 6, 3, 2), P4 (0, 0, 1, 4). Max: P0 (0, 0, 1, 2), P1 (1, 7, 5, 0), P2 (2, 3, 5, 6), P3 (0, 6, 5, 2), P4 (0, 6, 5, 6). Available: (1, 5, 2, 0).

   (a) Find the Need matrix. (2)

   (b) Is the system in a safe state? If yes, give a safe sequence. (5)

   (c) If P1 requests (0, 4, 2, 0), can the request be granted immediately? (3)
3. (a) For the reference string 7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1 and 3 frames, find the number of page faults using FIFO, LRU and Optimal page replacement. (7)

   (b) Explain the steps taken by the OS to handle a page fault. (3)
4. A disk has cylinders 0 to 199 and the head is at cylinder 50, moving towards higher cylinder numbers. The request queue is 82, 170, 43, 140, 24, 16, 190. Find the total head movement for (a) FCFS, (b) SSTF, (c) SCAN, (d) C-SCAN and (e) LOOK. Which algorithm performs best here? (10)
5. (a) Solve the producer-consumer problem using semaphores and explain the role of each semaphore. (5)

   (b) Explain deadlock detection with a wait-for graph and the methods of recovering from a deadlock. (5)

## Answer hints for Section A

1. The interface through which a user program requests a service from the kernel. Examples: fork(), open(), read(), write(), exit().
2. A program is a passive set of instructions stored on disk; a process is a program in execution with its own program counter, registers, stack and memory.
3. A data structure the OS keeps for every process, holding its PID, state, program counter, registers, scheduling, memory-management, accounting and I/O information.
4. Short processes wait behind one long CPU-bound process in FCFS, which increases the average waiting time and lowers device utilisation.
5. A race condition occurs when the result depends on the order of access to shared data; the critical section is the code that accesses that shared data.
6. S = 7 - 20 + 15 = 2.
7. Mutual exclusion, hold and wait, no preemption and circular wait, all holding at the same time.
8. Internal fragmentation is wasted space inside an allocated block; external fragmentation is free memory split into small non-contiguous holes that cannot satisfy a request.
9. With FIFO page replacement, increasing the number of frames can increase the number of page faults (for 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5: 9 faults with 3 frames, 10 with 4).
10. A state where a process spends more time swapping pages in and out than executing, because it does not have enough frames for its working set.
