---
title: DBMS Unit 1: Introduction, ER Model and Relational Model
type: notes
description: Why we need a DBMS, three-schema architecture, data independence, the ER model and ER-to-table mapping, keys, integrity constraints and relational algebra.
---
A **database** is an organised collection of related data, and a **database management system (DBMS)** is the software that stores, retrieves and protects that data. This unit explains why we use a DBMS, how a database is designed with the ER model, and how that design becomes tables in the relational model.

## Why a DBMS?

Before DBMSs, organisations kept data in separate **files** handled by separate programs. File-processing systems have these problems:

- **Data redundancy and inconsistency**: the same data is stored in many files, and the copies go out of sync.
- **Difficulty in accessing data**: a new program must be written for every new kind of query.
- **Data isolation**: data is scattered across files in different formats.
- **Integrity problems**: rules such as "balance must not be negative" are buried inside program code.
- **Atomicity problems**: a failure in the middle of a fund transfer can leave the data half-updated.
- **Concurrent-access anomalies**: two users updating the same file at once can corrupt it.
- **Security problems**: it is hard to give each user access to only part of the data.

A DBMS solves these with central control of data, a query language, integrity constraints, transactions, concurrency control and access control.

### Database users and the DBA

Users include **naive users** (who use forms and apps), **application programmers**, **sophisticated users** (who write queries) and the **database administrator (DBA)**. The DBA defines the schema, chooses storage structures, grants authorisation, takes backups and monitors performance.

## Three-schema architecture

The ANSI/SPARC architecture separates a database system into three levels:

```text
External level     View 1    View 2    View 3     what each user group sees
                        \       |       /
Conceptual level        logical schema            all tables, columns and constraints
                               |
Internal level          physical schema           files, indexes, storage details
```

- **Physical data independence**: the internal level can change (for example, a new index) without changing the conceptual schema.
- **Logical data independence**: the conceptual schema can change (for example, a new column) without changing external views or application programs. It is harder to achieve than physical independence.

The **schema** is the overall design of the database and changes rarely; an **instance** is the data stored at a particular moment and changes often.

### Data models and languages

- **Data models**: relational, entity-relationship, object-based and semi-structured (XML, JSON), plus the older hierarchical and network models.
- **DDL** (Data Definition Language) defines the schema; **DML** (Data Manipulation Language) queries and changes data. A DML can be **procedural** (the user says how to get the data, as in relational algebra) or **declarative** (the user says only what data is needed, as in SQL).

## Entity-Relationship (ER) model

The **ER model**, proposed by Peter Chen, describes data as entities, attributes and relationships. It is used in the conceptual design phase.

### Entities and attributes

- **Entity**: a real-world object that can be distinguished from others, such as a student or a course. An **entity set** is a collection of similar entities.
- **Attribute**: a property of an entity.

| Attribute type | Meaning | Example |
|---|---|---|
| Simple | Cannot be divided | roll_no |
| Composite | Made of sub-parts | name (first, middle, last) |
| Single-valued | One value per entity | date_of_birth |
| Multivalued | Many values per entity | phone_numbers |
| Derived | Calculated from another attribute | age (from date_of_birth) |
| Key | Uniquely identifies an entity | roll_no |

### Relationships

A **relationship** associates entities, for example STUDENT *enrolls in* COURSE.

- **Degree**: unary (recursive, such as EMPLOYEE *manages* EMPLOYEE), binary or ternary.
- **Cardinality ratio**: one-to-one (1:1), one-to-many (1:N), many-to-one (N:1) or many-to-many (M:N).
- **Participation**: **total** (every entity must take part, drawn with a double line) or **partial** (drawn with a single line).

### Weak entities

A **weak entity set** has no key of its own and depends on an **owner (strong) entity set**. It is identified by the owner's key plus its own **partial key (discriminator)**. Example: DEPENDENT of an EMPLOYEE, identified by (emp_id, dependent_name). A weak entity always has total participation in its identifying relationship.

### ER diagram notation

| Symbol | Meaning |
|---|---|
| Rectangle | Entity set |
| Double rectangle | Weak entity set |
| Ellipse | Attribute (key attribute underlined) |
| Double ellipse | Multivalued attribute |
| Dashed ellipse | Derived attribute |
| Diamond | Relationship set |
| Double diamond | Identifying relationship of a weak entity set |
| Double line | Total participation |

### Extended ER features

- **Specialization** (top-down): divide an entity set into sub-groups, such as EMPLOYEE into FACULTY and STAFF.
- **Generalization** (bottom-up): combine similar entity sets into a higher-level one, such as CAR and BIKE into VEHICLE.
- **Aggregation**: treat a relationship as an entity so that it can take part in another relationship.

### Example: college database

```text
[STUDENT] ----M---- <ENROLLS> ----N---- [COURSE]
roll_no (key)         grade             course_id (key)
name                                    title
phone (multivalued)                     credits
dob, age (derived)
```

## Converting an ER diagram to tables

| ER element | Rule |
|---|---|
| Strong entity set | One table; the key attribute becomes the primary key |
| Composite attribute | Store only its simple parts as columns |
| Multivalued attribute | Separate table: (owner key, value) |
| Derived attribute | Usually not stored |
| Weak entity set | Table whose primary key is the owner's key plus the partial key |
| 1:N relationship | Put the primary key of the "1" side as a foreign key in the "N" side |
| 1:1 relationship | Foreign key on either side (prefer the side with total participation) |
| M:N relationship | Separate table holding both primary keys plus the relationship's attributes |

The college example becomes:

```text
STUDENT(roll_no, name, dob)
STUDENT_PHONE(roll_no, phone)
COURSE(course_id, title, credits)
ENROLLS(roll_no, course_id, grade)      primary key (roll_no, course_id)
```

## Relational model

The **relational model**, proposed by E. F. Codd, stores data in **relations** (tables).

- **Tuple**: a row. **Attribute**: a column. **Domain**: the set of allowed values for an attribute.
- **Degree**: the number of attributes. **Cardinality**: the number of tuples.

### Keys

Consider STUDENT(roll_no, email, name, dept), where roll_no and email are both unique.

- **Super key**: any set of attributes that uniquely identifies a tuple: {roll_no}, {email}, {roll_no, name} and so on.
- **Candidate key**: a minimal super key: {roll_no} and {email}.
- **Primary key**: the candidate key chosen by the designer: roll_no.
- **Alternate key**: a candidate key that was not chosen: email.
- **Composite key**: a key with more than one attribute, such as (roll_no, course_id) in ENROLLS.
- **Foreign key**: an attribute that refers to the primary key of another (or the same) table.

### Integrity constraints

1. **Domain constraint**: each value must come from the attribute's domain.
2. **Key constraint**: key values must be unique.
3. **Entity integrity**: a primary key value cannot be NULL.
4. **Referential integrity**: a foreign key value must match an existing primary key value in the referenced table, or be NULL.

## Relational algebra

**Relational algebra** is a procedural query language. Each operation takes one or two relations as input and produces a new relation.

| Operation | Symbol | Purpose |
|---|---|---|
| Selection | σ | Picks the rows that satisfy a condition |
| Projection | π | Picks columns (and removes duplicate rows) |
| Union | ∪ | Rows in either relation |
| Set difference | − | Rows in the first relation but not in the second |
| Cartesian product | × | Every row of one relation combined with every row of the other |
| Rename | ρ | Renames a relation or its attributes |
| Intersection | ∩ | Rows in both relations (derived) |
| Natural join | ⋈ | Combines rows with equal values in common attributes (derived) |
| Division | ÷ | Answers "for all" queries (derived) |

The first six are the **fundamental** operations; the others can be written using them. Union, intersection and difference need **union-compatible** relations: the same number of attributes with matching domains.

**Examples:**

```text
σ dept = 'CSE' (STUDENT)                                   all CSE students
π name, dept (STUDENT)                                     only names and departments
π name (σ dept = 'CSE' (STUDENT))                          names of CSE students
π roll_no (ENROLLS) − π roll_no (σ grade = 'F' (ENROLLS))  enrolled students with no F grade
π roll_no, course_id (ENROLLS) ÷ π course_id (COURSE)      students enrolled in every course
```

If R has n₁ tuples and S has n₂ tuples, then R × S has n₁ × n₂ tuples, and its degree is the sum of the degrees of R and S.

## Quick revision

- A DBMS removes the redundancy, isolation, integrity, atomicity, concurrency and security problems of file systems.
- The three levels are external, conceptual and internal; data independence is physical or logical.
- A weak entity set is identified by the owner's key plus its partial key and is drawn as a double rectangle.
- An M:N relationship always becomes a separate table.
- A candidate key is a minimal super key; a primary key can never be NULL.
- The fundamental relational algebra operations are σ, π, ∪, −, × and ρ.
- Degree = number of columns; cardinality = number of rows.

## Important exam questions

1. What are the drawbacks of a file-processing system? How does a DBMS overcome them?
2. Explain the three-schema architecture with a diagram. What is data independence?
3. Explain the types of attributes in the ER model with examples and their notation.
4. What is a weak entity set? How is it shown in an ER diagram and converted to a table?
5. Draw an ER diagram for a hospital with patients, doctors, wards and treatments, and convert it into tables.
6. Define super key, candidate key, primary key and foreign key with examples.
7. Explain entity integrity and referential integrity constraints.
8. Explain the fundamental operations of relational algebra with examples.
