---
title: DBMS Unit 2: SQL
type: notes
description: SQL command types, constraints, filtering, aggregate functions with GROUP BY and HAVING, joins, subqueries, set operations, views and transaction control.
---
**SQL (Structured Query Language)** is the standard language for relational databases. It is declarative: you describe what data you want, and the DBMS works out how to get it. This unit covers the SQL you need for exams and lab work, using one small example database throughout.

## Types of SQL commands

| Category | Purpose | Commands |
|---|---|---|
| DDL (Data Definition Language) | Define or change structure | CREATE, ALTER, DROP, TRUNCATE, RENAME |
| DML (Data Manipulation Language) | Work with rows | SELECT, INSERT, UPDATE, DELETE |
| DCL (Data Control Language) | Permissions | GRANT, REVOKE |
| TCL (Transaction Control Language) | Manage transactions | COMMIT, ROLLBACK, SAVEPOINT |

Some books list SELECT separately as DQL (Data Query Language).

## Creating tables with constraints

```sql
CREATE TABLE department (
    dept_id    INT PRIMARY KEY,
    dept_name  VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE employee (
    emp_id      INT PRIMARY KEY,
    name        VARCHAR(50) NOT NULL,
    salary      DECIMAL(10, 2) CHECK (salary > 0),
    dept_id     INT,
    manager_id  INT,
    FOREIGN KEY (dept_id) REFERENCES department(dept_id),
    FOREIGN KEY (manager_id) REFERENCES employee(emp_id)
);
```

- **NOT NULL**: the column must have a value.
- **UNIQUE**: no two rows may have the same value (NULLs are usually allowed).
- **PRIMARY KEY**: NOT NULL + UNIQUE; only one per table.
- **FOREIGN KEY**: the value must exist in the referenced table. Options such as `ON DELETE CASCADE` or `ON DELETE SET NULL` decide what happens when the parent row is deleted.
- **CHECK**: the value must satisfy a condition.
- **DEFAULT**: the value used when none is given, for example `city VARCHAR(30) DEFAULT 'Pune'`.

Changing rows and structure:

```sql
INSERT INTO department VALUES (10, 'Sales'), (20, 'IT'), (30, 'HR');
UPDATE employee SET salary = salary * 1.10 WHERE dept_id = 20;
DELETE FROM employee WHERE emp_id = 4;
ALTER TABLE employee ADD email VARCHAR(100);
```

### Sample data used below

**department**

| dept_id | dept_name |
|---|---|
| 10 | Sales |
| 20 | IT |
| 30 | HR |

**employee**

| emp_id | name | salary | dept_id | manager_id |
|---|---|---|---|---|
| 1 | Asha | 50000 | 10 | NULL |
| 2 | Ravi | 40000 | 10 | 1 |
| 3 | Meena | 65000 | 20 | 1 |
| 4 | Karan | 30000 | NULL | 3 |

## Basic queries

```sql
SELECT name, salary
FROM employee
WHERE salary >= 40000
ORDER BY salary DESC;
-- Meena 65000, Asha 50000, Ravi 40000
```

Useful operators:

- `BETWEEN 30000 AND 50000`: inclusive range.
- `IN (10, 20)`: matches any value in the list.
- `LIKE 'A%'`: starts with A (`%` = any number of characters, `_` = exactly one character). `name LIKE '_a%'` returns Ravi and Karan (second letter a).
- `IS NULL` / `IS NOT NULL`: the only correct way to test for NULL. `dept_id = NULL` never matches anything.
- `DISTINCT` removes duplicate rows; `AS` gives a column or table an alias.

### Handling NULL values

NULL means a value is missing or unknown; it is not zero and not an empty string. Any arithmetic with NULL gives NULL, and any comparison with NULL gives **UNKNOWN**, so SQL uses **three-valued logic** (TRUE, FALSE, UNKNOWN). A WHERE clause keeps a row only when its condition is TRUE, which is why Karan never appears in a query that filters on dept_id with `=` or `<>`. Use `COALESCE(dept_id, 0)` to replace NULL with a default value when displaying or calculating.

## Aggregate functions and grouping

The aggregate functions are **COUNT, SUM, AVG, MIN and MAX**. They ignore NULL values, except `COUNT(*)`, which counts rows.

```sql
SELECT COUNT(*), COUNT(dept_id), AVG(salary) FROM employee;
-- 4, 3, 46250
```

**GROUP BY** forms groups of rows with the same value, and **HAVING** filters those groups:

```sql
SELECT dept_id, COUNT(*) AS emp_count, AVG(salary) AS avg_salary
FROM employee
WHERE dept_id IS NOT NULL
GROUP BY dept_id
HAVING COUNT(*) > 1;
-- dept_id 10, emp_count 2, avg_salary 45000
```

**WHERE** filters rows before grouping and cannot use aggregates; **HAVING** filters groups after grouping. The logical order in which a query is processed is:

```text
FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY
```

## Joins

A **join** combines rows from two tables using a related column.

```sql
SELECT e.name, d.dept_name
FROM employee e
INNER JOIN department d ON e.dept_id = d.dept_id;
-- Asha Sales, Ravi Sales, Meena IT
```

| Join | Returns | Rows for our data |
|---|---|---|
| INNER JOIN | Only matching rows | 3 |
| LEFT OUTER JOIN | All employees; NULL where there is no department | 4 (adds Karan, NULL) |
| RIGHT OUTER JOIN | All departments; NULL where there is no employee | 4 (adds NULL, HR) |
| FULL OUTER JOIN | All rows from both sides | 5 |
| CROSS JOIN | Cartesian product | 4 × 3 = 12 |

MySQL has no FULL OUTER JOIN; you get the same result with a LEFT JOIN `UNION` a RIGHT JOIN.

- **Equi join**: join condition uses `=`. **Theta join**: any comparison operator.
- **Natural join**: joins automatically on all columns with the same name and shows each such column once.
- **Self join**: a table joined with itself, for example to find each employee's manager:

```sql
SELECT e.name AS employee, m.name AS manager
FROM employee e
JOIN employee m ON e.manager_id = m.emp_id;
-- Ravi Asha, Meena Asha, Karan Meena
```

## Subqueries

A **subquery** is a query inside another query.

```sql
-- 1. Employees earning more than the average salary (46250)
SELECT name FROM employee
WHERE salary > (SELECT AVG(salary) FROM employee);
-- Asha, Meena

-- 2. Second highest salary
SELECT MAX(salary) FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);
-- 50000

-- 3. Multi-row subquery with IN
SELECT name FROM employee
WHERE dept_id IN (SELECT dept_id FROM department WHERE dept_name = 'Sales');
-- Asha, Ravi
```

With multi-row subqueries, `> ALL (...)` means greater than every value returned, and `> ANY (...)` means greater than at least one.

A **correlated subquery** refers to a column of the outer query, so it is evaluated once for each outer row:

```sql
-- Employees earning more than the average of their own department
SELECT name FROM employee e
WHERE salary > (SELECT AVG(salary) FROM employee
                WHERE dept_id = e.dept_id);
-- Asha (Sales average is 45000; Meena equals the IT average, so she is not included)
```

**EXISTS** is true when the subquery returns at least one row:

```sql
SELECT dept_name FROM department d
WHERE EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.dept_id);
-- Sales, IT
```

## Set operations

| Operator | Result |
|---|---|
| UNION | Rows from both queries, duplicates removed |
| UNION ALL | Rows from both queries, duplicates kept (faster) |
| INTERSECT | Rows present in both queries |
| EXCEPT (MINUS in Oracle) | Rows in the first query but not in the second |

Both queries must return the same number of columns with compatible data types.

## Views

A **view** is a virtual table defined by a stored query. It does not store data itself; the query runs whenever the view is used.

```sql
CREATE VIEW sales_staff AS
SELECT emp_id, name, salary FROM employee WHERE dept_id = 10;

SELECT * FROM sales_staff;      -- Asha, Ravi
```

Views give **security** (users see only some columns or rows), **simplicity** (a complex join is hidden behind one name) and **logical data independence**. A view is normally updatable only if it is based on one table and has no aggregate functions, GROUP BY, DISTINCT or set operations. A **materialized view** stores the query result physically and must be refreshed.

## DCL and TCL

```sql
GRANT SELECT, INSERT ON employee TO clerk;
REVOKE INSERT ON employee FROM clerk;
```

```sql
START TRANSACTION;                                -- BEGIN in some systems
UPDATE employee SET salary = salary + 5000 WHERE emp_id = 2;
SAVEPOINT after_raise;
DELETE FROM employee WHERE emp_id = 4;
ROLLBACK TO SAVEPOINT after_raise;                -- undoes only the DELETE
COMMIT;                                           -- makes the salary change permanent
```

## Other database objects

- **Index**: `CREATE INDEX idx_emp_name ON employee(name);` speeds up searches on that column but slows down inserts and updates.
- **Trigger**: code that runs automatically before or after an INSERT, UPDATE or DELETE, for example to write an audit log.
- **Stored procedure**: a named block of SQL statements stored in the database and run with CALL or EXEC.
- **Cursor**: lets procedural code (such as PL/SQL) process a query result one row at a time.

## Quick revision

- DDL changes structure, DML changes data, DCL controls permissions, TCL controls transactions.
- A PRIMARY KEY is NOT NULL + UNIQUE, and a table has only one.
- Use IS NULL, never = NULL; aggregates ignore NULLs except COUNT(*).
- WHERE filters rows before grouping; HAVING filters groups after grouping.
- LEFT JOIN keeps all rows of the left table; INNER JOIN keeps only matches.
- A correlated subquery runs once for every row of the outer query.
- UNION removes duplicates; UNION ALL keeps them.

## Important exam questions

1. Classify SQL commands into DDL, DML, DCL and TCL with an example of each.
2. Explain the integrity constraints available in SQL with a CREATE TABLE example.
3. Explain the types of joins with examples and their outputs.
4. What is the difference between WHERE and HAVING? Write a query using GROUP BY and HAVING.
5. What is a correlated subquery? How is it different from a normal subquery?
6. Write an SQL query to find the second highest salary from an employee table.
7. What is a view? What are its advantages, and when is a view updatable?
8. Explain COMMIT, ROLLBACK and SAVEPOINT with an example.
