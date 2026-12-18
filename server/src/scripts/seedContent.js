// Starter interview questions and blog posts used by seed.js

export const INTERVIEW_QUESTIONS = [
  {
    topic: 'dsa',
    difficulty: 'easy',
    tags: ['arrays', 'linked-list'],
    question: 'What is the difference between an array and a linked list?',
    answer: `| | Array | Linked list |
|---|---|---|
| Memory | One continuous block | Nodes anywhere in memory, joined by pointers |
| Access by index | O(1) | O(n), you walk from the head |
| Insert / delete in the middle | O(n), elements must shift | O(1) once you have the node |
| Extra memory | None | One pointer per node (two in a doubly linked list) |
| Cache friendly | Yes | No |

**In short:** use an array when you mostly read by index, and a linked list when you often insert and delete in the middle.`,
  },
  {
    topic: 'dsa',
    difficulty: 'easy',
    tags: ['searching', 'complexity'],
    question: 'Explain binary search and its time complexity.',
    answer: `Binary search works on a **sorted** array. It compares the target with the middle element and throws away the half that cannot contain it. After *k* steps only *n / 2^k* elements are left, so it needs at most about log₂ n comparisons.

- Time: **O(log n)**
- Space: O(1) for the loop version, O(log n) for the recursive version (call stack)

\`\`\`python
def binary_search(a, target):
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == target:
            return mid
        if a[mid] < target:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1
\`\`\``,
  },
  {
    topic: 'dsa',
    difficulty: 'easy',
    tags: ['stack', 'queue'],
    question: 'What is the difference between a stack and a queue?',
    answer: `- **Stack: LIFO** (last in, first out). You push and pop at the same end, the top. Used for function calls, undo, checking brackets and depth-first search.
- **Queue: FIFO** (first in, first out). You add at the rear and remove from the front. Used for CPU scheduling, printer jobs and breadth-first search.

Both do their main operations in **O(1)**.`,
  },
  {
    topic: 'programming',
    difficulty: 'easy',
    tags: ['oop', 'java'],
    question: 'What are the four pillars of object-oriented programming?',
    answer: `1. **Encapsulation**: keep data and the methods that use it together, and hide the data (\`private\` fields with getters and setters).
2. **Abstraction**: show only what an object does, not how (abstract classes and interfaces).
3. **Inheritance**: a class reuses and extends another class (\`class Car extends Vehicle\`).
4. **Polymorphism**: one name, many forms. Method overloading is compile-time polymorphism; method overriding is run-time polymorphism.`,
  },
  {
    topic: 'programming',
    difficulty: 'medium',
    tags: ['oop', 'java'],
    question: 'What is the difference between method overloading and method overriding?',
    answer: `| | Overloading | Overriding |
|---|---|---|
| Where | Same class | Subclass redefines a parent method |
| Signature | Same name, **different parameters** | Same name **and** same parameters |
| Decided at | Compile time | Run time (dynamic dispatch) |

\`\`\`java
class Shape {
    double area() { return 0; }
}
class Circle extends Shape {
    double r;
    @Override double area() { return Math.PI * r * r; }   // overriding
    double area(double scale) { return area() * scale; }  // overloading
}
\`\`\``,
  },
  {
    topic: 'programming',
    difficulty: 'medium',
    tags: ['java', 'strings'],
    question: 'What is the difference between == and .equals() in Java?',
    answer: `- \`==\` compares **references** for objects (are they the same object?) and values for primitives.
- \`.equals()\` compares **content**, when the class overrides it (String, Integer and most library classes do).

\`\`\`java
String a = new String("hi");
String b = new String("hi");
a == b;        // false: two different objects
a.equals(b);   // true: same characters
\`\`\`

If you override \`equals()\` in your own class, override \`hashCode()\` too, or HashMap and HashSet will not work correctly.`,
  },
  {
    topic: 'web',
    difficulty: 'easy',
    tags: ['javascript'],
    question: 'What is the difference between var, let and const in JavaScript?',
    answer: `| | var | let | const |
|---|---|---|---|
| Scope | Function | Block | Block |
| Hoisting | Hoisted as \`undefined\` | Hoisted, but unusable before the line (temporal dead zone) | Same as let |
| Re-assign | Yes | Yes | No |
| Re-declare in same scope | Yes | No | No |

\`const\` stops re-assignment, not changes inside an object: \`const user = {}; user.name = 'Asha'\` is allowed. Prefer \`const\`, use \`let\` when the value changes, and avoid \`var\`.`,
  },
  {
    topic: 'web',
    difficulty: 'medium',
    tags: ['react'],
    question: 'What is the virtual DOM in React and why is it used?',
    answer: `The virtual DOM is a lightweight JavaScript copy of the UI. When state changes:

1. React renders a new virtual tree for the changed components.
2. It **compares** it with the previous tree (this is called *reconciliation* or *diffing*).
3. It updates only the parts of the real DOM that actually changed.

This lets you write UI declaratively ("this is what the screen should look like") while React works out the minimum DOM updates and batches them. Giving list items a stable \`key\` helps React match items correctly during the comparison.`,
  },
  {
    topic: 'database',
    difficulty: 'medium',
    tags: ['dbms', 'normalization'],
    question: 'What is normalization? Explain 1NF, 2NF and 3NF.',
    answer: `Normalization splits data into well-designed tables to remove **redundancy** and **insert, update and delete anomalies**.

- **1NF**: every column holds atomic (single) values and there are no repeating groups.
- **2NF**: in 1NF, and no non-key column depends on only **part** of a composite key (no partial dependency).
- **3NF**: in 2NF, and no non-key column depends on another non-key column (no transitive dependency).

**BCNF** is a stricter 3NF: for every functional dependency X → Y, X must be a super key.`,
  },
  {
    topic: 'database',
    difficulty: 'easy',
    tags: ['sql'],
    question: 'What is the difference between DELETE, TRUNCATE and DROP?',
    answer: `- **DELETE** (DML) removes rows, optionally with a \`WHERE\` clause. It is logged row by row, fires triggers and can be rolled back.
- **TRUNCATE** (DDL) removes **all** rows at once. It is much faster and usually resets auto-increment counters. In MySQL and Oracle it commits immediately, so it cannot be rolled back.
- **DROP** (DDL) removes the whole table: data, structure, indexes and constraints.`,
  },
  {
    topic: 'os-networks',
    difficulty: 'medium',
    tags: ['os', 'deadlock'],
    question: 'What is a deadlock? What are the four conditions for it?',
    answer: `A deadlock happens when a set of processes wait for each other forever, each holding a resource the next one needs.

All four **Coffman conditions** must hold at the same time:
1. **Mutual exclusion**: a resource can be used by only one process at a time.
2. **Hold and wait**: a process holds one resource while waiting for another.
3. **No preemption**: a resource cannot be taken away by force.
4. **Circular wait**: P1 waits for P2, P2 waits for P3, ..., Pn waits for P1.

Break any one condition to prevent deadlock, for example by always acquiring locks in the same order. The Banker's algorithm *avoids* deadlock by granting only requests that keep the system in a safe state.`,
  },
  {
    topic: 'os-networks',
    difficulty: 'easy',
    tags: ['networks', 'tcp', 'udp'],
    question: 'What is the difference between TCP and UDP?',
    answer: `| | TCP | UDP |
|---|---|---|
| Connection | Connection-oriented (3-way handshake) | Connectionless |
| Reliability | Acknowledgements, retransmission, in-order delivery | No guarantees |
| Flow / congestion control | Yes | No |
| Header | 20 bytes or more | 8 bytes |
| Used for | Web (HTTP), email, file transfer | Video calls, online games, DNS, live streaming |

Pick TCP when every byte must arrive; pick UDP when speed matters more than an occasional lost packet.`,
  },
  {
    topic: 'hr',
    difficulty: 'easy',
    tags: ['hr', 'introduction'],
    question: 'Tell me about yourself.',
    answer: `Keep it to 60-90 seconds and use **present → past → future**:

1. **Present**: who you are. "I am a final-year BCA student at ..., interested in web development."
2. **Past**: what you have done that matters for this job: one or two projects, an internship, your main skills.
3. **Future**: why you want this role. "I want to build real products as part of a team, which is why I applied here."

Do not repeat your whole resume or share personal details like family background unless asked. Practise it out loud until it sounds natural, not memorised.`,
  },
  {
    topic: 'hr',
    difficulty: 'easy',
    tags: ['hr'],
    question: 'What are your strengths and weaknesses?',
    answer: `**Strength**: pick one that matters for the job and prove it with a short example. "I learn new tools quickly: I learned React in three weeks to finish our college project."

**Weakness**: name a real but non-critical one and say what you are doing about it. "I used to hesitate to speak in meetings, so I started presenting in our coding club every month."

Avoid fake weaknesses such as "I am a perfectionist" or "I work too hard". Interviewers have heard them many times.`,
  },
];

export const BLOG_POSTS = [
  {
    title: 'How to prepare for your DBMS semester exam in 2 weeks',
    tags: ['dbms', 'exam-tips'],
    body: `Two weeks is enough time to score well in DBMS if you study the right topics in the right order. Here is a day-by-day plan that has worked for many students.

## Week 1: build the base

- **Days 1-2: ER model.** Entities, attributes, relationships, cardinality and weak entities. Practise drawing ER diagrams for a library, a hospital and a college.
- **Days 3-4: Relational model and SQL.** Keys, joins, \`GROUP BY\` with \`HAVING\`, sub-queries. Write queries on paper, as you will in the exam.
- **Days 5-7: Normalization.** Functional dependencies, closure, candidate keys, then 1NF to BCNF. Solve at least ten decomposition problems.

## Week 2: the scoring topics

- **Days 8-9: Transactions.** ACID, schedules, conflict serializability and the precedence graph.
- **Days 10-11: Concurrency control and recovery.** Two-phase locking, timestamps, deadlocks, log-based recovery.
- **Day 12: Indexing.** Dense vs sparse indexes, B and B+ trees.
- **Days 13-14: Previous year papers.** Solve two full papers with a timer and check where you lose marks.

## Tips that make a difference

1. Keep a one-page sheet of definitions and formulas for the last day.
2. Draw neat diagrams: they earn marks even when the explanation is short.
3. Use the **DBMS Basics** quiz on ITStudyHub to test yourself after each topic.

Good luck, you have got this!`,
  },
  {
    title: 'Roadmap to become a MERN stack developer',
    tags: ['web', 'mern', 'career'],
    body: `MERN stands for **MongoDB, Express, React and Node.js**. With one language, JavaScript, you can build the whole app: the database, the server and the user interface. This roadmap takes you from zero to your first full-stack project.

## 1. Web basics (3-4 weeks)

- HTML: semantic tags, forms
- CSS: flexbox, grid, responsive design
- JavaScript: variables, functions, arrays and objects, the DOM, \`fetch\`, promises and \`async/await\`

## 2. React (4-5 weeks)

Components, props, state, hooks (\`useState\`, \`useEffect\`), lists and keys, forms, and routing with React Router. Build a small app such as a to-do list or a weather app.

## 3. Node.js and Express (3-4 weeks)

npm, modules, Express routes and middleware, REST API design, and authentication with JWT.

## 4. MongoDB (2 weeks)

Documents and collections, CRUD, Mongoose schemas and validation, and relations with \`populate\`.

## 5. Put it together

Build one complete project, for example a blog or a notes app with login, and deploy it. Recruiters care far more about **one finished, working project** than five half-done tutorials.

## Keep going

Learn Git and GitHub early, read error messages carefully, and write a short README for every project you build.`,
  },
  {
    title: '10 interview tips for IT freshers',
    tags: ['interview', 'career'],
    body: `Your first technical interview can feel scary. These ten tips will help you walk in prepared and confident.

1. **Know your resume inside out.** Every project and skill you list is a possible question.
2. **Revise the core subjects.** DBMS, OOP, operating systems, computer networks and data structures come up in almost every fresher interview.
3. **Practise coding on paper or a plain editor.** You may not get auto-complete in the interview.
4. **Think out loud.** Interviewers want to see how you approach a problem, not only the final answer.
5. **Start with a simple solution,** then improve it. A working brute-force answer beats an unfinished clever one.
6. **Prepare your "Tell me about yourself".** Keep it under 90 seconds. See the HR section of Interview Prep on ITStudyHub.
7. **Research the company.** Know what it builds and why you want to work there.
8. **Ask a good question at the end,** such as "What does a typical day look like for a new developer here?"
9. **Be honest.** "I don't know, but this is how I would find out" is better than guessing.
10. **Follow up.** A short thank-you email the same day leaves a good impression.

Practise with the interview questions and quizzes on ITStudyHub, and good luck!`,
  },
];
