---
title: C Unit 1: Basics, Data Types, Operators and Control Flow
type: notes
description: Structure of a C program, compilation steps, tokens, data types, type conversion, operators and precedence, input/output, decision making and loops.
---
C is a general-purpose, structured programming language developed by **Dennis Ritchie** at Bell Labs in the early 1970s to write the UNIX operating system. It is fast, portable and close to the hardware, which is why it is still used for operating systems, compilers and embedded systems. This unit covers the building blocks you need before writing any real C program.

## Introduction to C

### Features of C

- **Middle-level language**: combines high-level constructs (functions, loops) with low-level access (pointers, bit operations).
- **Structured**: a program is divided into functions, each doing one job.
- **Portable**: the same source code can be compiled on different machines.
- **Fast and efficient**: compiled directly to machine code.
- **Rich standard library**: `stdio.h`, `string.h`, `math.h`, `stdlib.h` and more.

### Structure of a C program

A C program usually has these sections, in this order:

1. **Documentation section**: comments about the program.
2. **Link (preprocessor) section**: `#include` header files.
3. **Definition section**: symbolic constants with `#define`.
4. **Global declaration section**: global variables and function prototypes.
5. **main() function**: execution always starts here.
6. **User-defined functions**.

```c
/* Program: area of a circle (documentation section) */
#include <stdio.h>          /* link section */
#define PI 3.14159          /* definition section */

float area(float r);        /* global declaration (prototype) */

int main(void) {
    float r = 2.0f;
    printf("Hello, C!\n");
    printf("Area = %.2f\n", area(r));
    return 0;
}

float area(float r) {       /* user-defined function */
    return PI * r * r;
}
```

```text
Hello, C!
Area = 12.57
```

### Compilation process

When you run `gcc area.c -o area`, four steps happen:

| Step | Tool | Input → Output |
|---|---|---|
| Preprocessing | Preprocessor | `.c` → expanded source (`#include`, `#define` handled) |
| Compiling | Compiler | expanded source → assembly code |
| Assembling | Assembler | assembly → object file (`.o` / `.obj`) |
| Linking | Linker | object files + library → executable |

## Tokens, variables and constants

A **token** is the smallest meaningful unit of a program. C has six kinds: **keywords** (`int`, `if`, `while`, `return`), **identifiers** (names you choose), **constants** (`10`, `3.5`, `'A'`), **string literals** (`"hello"`), **operators** (`+`, `==`) and **special symbols** (`{ } ; ,`).

**Rules for identifiers:**

- Can contain letters, digits and underscore (`_`) only.
- Must not start with a digit.
- Cannot be a keyword.
- Are case-sensitive (`total` and `Total` are different).

A **variable** is a named memory location whose value can change. A **constant** cannot change after it is set. You can create constants with `const int MAX = 100;` or with the preprocessor: `#define MAX 100`.

## Data types

| Type | Typical size | Format specifier | Example value |
|---|---|---|---|
| `char` | 1 byte | `%c` | `'A'` |
| `short` | 2 bytes | `%hd` | `300` |
| `int` | 4 bytes | `%d` | `25000` |
| `long long` | 8 bytes | `%lld` | `9000000000` |
| `unsigned int` | 4 bytes | `%u` | `40000` |
| `float` | 4 bytes | `%f` | `3.14f` (about 6–7 digits precision) |
| `double` | 8 bytes | `%f` in printf, `%lf` in scanf | `3.14159265` (about 15 digits) |

Sizes (except `char`, which is always 1 byte) depend on the compiler and machine. Use the `sizeof` operator to check them. C99 also adds `bool` through `<stdbool.h>`.

```c
#include <stdio.h>

int main(void) {
    printf("char   : %zu byte\n", sizeof(char));
    printf("int    : %zu bytes\n", sizeof(int));
    printf("float  : %zu bytes\n", sizeof(float));
    printf("double : %zu bytes\n", sizeof(double));
    return 0;
}
```

```text
char   : 1 byte
int    : 4 bytes
float  : 4 bytes
double : 8 bytes
```

### Type conversion

- **Implicit conversion (type promotion)**: the compiler converts the smaller type to the larger one automatically, for example `int` to `float` in a mixed expression.
- **Explicit conversion (type casting)**: you force it with `(type)`.

```c
#include <stdio.h>

int main(void) {
    int a = 7, b = 2;
    float r1 = a / b;          /* integer division first, gives 3 */
    float r2 = (float)a / b;   /* cast first, gives 3.5 */
    char ch = 'A';
    int code = ch + 1;         /* char promoted to int: 65 + 1 */
    printf("%.2f %.2f %d\n", r1, r2, code);
    return 0;
}
```

```text
3.00 3.50 66
```

## Operators

| Category | Operators |
|---|---|
| Arithmetic | `+ - * / %` |
| Relational | `< <= > >= == !=` |
| Logical | `&& \|\| !` |
| Bitwise | `& \| ^ ~ << >>` |
| Assignment | `= += -= *= /= %=` |
| Increment / decrement | `++ --` |
| Conditional (ternary) | `? :` |
| Special | `sizeof`, comma `,`, `&` (address), `*` (value at) |

```c
#include <stdio.h>

int main(void) {
    int a = 17, b = 5;
    printf("a / b = %d, a %% b = %d\n", a / b, a % b);
    printf("a > b && b > 0 : %d\n", a > b && b > 0);
    printf("a & b = %d, a | b = %d, a ^ b = %d\n", a & b, a | b, a ^ b);
    printf("a << 1 = %d, a >> 1 = %d\n", a << 1, a >> 1);
    int max = (a > b) ? a : b;
    printf("max = %d\n", max);
    printf("10 + 20 * 3 / 4 %% 5 = %d\n", 10 + 20 * 3 / 4 % 5);
    return 0;
}
```

```text
a / b = 3, a % b = 2
a > b && b > 0 : 1
a & b = 1, a | b = 21, a ^ b = 20
a << 1 = 34, a >> 1 = 8
max = 17
10 + 20 * 3 / 4 % 5 = 10
```

In the last line, `*`, `/` and `%` have the same precedence and are evaluated **left to right**: 20 * 3 = 60, 60 / 4 = 15, 15 % 5 = 0, then 10 + 0 = 10. Relational and logical operators give **1 for true and 0 for false**.

### Pre and post increment

- **Pre-increment** (`++x`): increase first, then use the value.
- **Post-increment** (`x++`): use the value first, then increase.

```c
#include <stdio.h>

int main(void) {
    int x = 5;
    int y = x++;   /* y = 5, then x becomes 6 */
    int z = ++x;   /* x becomes 7, then z = 7 */
    printf("x = %d, y = %d, z = %d\n", x, y, z);
    return 0;
}
```

```text
x = 7, y = 5, z = 7
```

Never write expressions like `i = i++ + ++i;`. Changing a variable twice in one expression is **undefined behaviour**, so different compilers give different answers.

### Precedence (highest to lowest, short list)

1. `()` `[]` `->` `.`
2. Unary: `! ~ ++ -- sizeof (type)` (right to left)
3. `* / %`, then `+ -`, then `<< >>`
4. `< <= > >=`, then `== !=`
5. `&`, then `^`, then `|`
6. `&&`, then `||`
7. `?:` (right to left)
8. Assignment `= += -=` (right to left), then comma

## Input and output

`printf()` prints formatted output and `scanf()` reads formatted input. Both are in `stdio.h`. In `scanf()`, pass the **address** of the variable with `&` (not needed for strings, since an array name is already an address).

```c
#include <stdio.h>

int main(void) {
    int age;
    float marks;
    printf("Enter age and marks: ");
    scanf("%d %f", &age, &marks);
    printf("Age = %d, Marks = %.1f\n", age, marks);
    return 0;
}
```

```text
Enter age and marks: 20 85.5
Age = 20, Marks = 85.5
```

## Control flow

### Decision making

- **if**: runs a block only when the condition is true.
- **if-else**: chooses between two blocks.
- **else-if ladder**: tests several conditions one by one.
- **nested if**: an if inside another if.
- **switch**: chooses a case by matching an integer or character value.

```c
#include <stdio.h>

int main(void) {
    int marks = 72;
    char grade;

    if (marks >= 90)
        grade = 'A';
    else if (marks >= 75)
        grade = 'B';
    else if (marks >= 60)
        grade = 'C';
    else
        grade = 'F';

    printf("Marks = %d, Grade = %c\n", marks, grade);
    return 0;
}
```

```text
Marks = 72, Grade = C
```

### switch statement

The switch expression must be an integer type (`int`, `char`, `enum`), and case labels must be constants. Without `break`, control **falls through** to the next case.

```c
#include <stdio.h>

int main(void) {
    int choice = 2;
    switch (choice) {
        case 1:
            printf("Tea\n");
            break;
        case 2:
            printf("Coffee\n");   /* no break: falls through */
        case 3:
            printf("Juice\n");
            break;
        default:
            printf("Invalid choice\n");
    }
    return 0;
}
```

```text
Coffee
Juice
```

### Loops

| Loop | Type | Body runs at least once? | Best used when |
|---|---|---|---|
| `for` | Entry-controlled | No | Number of repetitions is known |
| `while` | Entry-controlled | No | Repeat until a condition changes |
| `do-while` | Exit-controlled | **Yes** | Body must run once (menus) |

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 5; i++)        /* squares of 1 to 5 */
        printf("%d ", i * i);
    printf("\n");

    int n = 4567, sum = 0;
    while (n > 0) {                     /* sum of digits */
        sum += n % 10;
        n /= 10;
    }
    printf("Sum of digits = %d\n", sum);

    int k = 10;
    do {                                /* runs once even though k < 5 is false */
        printf("k = %d\n", k);
        k++;
    } while (k < 5);
    return 0;
}
```

```text
1 4 9 16 25
Sum of digits = 22
k = 10
```

### Jump statements

- **break**: leaves the nearest loop or switch.
- **continue**: skips the rest of the current iteration and goes to the next one.
- **goto**: jumps to a label (avoid it; it makes code hard to follow).
- **return**: leaves the function.

```c
#include <stdio.h>

int main(void) {
    for (int i = 1; i <= 10; i++) {
        if (i % 2 == 0)
            continue;      /* skip even numbers */
        if (i > 7)
            break;         /* stop the loop */
        printf("%d ", i);
    }
    printf("\nDone\n");
    return 0;
}
```

```text
1 3 5 7
Done
```

## Quick revision

- C was developed by Dennis Ritchie at Bell Labs; execution starts at `main()`.
- Compilation steps: preprocessing → compiling → assembling → linking.
- `sizeof(char)` is always 1; other sizes depend on the system.
- Integer division drops the decimal part; cast to `float` or `double` to keep it.
- `x++` uses the value then increments; `++x` increments then uses it.
- `switch` without `break` falls through to the next case.
- `while` and `for` are entry-controlled; `do-while` is exit-controlled and runs at least once.

## Important exam questions

1. Explain the basic structure of a C program with an example.
2. Describe the steps of compiling and running a C program.
3. List the basic data types in C with their typical sizes and format specifiers.
4. What is type casting? Differentiate implicit and explicit type conversion with examples.
5. Explain bitwise operators with examples. What is the value of `12 & 10` and `12 | 10`?
6. Differentiate between pre-increment and post-increment with a program.
7. Compare `while` and `do-while` loops. Write a program to reverse a number.
8. Explain the `switch` statement. What happens if `break` is missing?
