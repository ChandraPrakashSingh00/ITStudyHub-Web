---
title: Python Unit 1: Basics, Data Types, Operators, Control Flow and Strings
type: notes
description: Python features, variables and data types, type conversion, input/output, operators, if-elif-else, loops with break/continue/else, and string slicing and methods.
---
Python is a high-level, interpreted, general-purpose language created by **Guido van Rossum** and first released in 1991. Its clean, readable syntax makes it the most common first language in colleges, and it is widely used for web development, data science, machine learning, automation and scripting. This unit covers the basics you need to write simple Python 3 programs.

## Introduction to Python

### Features of Python

- **Simple and readable**: code looks close to English; blocks are marked by **indentation** instead of braces.
- **Interpreted**: code runs line by line through the interpreter; no separate compile step for the programmer.
- **Dynamically typed**: you do not declare types; a variable's type is decided by the value it holds.
- **Object-oriented**: everything in Python, including numbers and functions, is an object.
- **Portable and free**: runs on Windows, Linux and macOS; open source.
- **Huge standard library and packages**: "batteries included", plus thousands of packages installed with `pip`.

### First program

```python
# My first Python program
name = "Asha"
age = 20
print("Hello,", name)
print(f"{name} is {age} years old")
```

```text
Hello, Asha
Asha is 20 years old
```

- Comments start with `#`.
- **Indentation** (usually 4 spaces) is part of the syntax. Wrong indentation gives an `IndentationError`.
- An **f-string** (`f"..."`) puts variable values inside `{}`.

### Variables and identifiers

A variable is a name that refers to an object. No declaration is needed, and the same name can later refer to a value of a different type: `x = 5` and then `x = "five"`. Identifier rules: letters, digits and underscore only; cannot start with a digit; cannot be a keyword (`if`, `for`, `class`, `True`, `None`...); case-sensitive.

## Data types

| Category | Type | Example | Mutable? |
|---|---|---|---|
| Numeric | `int`, `float`, `complex` | `10`, `3.5`, `2+3j` | No |
| Boolean | `bool` | `True`, `False` | No |
| Text | `str` | `"IT"` | No |
| Sequence | `list`, `tuple`, `range` | `[1, 2]`, `(1, 2)` | list: yes, tuple: no |
| Set | `set`, `frozenset` | `{1, 2}` | set: yes |
| Mapping | `dict` | `{"a": 1}` | Yes |
| None | `NoneType` | `None` | No |

`int` in Python has **no fixed size limit**; it can store very large numbers. Use `type()` to check a value's type.

```python
values = [10, 3.5, 2 + 3j, True, "IT", None]
for v in values:
    print(v, type(v))
```

```text
10 <class 'int'>
3.5 <class 'float'>
(2+3j) <class 'complex'>
True <class 'bool'>
IT <class 'str'>
None <class 'NoneType'>
```

### Type conversion

**Implicit conversion** happens automatically (`3 + 2.5` gives `5.5`, a float). **Explicit conversion** uses functions such as `int()`, `float()`, `str()` and `bool()`.

```python
print(int("25") + 5)
print(float(7))
print(str(3.5) + "0")
print(int(9.99))          # drops the decimal part
print(bool(0), bool("hi"))
```

```text
30
7.0
3.50
9
False True
```

## Input and output

`input()` always returns a **string**, so convert it when you need a number. `print()` accepts `sep` (separator between values, default space) and `end` (what to print at the end, default newline).

```python
n = int(input("Enter a number: "))
print("Square:", n * n)
print("A", "B", "C", sep="-")
print("No newline", end=" | ")
print("next")
```

```text
Enter a number: 7
Square: 49
A-B-C
No newline | next
```

## Operators

| Category | Operators | Example |
|---|---|---|
| Arithmetic | `+ - * / // % **` | `7 // 2` is `3`, `2 ** 3` is `8` |
| Comparison | `== != > < >= <=` | `5 > 3` is `True` |
| Logical | `and or not` | `True and False` is `False` |
| Assignment | `= += -= *= /= //= **=` | `x += 1` |
| Identity | `is`, `is not` | same object? |
| Membership | `in`, `not in` | `2 in [1, 2]` is `True` |
| Bitwise | `& \| ^ ~ << >>` | `5 & 3` is `1` |

Key points: `/` always gives a float; `//` is **floor division** (rounds down, even for negative numbers); Python has **no `++` or `--`**; comparisons can be chained: `1 < x < 10`.

```python
a, b = 17, 5
print(a / b, a // b, a % b, a ** 2)
print(-17 // 5, -17 % 5)
print(a > b and b > 10, not a == b)

x = [1, 2, 3]
y = x
z = [1, 2, 3]
print(x is y, x is z, x == z)
print(2 in x, 5 not in x)
print(a & b, a | b, a ^ b, a << 1)
```

```text
3.4 3 2 289
-4 3
False True
True False True
True True
1 21 20 34
```

`==` compares **values**; `is` checks whether two names refer to the **same object**.

## Control flow

### if, elif, else

```python
marks = 72
if marks >= 90:
    grade = "A"
elif marks >= 75:
    grade = "B"
elif marks >= 60:
    grade = "C"
else:
    grade = "F"
print("Grade:", grade)

result = "Pass" if marks >= 40 else "Fail"   # conditional expression
print(result)
```

```text
Grade: C
Pass
```

Python 3.10 also added `match`-`case`, similar to switch in other languages.

### Loops

- **while**: repeats while a condition is true.
- **for**: iterates over any sequence (string, list, range...).
- `range(stop)`, `range(start, stop)`, `range(start, stop, step)`: the stop value is **not included**.
- **break** leaves the loop, **continue** skips to the next iteration and **pass** is an empty placeholder statement.
- A loop can have an **else** block, which runs only if the loop ended **without** `break`.

```python
for i in range(1, 6):
    print(i * i, end=" ")
print()

n, total = 4567, 0
while n > 0:
    total += n % 10
    n //= 10
print("Sum of digits:", total)

for num in range(2, 10):
    for d in range(2, num):
        if num % d == 0:
            break
    else:
        print(num, "is prime")
```

```text
1 4 9 16 25
Sum of digits: 22
2 is prime
3 is prime
5 is prime
7 is prime
```

```python
for ch in "python":
    if ch == "t":
        continue      # skip "t"
    if ch == "o":
        break         # stop at "o"
    print(ch, end="")
print()
```

```text
pyh
```

## Strings

A **string** is an immutable sequence of characters, written in single, double or triple quotes (triple quotes allow multiple lines).

### Indexing and slicing

Indexes start at 0 from the left and at -1 from the right. A **slice** `s[start:stop:step]` takes characters from `start` up to, but not including, `stop`.

```python
s = "Programming"
print(s[0], s[-1], len(s))
print(s[0:7], s[3:], s[:4], s[::-1])
print(s[::2])
```

```text
P g 11
Program gramming Prog gnimmargorP
Pormig
```

Strings are **immutable**: `s[0] = "J"` raises a `TypeError`. To "change" a string, build a new one, for example `"J" + s[1:]`.

### Common string methods

| Method | Work |
|---|---|
| `upper()`, `lower()`, `title()` | Change case |
| `strip()` | Remove spaces at both ends |
| `split(sep)` | Break into a list of words |
| `sep.join(list)` | Join a list of strings into one string |
| `replace(old, new)` | Replace text |
| `find(sub)` | Index of first match, or -1 |
| `count(sub)` | Number of occurrences |
| `startswith()`, `endswith()` | Check the start or end |
| `isdigit()`, `isalpha()` | Check the kind of characters |

```python
text = "  Python is Easy  "
clean = text.strip()
print(clean.upper())
print(clean.replace("Easy", "Fun"))
words = clean.split()
print(words)
print("-".join(words))
print(clean.find("is"), clean.count("y"), clean.startswith("Py"))

word = "Madam"
w = word.lower()
print(word, "is a palindrome" if w == w[::-1] else "is not a palindrome")
print(f"{3.14159:.2f}|{42:>5}|{'hi':<4}|")
```

```text
PYTHON IS EASY
Python is Fun
['Python', 'is', 'Easy']
Python-is-Easy
7 2 True
Madam is a palindrome
3.14|   42|hi  |
```

## Quick revision

- Python is interpreted, dynamically typed and uses indentation to mark blocks.
- `input()` returns a string; convert with `int()` or `float()`.
- `/` gives a float, `//` gives floor division, `**` is power.
- `==` compares values; `is` compares identity (same object).
- `range(1, 6)` gives 1 to 5; the stop value is excluded.
- A loop's `else` runs only when the loop finishes without `break`.
- Strings are immutable; `s[::-1]` reverses a string.

## Important exam questions

1. Explain the features of Python. Why is Python called a dynamically typed language?
2. List the built-in data types of Python. Differentiate mutable and immutable types.
3. Explain the arithmetic, identity and membership operators with examples.
4. Differentiate `/` and `//`, and `==` and `is`, with examples.
5. Explain `break`, `continue` and `pass`. What is the use of `else` with a loop?
6. Write a program to print all prime numbers between 1 and 50.
7. What is string slicing? Explain with examples, including negative indexes.
8. Explain any six string methods. Write a program to check whether a string is a palindrome.
