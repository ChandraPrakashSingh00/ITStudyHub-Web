---
title: DBMS Unit 3: Normalization, Transactions, Concurrency Control and Indexing
type: notes
description: Functional dependencies and closure, normal forms up to BCNF, ACID transactions, serializability, locking, recovery, and indexing with B+ trees.
---
A poor table design repeats the same facts and causes anomalies. This unit covers **normalization** to fix the design, **transactions** and concurrency control to keep data correct when many users work at once, and **indexes** to make queries fast.

## Functional dependencies

A **functional dependency (FD)** X → Y means: whenever two tuples agree on X, they must also agree on Y. Example: roll_no → name.

An FD is **trivial** if Y is a subset of X, such as {roll_no, name} → name; otherwise it is **non-trivial**.

### Armstrong's axioms

1. **Reflexivity**: if Y ⊆ X, then X → Y.
2. **Augmentation**: if X → Y, then XZ → YZ.
3. **Transitivity**: if X → Y and Y → Z, then X → Z.

Derived rules: **union** (X → Y and X → Z give X → YZ), **decomposition** (the reverse of union) and **pseudo-transitivity** (X → Y and WY → Z give WX → Z).

### Attribute closure and keys

The **closure X⁺** is the set of all attributes that X determines. If X⁺ contains every attribute, X is a super key; a minimal such X is a **candidate key**.

**Worked example:** R(A, B, C, D, E) with F = {A → B, B → C, CD → E}.

```text
(AD)+ : start with {A, D}
        A -> B     gives {A, B, D}
        B -> C     gives {A, B, C, D}
        CD -> E    gives {A, B, C, D, E}  = all attributes
A+ = {A, B, C}  (not all)        D+ = {D}  (not all)
```

So AD is a super key and neither A nor D alone is: **AD is a candidate key**. Since A and D never appear on the right side of any FD, every key must contain both, so AD is the only candidate key. A and D are **prime** attributes; B, C and E are **non-prime**.

## Anomalies and normalization

Consider one table holding everything about enrolments:

```text
ENROLMENT(roll_no, name, course_id, course_title, faculty_id, faculty_name, grade)
FDs:  roll_no -> name
      course_id -> course_title, faculty_id
      faculty_id -> faculty_name
      roll_no, course_id -> grade
Key:  (roll_no, course_id)
```

- **Insertion anomaly**: a new course cannot be stored until a student enrols in it.
- **Update anomaly**: a faculty name repeated in many rows must be changed in all of them, or the data becomes inconsistent.
- **Deletion anomaly**: deleting the last student of a course also deletes the course details.

**Normalization** removes these anomalies by decomposing the table step by step.

### Normal forms

| Normal form | Condition |
|---|---|
| 1NF | Every attribute value is atomic; no repeating groups |
| 2NF | 1NF, and no **partial dependency** (a non-prime attribute depending on part of a candidate key) |
| 3NF | 2NF, and no **transitive dependency** of a non-prime attribute on a key. Formally: for every non-trivial X → A, X is a super key or A is prime |
| BCNF | For every non-trivial X → Y, X is a super key |

Every BCNF relation is in 3NF, but not the reverse. The higher forms 4NF and 5NF deal with multivalued and join dependencies.

### Worked normalization

**To 2NF.** name depends only on roll_no, and course_title and faculty_id depend only on course_id. These are partial dependencies, so we split:

```text
STUDENT(roll_no, name)
COURSE(course_id, course_title, faculty_id, faculty_name)
RESULT(roll_no, course_id, grade)
```

**To 3NF.** In COURSE, course_id → faculty_id → faculty_name is a transitive dependency, so we split again:

```text
STUDENT(roll_no, name)
COURSE(course_id, course_title, faculty_id)
FACULTY(faculty_id, faculty_name)
RESULT(roll_no, course_id, grade)
```

In every table the left side of each FD is now a key, so all four tables are also in **BCNF**.

**3NF but not BCNF.** R(student, subject, teacher) with (student, subject) → teacher and teacher → subject. The candidate keys are (student, subject) and (student, teacher). teacher → subject violates BCNF because teacher is not a super key, but it satisfies 3NF because subject is prime. Decomposing into (teacher, subject) and (student, teacher) gives BCNF but loses the dependency (student, subject) → teacher.

### Properties of a good decomposition

- **Lossless join**: joining the parts gives back exactly the original table. Splitting R into R1 and R2 is lossless if R1 ∩ R2 → R1 or R1 ∩ R2 → R2.
- **Dependency preservation**: every FD can be checked within one part. 3NF can always achieve both properties; BCNF sometimes loses dependency preservation.

## Transactions

A **transaction** is a logical unit of work that reads and writes data. Transferring 500 from account A to account B is: read(A), A = A - 500, write(A), read(B), B = B + 500, write(B).

### ACID properties

- **Atomicity**: all operations happen or none do (recovery system).
- **Consistency**: the database moves from one consistent state to another (A + B is unchanged by the transfer).
- **Isolation**: concurrent transactions do not see each other's intermediate results (concurrency control).
- **Durability**: committed changes survive failures (logs and stable storage).

### Transaction states

```text
active ----> partially committed ----> committed
   |                 |
   |                 v
   +-----------> failed ----> aborted
```

## Schedules and serializability

A **schedule** is the order in which the operations of concurrent transactions run. A **serial schedule** runs them one after another: always correct, but with no concurrency. A concurrent schedule is **serializable** if its effect equals that of some serial schedule.

### Conflict serializability

Two operations **conflict** if they belong to different transactions, access the same data item, and at least one of them is a write. Build a **precedence graph** with an edge Ti → Tj whenever an operation of Ti conflicts with a later operation of Tj. A schedule is **conflict serializable if and only if this graph has no cycle**.

**Example 1:** S1 = R1(A), W1(A), R2(A), W2(A), R1(B), W1(B), R2(B), W2(B)

```text
W1(A) before R2(A)  ->  edge T1 -> T2
W1(B) before R2(B)  ->  edge T1 -> T2
Graph: T1 -> T2 only, no cycle  =>  conflict serializable, equivalent to T1 then T2
```

**Example 2:** S2 = R1(A), R2(A), W1(A), W2(A)

```text
R1(A) before W2(A)  ->  edge T1 -> T2
R2(A) before W1(A)  ->  edge T2 -> T1
Cycle T1 -> T2 -> T1  =>  not conflict serializable (T1's update is lost)
```

### Concurrency problems

- **Lost update**: one transaction's write is overwritten by another.
- **Dirty read**: reading a value written by a transaction that has not committed (and may abort).
- **Unrepeatable read**: reading the same item twice gives different values.
- **Phantom read**: re-running a query returns new rows inserted by another transaction.

A schedule is **recoverable** if each transaction commits only after every transaction it read from has committed, and **cascadeless** if transactions read only committed data.

## Concurrency control

### Lock-based protocols

- **Shared lock (S)**: for reading; many transactions can hold it at the same time.
- **Exclusive lock (X)**: for writing; only one transaction can hold it.

| Lock held \ Lock requested | S | X |
|---|---|---|
| S | Granted | Must wait |
| X | Must wait | Must wait |

**Two-phase locking (2PL)**: every transaction has a **growing phase** (it may acquire locks but not release any) and then a **shrinking phase** (it may release locks but not acquire any). 2PL guarantees conflict serializability but can still cause **deadlocks** and **cascading rollbacks**. **Strict 2PL** holds all exclusive locks until the transaction commits or aborts, which prevents cascading rollbacks.

### Timestamp ordering

Each transaction gets a unique timestamp when it starts. Conflicting operations must run in timestamp order; a transaction that would break this order is rolled back and restarted, so no transaction waits and deadlock cannot occur.

## Recovery

- **Log-based recovery**: the log stores records such as `<T start>`, `<T, X, old value, new value>` and `<T commit>`. After a crash, transactions with a commit record are **redone** and the rest are **undone**. With **deferred modification** (changes reach the database only after commit) only redo is needed; with **immediate modification** both undo and redo are needed.
- **Write-ahead logging (WAL)**: a log record must reach stable storage before the data it describes is written to disk.
- **Checkpoints** limit how much of the log must be scanned after a crash.

## Indexing

An **index** is an extra structure that speeds up searches on a **search key**, like the index at the back of a book.

- **Primary (clustering) index**: on the attribute by which the file is sorted. **Secondary index**: on any other attribute; it must be dense.
- **Dense index**: one entry for every search-key value. **Sparse index**: entries for only some values (for example, one per block); smaller, but the file must be sorted on the key.
- **Multilevel index**: an index on the index, used when the index is too large for memory.

### B-tree and B+ tree

| B-tree | B+ tree |
|---|---|
| Keys and data pointers in every node | Data pointers only in the leaf nodes |
| Each key appears once in the tree | Keys in internal nodes are repeated in the leaves |
| Leaves are not linked | Leaves are linked, so range queries are fast |

Both are balanced (all leaves at the same level), so search, insert and delete take O(log n). Most DBMSs use **B+ trees** for indexes. **Hash indexes** are faster for equality searches but cannot support range queries.

## Quick revision

- X⁺ containing all attributes means X is a super key; a minimal super key is a candidate key.
- 2NF removes partial dependencies, 3NF removes transitive dependencies, BCNF needs every determinant to be a super key.
- A decomposition into R1 and R2 is lossless if R1 ∩ R2 is a key of R1 or of R2.
- A schedule is conflict serializable if its precedence graph has no cycle.
- 2PL ensures serializability; strict 2PL also prevents cascading rollbacks.
- B+ trees keep all data pointers in linked leaves and are best for range queries.

## Important exam questions

1. Find all candidate keys of R(A, B, C, D, E) with F = {AB → C, C → D, D → E, E → A}.
2. Explain 1NF, 2NF, 3NF and BCNF with examples. Why is BCNF stricter than 3NF?
3. Explain the ACID properties using a fund-transfer example.
4. Check whether the schedule R1(X), R2(X), W1(X), R1(Y), W2(X), W1(Y) is conflict serializable.
5. Explain two-phase locking and strict two-phase locking. Can 2PL cause deadlock?
6. Explain log-based recovery with deferred and immediate database modification.
7. Compare the B-tree and the B+ tree. Why are B+ trees preferred for database indexes?
