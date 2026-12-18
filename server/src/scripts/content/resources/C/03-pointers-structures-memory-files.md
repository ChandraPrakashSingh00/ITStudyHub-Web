---
title: C Unit 3: Pointers, Structures, Unions, Dynamic Memory and Files
type: notes
description: Pointers and pointer arithmetic, structures, unions and typedef, malloc/calloc/realloc/free, and reading and writing files with FILE pointers.
---
Pointers are what make C powerful: they let you work directly with memory addresses, build dynamic data structures and share data between functions. This unit also covers **structures** and **unions** for grouping different types of data, **dynamic memory allocation**, and **file handling** so that data survives after the program ends.

## Pointers

A **pointer** is a variable that stores the **address** of another variable.

- `&x` gives the address of `x` (address-of operator).
- `*p` gives the value stored at the address in `p` (dereference or indirection operator).
- Declaration: `int *p;` means "p is a pointer to an int".

```c
#include <stdio.h>

int main(void) {
    int x = 25;
    int *p = &x;          /* p holds the address of x */

    printf("x = %d\n", x);
    printf("*p = %d\n", *p);
    *p = 40;              /* changes x through the pointer */
    printf("x after *p = 40: %d\n", x);
    printf("p == &x: %d\n", p == &x);
    return 0;
}
```

```text
x = 25
*p = 25
x after *p = 40: 40
p == &x: 1
```

### Pointer arithmetic and arrays

An array name acts as a pointer to its first element, so `a[i]` is the same as `*(a + i)`. Adding 1 to a pointer moves it by **one element**, that is, by `sizeof(type)` bytes, not by one byte.

Allowed operations: add or subtract an integer, subtract two pointers into the same array, and compare pointers. You cannot add, multiply or divide two pointers.

```c
#include <stdio.h>

int main(void) {
    int a[4] = {10, 20, 30, 40};
    int *p = a;                     /* same as &a[0] */

    printf("%d %d\n", *p, *(p + 2));
    p++;                            /* now points to a[1] */
    printf("%d\n", *p);
    printf("%d\n", a[3] == *(a + 3));
    printf("Gap: %td elements\n", &a[3] - &a[0]);
    return 0;
}
```

```text
10 30
20
1
Gap: 3 elements
```

### Special pointers

| Pointer | Meaning |
|---|---|
| **NULL pointer** | Points to nothing: `int *p = NULL;`. Always check before dereferencing. |
| **void pointer** | Generic pointer that can hold any address; must be cast before dereferencing. `malloc()` returns `void *`. |
| **Wild pointer** | Declared but not initialised; holds a garbage address. |
| **Dangling pointer** | Points to memory that has been freed or to a local variable that no longer exists. |
| **Pointer to pointer** | Stores the address of another pointer: `int **pp = &p;` |

```c
#include <stdio.h>

int main(void) {
    int x = 5;
    int *p = &x;
    int **pp = &p;                   /* pointer to pointer */
    printf("%d %d %d\n", x, *p, **pp);

    float f = 2.5f;
    void *vp = &f;                   /* void pointer */
    printf("%.1f\n", *(float *)vp);  /* cast, then dereference */

    int *np = NULL;
    if (np == NULL)
        printf("np is NULL\n");
    return 0;
}
```

```text
5 5 5
2.5
np is NULL
```

## Structures

A **structure** groups variables of **different types** under one name. Each member has its **own memory**. Use the dot operator (`.`) with a structure variable and the arrow operator (`->`) with a pointer to a structure.

```c
#include <stdio.h>
#include <string.h>

struct Student {
    int roll;
    char name[20];
    float marks;
};

int main(void) {
    struct Student s1 = {101, "Asha", 88.5f};
    struct Student s2;
    s2.roll = 102;
    strcpy(s2.name, "Ravi");      /* arrays cannot be assigned with = */
    s2.marks = 76.0f;

    struct Student *ptr = &s2;
    printf("%d %s %.1f\n", s1.roll, s1.name, s1.marks);
    printf("%d %s %.1f\n", ptr->roll, ptr->name, ptr->marks);
    return 0;
}
```

```text
101 Asha 88.5
102 Ravi 76.0
```

### Array of structures and typedef

`typedef` gives a type a new, shorter name. An **array of structures** stores many records, such as a list of books.

```c
#include <stdio.h>

typedef struct {
    char name[20];
    int price;
} Book;

int main(void) {
    Book books[3] = {{"C Basics", 350}, {"Java", 499}, {"Python", 420}};
    int total = 0;
    for (int i = 0; i < 3; i++) {
        printf("%-10s %d\n", books[i].name, books[i].price);
        total += books[i].price;
    }
    printf("Total: %d\n", total);
    return 0;
}
```

```text
C Basics   350
Java       499
Python     420
Total: 1269
```

A structure can also contain another structure as a member (**nested structure**), for example a `Date` inside an `Employee`.

## Unions

A **union** looks like a structure, but **all members share the same memory**. Its size is the size of its largest member, and only **one member holds a valid value at a time**. Unions save memory when a variable can be one of several types.

```c
#include <stdio.h>

struct SData { char name[20]; int roll; float marks; };
union  UData { char name[20]; int roll; float marks; };

int main(void) {
    printf("sizeof struct = %zu\n", sizeof(struct SData));
    printf("sizeof union  = %zu\n", sizeof(union UData));

    union UData u;
    u.roll = 10;
    printf("u.roll = %d\n", u.roll);
    u.marks = 92.5f;          /* overwrites the same memory */
    printf("u.marks = %.1f\n", u.marks);
    return 0;
}
```

```text
sizeof struct = 28
sizeof union  = 20
u.roll = 10
u.marks = 92.5
```

(Typical output with 4-byte `int` and `float`. A compiler may add **padding** bytes inside a structure for alignment, so a structure can be larger than the sum of its members.)

| Structure | Union |
|---|---|
| Keyword `struct` | Keyword `union` |
| Each member has separate memory | All members share one memory block |
| Size ≥ sum of member sizes | Size = size of the largest member (plus padding) |
| All members can hold values at once | Only one member is valid at a time |

## Dynamic memory allocation

Normal arrays have a fixed size decided when the program is written. **Dynamic memory allocation** gets memory from the **heap** while the program runs. The functions are in `stdlib.h`.

| Function | Use | Initial value |
|---|---|---|
| `malloc(size)` | Allocates one block of `size` bytes | Garbage |
| `calloc(n, size)` | Allocates `n` blocks of `size` bytes each | All zero |
| `realloc(ptr, newSize)` | Changes the size of an allocated block | Old data kept |
| `free(ptr)` | Releases the memory | Not applicable |

All three allocation functions return `NULL` if memory is not available. Memory that is allocated but never freed is a **memory leak**.

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int n = 5;
    int *arr = malloc(n * sizeof(int));
    if (arr == NULL)
        return 1;
    for (int i = 0; i < n; i++)
        arr[i] = (i + 1) * 10;

    int *tmp = realloc(arr, 7 * sizeof(int));   /* grow to 7 elements */
    if (tmp == NULL) {
        free(arr);
        return 1;
    }
    arr = tmp;
    arr[5] = 60;
    arr[6] = 70;
    for (int i = 0; i < 7; i++)
        printf("%d ", arr[i]);
    printf("\n");

    int *zeros = calloc(3, sizeof(int));        /* all set to 0 */
    if (zeros != NULL)
        printf("calloc: %d %d %d\n", zeros[0], zeros[1], zeros[2]);

    free(arr);
    free(zeros);
    arr = NULL;           /* avoid a dangling pointer */
    return 0;
}
```

```text
10 20 30 40 50 60 70
calloc: 0 0 0
```

## File handling

Variables are lost when a program ends. **Files** store data permanently on disk. C uses a `FILE *` pointer from `stdio.h`.

Steps: open the file with `fopen()`, read or write, then close it with `fclose()`.

| Mode | Meaning | If the file does not exist |
|---|---|---|
| `"r"` | Read | `fopen` returns NULL |
| `"w"` | Write (old content erased) | Creates it |
| `"a"` | Append at the end | Creates it |
| `"r+"` | Read and write | `fopen` returns NULL |
| `"w+"` | Read and write (old content erased) | Creates it |
| `"a+"` | Read and append | Creates it |

Add `b` for binary files, for example `"rb"` or `"wb"`.

### Formatted file I/O

```c
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("students.txt", "w");
    if (fp == NULL) {
        printf("Cannot open file\n");
        return 1;
    }
    fprintf(fp, "%d %s %.1f\n", 1, "Asha", 88.5);
    fprintf(fp, "%d %s %.1f\n", 2, "Ravi", 76.0);
    fclose(fp);

    fp = fopen("students.txt", "r");
    if (fp == NULL)
        return 1;
    int roll;
    char name[20];
    float marks;
    while (fscanf(fp, "%d %19s %f", &roll, name, &marks) == 3)
        printf("Roll %d: %s scored %.1f\n", roll, name, marks);
    fclose(fp);
    return 0;
}
```

```text
Roll 1: Asha scored 88.5
Roll 2: Ravi scored 76.0
```

### Character I/O

`fgetc()` reads one character and returns `EOF` at the end of the file. Store its result in an `int`, not a `char`, so that `EOF` can be detected correctly.

```c
#include <stdio.h>

int main(void) {
    FILE *fp = fopen("note.txt", "w");
    if (fp == NULL)
        return 1;
    fputs("Hello File\nC is fun\n", fp);
    fclose(fp);

    fp = fopen("note.txt", "r");
    if (fp == NULL)
        return 1;
    int ch, chars = 0, lines = 0;
    while ((ch = fgetc(fp)) != EOF) {
        chars++;
        if (ch == '\n')
            lines++;
    }
    fclose(fp);
    printf("Characters: %d, Lines: %d\n", chars, lines);
    return 0;
}
```

```text
Characters: 20, Lines: 2
```

### Other file functions

- `fread()` / `fwrite()`: read and write blocks of binary data, such as whole structures.
- `fseek(fp, offset, origin)`: moves the file position (`SEEK_SET`, `SEEK_CUR`, `SEEK_END`).
- `ftell(fp)`: returns the current position in bytes.
- `rewind(fp)`: goes back to the start of the file.
- `feof(fp)`: tells whether the end of file has been reached.

## Quick revision

- `&` gives an address and `*` gives the value at an address.
- `p + 1` moves by `sizeof(*p)` bytes; `a[i]` equals `*(a + i)`.
- Structure members have separate memory; union members share one block.
- Use `.` with a structure variable and `->` with a structure pointer.
- `malloc` leaves memory uninitialised; `calloc` sets it to zero; always `free` what you allocate.
- Always check `fopen()` and `malloc()` for `NULL`.
- Mode `"w"` erases an existing file; `"a"` adds to the end.

## Important exam questions

1. What is a pointer? Explain pointer arithmetic with an example.
2. Explain the relationship between arrays and pointers.
3. What are NULL, void, wild and dangling pointers?
4. Differentiate structure and union with an example program.
5. Write a program to store details of n students in an array of structures and print the topper.
6. Explain `malloc()`, `calloc()`, `realloc()` and `free()` with examples.
7. Explain file opening modes in C. Write a program to copy one file into another.
8. Write short notes on `fseek()`, `ftell()` and `rewind()`.
