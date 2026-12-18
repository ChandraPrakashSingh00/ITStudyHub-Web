---
title: C Unit 2: Functions, Recursion, Arrays and Strings
type: notes
description: Functions and prototypes, call by value and by address, storage classes, recursion, one- and two-dimensional arrays, and strings with string.h functions.
---
Real programs are too big to write inside `main()` alone. This unit shows how to break a program into **functions**, how a function can call itself (**recursion**), and how to store many values of the same type in **arrays** and **strings**. These topics carry a lot of marks in both theory and practical exams.

## Functions

A **function** is a named block of code that does one task. Functions avoid repeating code, make programs easier to read and test, and let a team work on different parts.

- **Library functions** come with the compiler: `printf()`, `sqrt()`, `strlen()`.
- **User-defined functions** are written by the programmer.

### Declaration, definition and call

- **Declaration (prototype)**: tells the compiler the name, return type and parameter types: `int add(int a, int b);`
- **Definition**: the actual body of the function.
- **Call**: using the function: `add(10, 20)`.

Values passed in a call are **actual arguments**; the variables that receive them are **formal parameters**.

```c
#include <stdio.h>

int add(int a, int b);            /* prototype */

int main(void) {
    int s = add(10, 20);          /* call: 10 and 20 are actual arguments */
    printf("Sum = %d\n", s);
    return 0;
}

int add(int a, int b) {           /* definition: a and b are formal parameters */
    return a + b;
}
```

```text
Sum = 30
```

### Categories of functions

1. No arguments, no return value: `void greet(void)`
2. Arguments, no return value: `void printLine(int n)`
3. No arguments, return value: `int readNumber(void)`
4. Arguments and return value: `int add(int a, int b)`

### Call by value and call by address

- **Call by value**: a **copy** of the value is passed. Changes inside the function do not affect the caller's variable.
- **Call by address (reference)**: the **address** is passed using pointers, so the function can change the caller's variable. Strictly, C always passes by value; here the value being copied is an address.

```c
#include <stdio.h>

void swapValue(int a, int b) {
    int t = a; a = b; b = t;      /* swaps only the copies */
}

void swapRef(int *a, int *b) {
    int t = *a; *a = *b; *b = t;  /* swaps the original variables */
}

int main(void) {
    int x = 10, y = 20;
    swapValue(x, y);
    printf("After swapValue: x = %d, y = %d\n", x, y);
    swapRef(&x, &y);
    printf("After swapRef:   x = %d, y = %d\n", x, y);
    return 0;
}
```

```text
After swapValue: x = 10, y = 20
After swapRef:   x = 20, y = 10
```

## Storage classes

A **storage class** decides a variable's scope (where it is visible), lifetime (how long it exists) and default value.

| Storage class | Default value | Scope | Lifetime |
|---|---|---|---|
| `auto` | Garbage | Block where declared | Until the block ends |
| `register` | Garbage | Block where declared | Until the block ends (kept in a CPU register if possible) |
| `static` | 0 | Block (local) or file (global) | Whole program run |
| `extern` | 0 | Global, can be shared across files | Whole program run |

A local `static` variable keeps its value between function calls:

```c
#include <stdio.h>

void counter(void) {
    static int count = 0;   /* initialised only once */
    int local = 0;          /* created again on every call */
    count++;
    local++;
    printf("count = %d, local = %d\n", count, local);
}

int main(void) {
    counter();
    counter();
    counter();
    return 0;
}
```

```text
count = 1, local = 1
count = 2, local = 1
count = 3, local = 1
```

## Recursion

**Recursion** is when a function calls itself. Every recursive function needs:

- a **base case** that stops the recursion, and
- a **recursive case** that moves closer to the base case.

Without a base case, the calls never end and the program crashes with a **stack overflow**, because every call uses space on the call stack.

```c
#include <stdio.h>

long long factorial(int n) {
    if (n <= 1)                    /* base case */
        return 1;
    return n * factorial(n - 1);   /* recursive case */
}

int fib(int n) {
    if (n <= 1)
        return n;
    return fib(n - 1) + fib(n - 2);
}

int main(void) {
    printf("5! = %lld\n", factorial(5));
    printf("Fibonacci: ");
    for (int i = 0; i < 8; i++)
        printf("%d ", fib(i));
    printf("\n");
    return 0;
}
```

```text
5! = 120
Fibonacci: 0 1 1 2 3 5 8 13
```

How `factorial(4)` works: `4 * factorial(3)` → `4 * 3 * factorial(2)` → `4 * 3 * 2 * factorial(1)` → `4 * 3 * 2 * 1 = 24`.

| Recursion | Iteration |
|---|---|
| Function calls itself | Uses loops (`for`, `while`) |
| Needs a base case | Needs a loop condition |
| Uses more memory (stack frames) | Uses less memory |
| Short, elegant code for trees, Tower of Hanoi | Usually faster |

## Arrays

An **array** is a collection of elements of the **same type** stored in **continuous memory locations**, accessed with an index that starts at **0**.

```text
int marks[5] = {78, 92, 65, 88, 71};
index:           0   1   2   3   4
```

- Size must be known when the array is created (C99 also allows variable-length arrays inside functions).
- C does **not check array bounds**. Accessing `marks[5]` above is undefined behaviour.
- Address of element: `address of a[i] = base address + i * sizeof(element)`. If an `int` array starts at 1000 and `int` is 4 bytes, `a[3]` is at 1000 + 3 * 4 = 1012.

```c
#include <stdio.h>

int main(void) {
    int marks[5] = {78, 92, 65, 88, 71};
    int max = marks[0], sum = 0;

    for (int i = 0; i < 5; i++) {
        sum += marks[i];
        if (marks[i] > max)
            max = marks[i];
    }
    printf("Total = %d\n", sum);
    printf("Average = %.1f\n", sum / 5.0);
    printf("Highest = %d\n", max);
    return 0;
}
```

```text
Total = 394
Average = 78.8
Highest = 92
```

### Passing arrays to functions

When you pass an array, the function receives the **address of the first element**, so changes inside the function affect the original array. Always pass the size separately.

```c
#include <stdio.h>

void doubleAll(int arr[], int n) {
    for (int i = 0; i < n; i++)
        arr[i] *= 2;
}

int main(void) {
    int a[] = {1, 2, 3, 4};
    int n = sizeof(a) / sizeof(a[0]);   /* number of elements: 4 */
    doubleAll(a, n);
    for (int i = 0; i < n; i++)
        printf("%d ", a[i]);
    printf("\n");
    return 0;
}
```

```text
2 4 6 8
```

### Two-dimensional arrays

A 2D array is an array of arrays, used for matrices and tables. C stores it in **row-major order** (row 0 first, then row 1, and so on).

```c
#include <stdio.h>

int main(void) {
    int a[2][3] = {{1, 2, 3}, {4, 5, 6}};
    int b[2][3] = {{1, 1, 1}, {2, 2, 2}};
    int c[2][3];

    for (int i = 0; i < 2; i++) {
        for (int j = 0; j < 3; j++) {
            c[i][j] = a[i][j] + b[i][j];
            printf("%d ", c[i][j]);
        }
        printf("\n");
    }
    return 0;
}
```

```text
2 3 4
6 7 8
```

## Strings

A **string** in C is a `char` array that ends with the **null character** `'\0'`. The compiler adds `'\0'` automatically to string literals, so `char s[] = "Hi";` uses 3 bytes.

### Reading strings

- `scanf("%s", name)` stops at the first space.
- `fgets(name, sizeof(name), stdin)` reads a whole line, including spaces (and keeps the newline).
- `gets()` was removed in C11 because it cannot prevent buffer overflow. Never use it.

### Common string.h functions

| Function | Work |
|---|---|
| `strlen(s)` | Length, not counting `'\0'` |
| `strcpy(dest, src)` | Copies `src` into `dest` |
| `strcat(dest, src)` | Appends `src` to the end of `dest` |
| `strcmp(s1, s2)` | 0 if equal, negative if `s1` comes first, positive otherwise |
| `strncpy`, `strncat`, `strncmp` | Same, but limited to n characters |

```c
#include <stdio.h>
#include <string.h>

int main(void) {
    char first[20] = "Data";
    char copy[20];

    printf("Length = %zu\n", strlen(first));
    strcpy(copy, first);
    strcat(first, "Base");
    printf("After strcat: %s\n", first);
    printf("Copy: %s\n", copy);
    if (strcmp("abc", "abd") < 0)
        printf("abc comes before abd\n");
    return 0;
}
```

```text
Length = 4
After strcat: DataBase
Copy: Data
abc comes before abd
```

### Palindrome check without library functions

```c
#include <stdio.h>

int main(void) {
    char s[] = "madam";
    int len = 0;
    while (s[len] != '\0')       /* find the length by hand */
        len++;

    int isPal = 1;
    for (int i = 0; i < len / 2; i++) {
        if (s[i] != s[len - 1 - i]) {
            isPal = 0;
            break;
        }
    }
    printf("%s is %sa palindrome\n", s, isPal ? "" : "not ");
    return 0;
}
```

```text
madam is a palindrome
```

## Quick revision

- A prototype declares a function; the definition gives its body.
- Call by value passes a copy; passing an address lets the function change the original.
- A local `static` variable is initialised once and keeps its value between calls.
- Every recursive function needs a base case, or it causes stack overflow.
- Array indexes start at 0, and C does not check array bounds.
- An array passed to a function decays to a pointer to its first element.
- Strings end with `'\0'`; `strlen()` does not count it.

## Important exam questions

1. What is a function prototype? Explain the categories of functions with examples.
2. Differentiate call by value and call by reference with a swap program.
3. Explain the four storage classes in C with their scope, lifetime and default value.
4. What is recursion? Write a recursive program to find the GCD of two numbers.
5. Compare recursion and iteration.
6. Write a program to multiply two matrices using 2D arrays.
7. Explain any five string functions from `string.h` with examples.
8. Write a program to count vowels, consonants and digits in a string.
