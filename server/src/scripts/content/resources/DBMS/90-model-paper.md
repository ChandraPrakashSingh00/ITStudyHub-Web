---
title: Database Management Systems model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. Define data independence. Name its two types.
2. What is a weak entity set? Give an example.
3. Differentiate between a super key and a candidate key.
4. What is referential integrity?
5. Write an SQL query to list the names of all employees whose name starts with the letter S from the table EMP(emp_id, name, salary, dept_id).
6. Differentiate between the WHERE and HAVING clauses.
7. What is a view in SQL? Give one advantage.
8. Define a functional dependency with an example.
9. What is a dirty read?
10. Differentiate between a dense index and a sparse index.

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain the three-schema architecture of a DBMS with a neat diagram.
2. Draw an ER diagram for a library management system with members, books, authors and book issues. Convert it into relational tables.
3. Explain the different types of joins in SQL with examples.
4. Given R(A, B, C, D) with F = {A → B, B → C, C → D}, find the candidate key, state the highest normal form R satisfies, and decompose R into 3NF.
5. Explain the ACID properties of a transaction with a suitable example.
6. Explain shared and exclusive locks and the two-phase locking protocol.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. Consider the tables EMP(emp_id, name, salary, dept_id) and DEPT(dept_id, dept_name, location). Write SQL statements to:
   - (a) create both tables with suitable primary and foreign keys; (2)
   - (b) display the average salary of each department that has more than 3 employees; (2)
   - (c) list the employees who earn more than the average salary of all employees; (2)
   - (d) list the names of departments that have no employees; (2)
   - (e) increase by 10% the salary of every employee working in a department located in Pune. (2)
2. (a) Explain the fundamental operations of relational algebra with examples. (6)

   (b) Using the schema of question 1, write relational algebra expressions to find (i) names of employees in the 'Sales' department and (ii) department names located in 'Pune'. (4)
3. (a) Explain 1NF, 2NF, 3NF and BCNF with examples. (6)

   (b) What are lossless-join decomposition and dependency preservation? Why are they important? (4)
4. (a) What is a conflict serializable schedule? Draw the precedence graph and test whether the schedule S: R1(A), R2(B), W1(A), R2(A), W2(B), R1(B), W1(B) is conflict serializable. (6)

   (b) Explain the timestamp-ordering protocol. (4)
5. (a) Explain the structure of a B+ tree. Insert the keys 1, 4, 7, 10, 17, 21, 31, 25, 19, 20 into an initially empty B+ tree of order 4 (at most 3 keys per node). (6)

   (b) Explain log-based recovery and the use of checkpoints. (4)

## Answer hints for Section A

1. Data independence is the ability to change the schema at one level without changing the schema at the next higher level. Types: physical data independence and logical data independence.
2. An entity set without a key of its own, identified using the key of an owner entity set plus a partial key. Example: DEPENDENT of EMPLOYEE.
3. A super key is any set of attributes that uniquely identifies a tuple; a candidate key is a minimal super key (no proper subset is a super key).
4. A foreign key value must either match an existing primary key value in the referenced table or be NULL.
5. `SELECT name FROM EMP WHERE name LIKE 'S%';`
6. WHERE filters individual rows before grouping and cannot use aggregate functions; HAVING filters groups after GROUP BY and can use aggregates.
7. A view is a virtual table defined by a stored SELECT query. Advantage: it hides columns for security or simplifies complex queries.
8. X → Y means tuples that agree on X must agree on Y. Example: roll_no → name.
9. Reading a value written by another transaction that has not yet committed; if that transaction aborts, the value read was never valid.
10. A dense index has an entry for every search-key value; a sparse index has entries for only some values and needs the file sorted on the search key.
