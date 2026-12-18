---
title: OS Unit 1: Processes, Threads and CPU Scheduling
type: notes
description: OS basics, process states, PCB and context switching, fork(), threads and multithreading models, and CPU scheduling algorithms with solved Gantt charts.
---
An **operating system (OS)** is the software layer between users and the hardware. It manages the CPU, memory, files and devices so that many programs can run safely and efficiently. This unit explains processes and threads, and how the OS decides which process gets the CPU next.

## Operating system basics

The main functions of an OS are process management, memory management, file management, I/O and device management, protection and security, and providing a user interface.

| Type | Key idea |
|---|---|
| Batch | Jobs with similar needs are grouped and run without user interaction |
| Multiprogramming | Several jobs are kept in memory; when one waits for I/O, the CPU runs another |
| Time-sharing (multitasking) | The CPU switches between jobs so quickly that every user gets a fast response |
| Real-time | Results must be produced within strict deadlines (hard or soft real-time) |
| Distributed | Many networked computers work together as one system |

- **Kernel**: the core part of the OS that always stays in memory.
- **Dual-mode operation**: the CPU runs in **user mode** or **kernel mode**, tracked by a mode bit. Privileged instructions can run only in kernel mode.
- **System call**: the interface through which a program asks the kernel for a service, such as `fork()`, `open()`, `read()` and `write()`.

## Process concept

A **process** is a program in execution. A program is passive (a file on disk); a process is active, with a program counter, registers and its own memory. A process in memory has a **text** section (code), a **data** section (global variables), a **heap** (dynamically allocated memory) and a **stack** (function parameters, return addresses and local variables).

### Process states

```text
  new --admitted--> ready --dispatch--> running --exit--> terminated
                     ^  ^                |   |
                     |  +--interrupt-----+   |
                     |                       | I/O or event wait
                     |                       v
                     +--I/O or event done-- waiting
```

- **New**: the process is being created.
- **Ready**: waiting to be given the CPU.
- **Running**: instructions are being executed. Only one process runs on each CPU core at a time.
- **Waiting (blocked)**: waiting for an event such as I/O completion.
- **Terminated**: finished execution.

### Process control block (PCB)

The OS represents each process by a **PCB** that stores the process ID, process state, program counter, CPU registers, CPU-scheduling information (priority, queue pointers), memory-management information (base and limit registers or page tables), accounting information and I/O status information (open files, allocated devices).

### Context switch

When the CPU moves from one process to another, the OS saves the state of the old process in its PCB and loads the saved state of the new one. This is a **context switch**. It is pure overhead, because no useful work is done while switching.

### Schedulers

- **Long-term scheduler (job scheduler)**: chooses which jobs are brought into memory; it controls the **degree of multiprogramming**.
- **Short-term scheduler (CPU scheduler)**: chooses which ready process runs next; it runs very frequently.
- **Medium-term scheduler**: swaps processes out of memory and back in to reduce the load.
- The **dispatcher** hands the CPU to the process chosen by the short-term scheduler; the time it takes is the **dispatch latency**.

### Process creation with fork()

```c
#include <stdio.h>
#include <unistd.h>

int main(void) {
    pid_t pid = fork();                 /* creates a copy of this process */
    if (pid < 0)
        printf("fork failed\n");
    else if (pid == 0)
        printf("Child process\n");      /* fork() returns 0 in the child */
    else
        printf("Parent process\n");     /* and the child's PID in the parent */
    return 0;
}
```

If a program calls `fork()` n times in a row (with no conditions), it ends up with **2ⁿ processes**, of which 2ⁿ - 1 are newly created children. For example, three fork() calls followed by `printf("hello")` print hello 8 times.

Processes cooperate through **inter-process communication (IPC)**, using either **shared memory** or **message passing**.

## Threads

A **thread** is the basic unit of CPU utilisation. Threads of the same process share its code, data and open files, but each thread has its own **thread ID, program counter, register set and stack**.

| Process | Thread |
|---|---|
| Heavyweight; has its own address space | Lightweight; shares the address space of its process |
| Creation and context switching are slow | Creation and switching are fast |
| Communication needs IPC | Threads communicate easily through shared memory |
| A crash in one process does not affect others | A faulty thread can crash the whole process |

**Benefits of multithreading:** responsiveness, resource sharing, economy and scalability on multicore processors.

**User-level threads** are managed by a thread library without kernel support; **kernel-level threads** are managed directly by the OS. They are mapped using these models:

- **Many-to-one**: many user threads on one kernel thread; one blocking system call blocks all of them, and they cannot run in parallel.
- **One-to-one**: each user thread gets its own kernel thread (used by Linux and Windows); more concurrency, but more overhead.
- **Many-to-many**: many user threads are multiplexed onto a smaller or equal number of kernel threads.

## CPU scheduling

### Basic terms

- **Non-preemptive** scheduling lets a process keep the CPU until it finishes or waits; **preemptive** scheduling can take the CPU away, for example when a time slice ends.
- **Arrival time (AT)**, **burst time (BT)** and **completion time (CT)**.
- **Turnaround time (TAT) = CT - AT**
- **Waiting time (WT) = TAT - BT**
- **Response time = time of first run - AT**

A good algorithm maximises CPU utilisation and throughput, and minimises turnaround, waiting and response time.

### Scheduling algorithms

| Algorithm | Type | Notes |
|---|---|---|
| FCFS (First Come, First Served) | Non-preemptive | Simple; suffers from the **convoy effect** (short jobs wait behind a long one) |
| SJF (Shortest Job First) | Non-preemptive | Gives the minimum average waiting time, but burst times must be predicted |
| SRTF (Shortest Remaining Time First) | Preemptive | The preemptive version of SJF |
| Priority | Either | The highest-priority process runs first; low-priority processes may **starve**, which **aging** fixes |
| Round Robin (RR) | Preemptive | Each process runs for at most one **time quantum** at a time; good for time-sharing |
| Multilevel queue | Either | Separate queues (system, interactive, batch), each with its own algorithm |
| Multilevel feedback queue | Preemptive | Processes move between queues based on their CPU usage |

### Solved example

| Process | Arrival time | Burst time |
|---|---|---|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 8 |
| P4 | 3 | 6 |

**FCFS**

```text
| P1  | P2  | P3        | P4      |
0     5     8           16        22
```

| Process | CT | TAT = CT - AT | WT = TAT - BT |
|---|---|---|---|
| P1 | 5 | 5 | 0 |
| P2 | 8 | 7 | 4 |
| P3 | 16 | 14 | 6 |
| P4 | 22 | 19 | 13 |

Average TAT = 45 / 4 = 11.25; average WT = 23 / 4 = 5.75.

**SJF (non-preemptive)**: at time 0 only P1 has arrived, so it runs first. At time 5 the shortest waiting job is P2 (3), then P4 (6), then P3 (8).

```text
| P1  | P2  | P4      | P3        |
0     5     8         14          22
```

TAT: P1 = 5, P2 = 7, P3 = 20, P4 = 11. WT: P1 = 0, P2 = 4, P3 = 12, P4 = 5. Average WT = 21 / 4 = 5.25.

**SRTF (preemptive)**: at time 1, P2 (burst 3) is shorter than P1's remaining 4, so P1 is preempted.

```text
| P1 | P2   | P1    | P4      | P3        |
0    1      4       8         14          22
```

TAT: P1 = 8, P2 = 3, P3 = 20, P4 = 11. WT: P1 = 3, P2 = 0, P3 = 12, P4 = 5. Average WT = 20 / 4 = 5.0.

**Round Robin (time quantum = 2)**: a process whose quantum expires goes to the back of the ready queue, behind any process that arrived at the same moment.

```text
| P1 | P2 | P3 | P1 | P4 | P2 | P3 | P1 | P4 | P3 | P4 | P3 |
0    2    4    6    8    10   11   13   14   16   18   20   22
```

| Process | CT | TAT | WT |
|---|---|---|---|
| P1 | 14 | 14 | 9 |
| P2 | 11 | 10 | 7 |
| P3 | 22 | 20 | 12 |
| P4 | 20 | 17 | 11 |

Average TAT = 61 / 4 = 15.25; average WT = 39 / 4 = 9.75.

SRTF gives the lowest average waiting time, as theory predicts. RR has a higher average waiting time but gives every process a quick first response. If the quantum is very large, RR behaves like FCFS; if it is very small, context-switch overhead dominates.

## Quick revision

- A process is a program in execution; its PCB stores everything the OS needs to resume it.
- The five process states are new, ready, running, waiting and terminated.
- n consecutive fork() calls create 2ⁿ processes in total.
- Threads share code, data and files but have their own stack, registers and program counter.
- TAT = CT - AT and WT = TAT - BT.
- SJF gives the minimum average waiting time; priority scheduling needs aging to prevent starvation.
- Round Robin with a huge quantum behaves like FCFS.

## Important exam questions

1. What is an operating system? Explain its functions and the main types of operating systems.
2. Draw and explain the process state diagram.
3. What is a PCB? What information does it hold? Explain context switching.
4. Differentiate between long-term, short-term and medium-term schedulers.
5. Compare processes and threads, and explain the multithreading models.
6. For P1 (AT 0, BT 8), P2 (AT 1, BT 4), P3 (AT 2, BT 9), P4 (AT 3, BT 5), draw Gantt charts and find the average waiting time for FCFS, SRTF and RR (quantum 2).
7. Explain priority scheduling. What is starvation and how does aging solve it?
8. Explain the multilevel feedback queue scheduling algorithm.
