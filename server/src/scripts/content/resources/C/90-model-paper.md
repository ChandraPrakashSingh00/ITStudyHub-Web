---
title: C Programming model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. What are tokens in C? Name any four types of tokens.
2. Differentiate between the `=` and `==` operators.
3. What is the output of this code?

   ```c
   int x = 5;
   int y = x++ + 10;
   printf("%d %d", x, y);
   ```

4. Differentiate between `while` and `do-while` loops.
5. What is a function prototype? Give an example.
6. What is the output of this code? (Assume `string.h` is included.)

   ```c
   char s[] = "Hello";
   printf("%zu %zu", sizeof(s), strlen(s));
   ```

7. What is recursion? Why does every recursive function need a base case?
8. Give any two differences between a structure and a union.
9. What is a dangling pointer? How can you avoid it?
10. What is the output of this code?

    ```c
    int a[] = {10, 20, 30, 40};
    int *p = a + 1;
    printf("%d %d", *p, *(p + 2));
    ```

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain the basic structure of a C program with a suitable example.
2. Explain the `switch` statement with an example. What happens when `break` is missing in a case?
3. Explain the four storage classes in C with their scope, lifetime and default value.
4. Write a program to find the transpose of a 3 × 3 matrix.
5. Differentiate `malloc()` and `calloc()`. Write a program that allocates memory for `n` integers at run time, finds their sum and frees the memory.
6. Explain any five file handling functions in C with their syntax.

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. (a) Explain arithmetic, relational, logical and bitwise operators in C with examples. (6)

   (b) What are operator precedence and associativity? Evaluate `10 + 20 * 3 / 4 % 5` step by step. (4)
2. (a) Differentiate call by value and call by reference. Write a program to swap two numbers using call by reference. (6)

   (b) Write a recursive function to find the factorial of a number and trace it for n = 4. (4)
3. (a) Explain any five string handling functions from `string.h` with examples. (5)

   (b) Write a program to check whether a string is a palindrome without using library string functions. (5)
4. (a) What is a pointer? Explain pointer declaration, initialisation and pointer arithmetic with examples. (5)

   (b) Explain the relationship between arrays and pointers with a program. (5)
5. Write a program that uses an array of structures to store the roll number, name and marks of `n` students, prints the details of the student with the highest marks, and writes all records to a file named `students.txt`. Explain the file opening modes you used. (10)

## Answer hints for Section A

1. Tokens are the smallest meaningful units of a program: keywords, identifiers, constants, string literals, operators and special symbols.
2. `=` is the assignment operator (stores a value); `==` is the equality operator, which compares two values and gives 1 (true) or 0 (false).
3. Output: `6 15`. Post-increment uses the old value 5 in the expression, so y = 15, and then x becomes 6.
4. `while` is entry-controlled and may run zero times; `do-while` is exit-controlled and always runs its body at least once.
5. A prototype declares a function's name, return type and parameter types before it is used, for example `int add(int a, int b);`.
6. Output: `6 5`. `sizeof` counts the terminating `'\0'`; `strlen` does not.
7. Recursion is a function calling itself. The base case stops further calls; without it the calls never end and the stack overflows.
8. Structure members have separate memory (size is at least the sum of members); union members share one memory block (size is that of the largest member), so only one member is valid at a time.
9. A pointer that still points to memory that has been freed or to a variable that no longer exists. Set the pointer to `NULL` after `free()` and never return the address of a local variable.
10. Output: `20 40`. `p` points to `a[1]`, so `*p` is 20 and `*(p + 2)` is `a[3]`, which is 40.
