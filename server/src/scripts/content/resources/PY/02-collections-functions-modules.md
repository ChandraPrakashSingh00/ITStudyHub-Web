---
title: Python Unit 2: Lists, Tuples, Sets, Dictionaries, Functions and Modules
type: notes
description: Python's built-in collections and their methods, comprehensions, defining functions, argument types, scope, lambda, recursion, and importing and creating modules.
---
Most real programs work with groups of values, so Python gives you four powerful built-in collections: **lists**, **tuples**, **sets** and **dictionaries**. This unit explains each one, then shows how to organise code into reusable **functions** and **modules**. Expect questions comparing these collections and on function arguments in every exam.

## Lists

A **list** is an **ordered, mutable** collection that allows duplicates and mixed types: `[10, "IT", 3.5]`. Lists support indexing and slicing like strings.

| Method | Work |
|---|---|
| `append(x)` | Add `x` at the end |
| `insert(i, x)` | Insert `x` at index `i` |
| `extend(iterable)` | Add all items of another sequence |
| `remove(x)` | Remove the first occurrence of `x` |
| `pop(i)` | Remove and return the item at `i` (last item by default) |
| `sort()`, `reverse()` | Sort or reverse in place |
| `index(x)`, `count(x)` | Position of `x`, number of times `x` occurs |

```python
nums = [40, 10, 30]
nums.append(20)          # [40, 10, 30, 20]
nums.insert(0, 50)       # [50, 40, 10, 30, 20]
nums.extend([60, 10])    # [50, 40, 10, 30, 20, 60, 10]
nums.remove(10)          # first 10 removed
last = nums.pop()        # removes the last item, 10
nums.sort()
print(nums, last)
print(nums[1:3], nums[-1], len(nums), sum(nums), max(nums))
```

```text
[20, 30, 40, 50, 60] 10
[30, 40] 60 5 200 60
```

### List comprehension and copying

A **list comprehension** builds a list in one line: `[expression for item in iterable if condition]`.

Assigning a list to another name does **not** copy it; both names refer to the same list. Use `copy()` or slicing `[:]` for a separate copy.

```python
squares = [x * x for x in range(1, 6)]
evens = [x for x in range(10) if x % 2 == 0]
print(squares)
print(evens)

a = [1, 2, 3]
b = a            # same list, two names
c = a.copy()     # new list
b.append(4)
print(a, c)
```

```text
[1, 4, 9, 16, 25]
[0, 2, 4, 6, 8]
[1, 2, 3, 4] [1, 2, 3]
```

## Tuples

A **tuple** is an **ordered, immutable** collection: `(3, 4)`. Use it for fixed data such as coordinates or dates. Tuples are slightly faster than lists and can be used as dictionary keys. A one-element tuple needs a comma: `(5,)`.

**Packing** puts values into a tuple (`t = 1, 2`); **unpacking** takes them out (`a, b = t`).

```python
point = (3, 4)
x, y = point                  # unpacking
single = (5,)
not_tuple = (5)
print(x, y, type(single).__name__, type(not_tuple).__name__)
print(point.count(3), point.index(4))

a, b = 1, 2
a, b = b, a                   # swap with packing and unpacking
print(a, b)
```

```text
3 4 tuple int
1 1
2 1
```

## Sets

A **set** is an **unordered** collection of **unique** items: `{1, 2, 3}`. It is useful for removing duplicates and for fast membership tests. Sets have no indexing. An empty set is written `set()`, because `{}` creates an empty dictionary.

```python
a = {1, 2, 3, 4}
b = {3, 4, 5}
print(a | b)      # union
print(a & b)      # intersection
print(a - b)      # difference
print(a ^ b)      # symmetric difference
nums = [1, 2, 2, 3, 3, 3]
unique = set(nums)
unique.add(9)
print(sorted(unique), len(unique))
```

```text
{1, 2, 3, 4, 5}
{3, 4}
{1, 2}
{1, 2, 5}
[1, 2, 3, 9] 4
```

Since sets are unordered, do not depend on the order in which a set prints; use `sorted()` when order matters.

## Dictionaries

A **dictionary** stores **key: value** pairs: `{"name": "Asha", "roll": 7}`. Keys must be unique and immutable (strings, numbers, tuples); values can be anything. Since Python 3.7, dictionaries keep **insertion order**.

| Method | Work |
|---|---|
| `d[key]` | Get a value (raises `KeyError` if the key is missing) |
| `get(key, default)` | Get a value, or `default` if the key is missing |
| `keys()`, `values()`, `items()` | Views of keys, values, (key, value) pairs |
| `update(other)` | Add or change several pairs |
| `pop(key)` | Remove a key and return its value |

```python
student = {"name": "Asha", "roll": 7}
student["marks"] = 88          # add a new pair
student["roll"] = 8            # update an existing key
print(student)
print(student.get("city", "Not given"))
for key, value in student.items():
    print(key, "->", value)

freq = {}
for word in "to be or not to be".split():
    freq[word] = freq.get(word, 0) + 1
print(freq)
print({n: n * n for n in range(1, 4)})    # dictionary comprehension
```

```text
{'name': 'Asha', 'roll': 8, 'marks': 88}
Not given
name -> Asha
roll -> 8
marks -> 88
{'to': 2, 'be': 2, 'or': 1, 'not': 1}
{1: 1, 2: 4, 3: 9}
```

### Comparison of collections

| Feature | List | Tuple | Set | Dictionary |
|---|---|---|---|---|
| Brackets | `[ ]` | `( )` | `{ }` | `{key: value}` |
| Ordered | Yes | Yes | No | Yes (3.7+) |
| Mutable | Yes | No | Yes | Yes |
| Duplicates | Allowed | Allowed | Not allowed | Keys unique |
| Indexing | By position | By position | Not possible | By key |

## Functions

A **function** is a reusable, named block of code defined with `def`. It can take parameters and **return** a value; without a `return` statement it returns `None`. A string on the first line is a **docstring** that documents the function.

### Types of arguments

- **Positional**: matched by position: `area(5, 3)`.
- **Keyword**: matched by name: `area(width=3, length=5)`.
- **Default**: the parameter has a default value: `def area(length, width=1)`.
- **Variable-length**: `*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dictionary.

```python
def area(length, width=1):
    """Return the area of a rectangle."""
    return length * width

def total(*args):
    return sum(args)

def profile(**kwargs):
    for k, v in kwargs.items():
        print(f"{k} = {v}")

def min_max(values):
    return min(values), max(values)     # returns a tuple

print(area(5, 3), area(5), area(width=2, length=6))
print(total(1, 2, 3, 4))
profile(name="Ravi", course="BCA")
low, high = min_max([4, 9, 1])
print(low, high)
```

```text
15 5 12
10
name = Ravi
course = BCA
1 9
```

### Scope of variables

Python looks up names in the **LEGB** order: **L**ocal, **E**nclosing function, **G**lobal, **B**uilt-in. Assigning to a name inside a function makes it local, unless you declare it `global`.

```python
count = 0

def increase():
    global count          # use the global variable
    count += 1

def show():
    count = 100           # new local variable; global is unchanged
    print("inside:", count)

increase()
increase()
show()
print("outside:", count)
```

```text
inside: 100
outside: 2
```

### Lambda functions and recursion

A **lambda** is a small anonymous function with one expression: `lambda x: x * x`. It is often used with `map()`, `filter()` and `sorted()`. Python functions can also be **recursive** (call themselves); the default recursion limit is about 1000 calls.

```python
square = lambda x: x * x
nums = [1, 2, 3, 4, 5, 6]
print(square(7))
print(list(map(lambda x: x * 10, nums)))
print(list(filter(lambda x: x % 2 == 0, nums)))
print(sorted(["kiwi", "apple", "fig"], key=len))

def factorial(n):
    return 1 if n <= 1 else n * factorial(n - 1)

print(factorial(5))
```

```text
49
[10, 20, 30, 40, 50, 60]
[2, 4, 6]
['fig', 'kiwi', 'apple']
120
```

## Modules and packages

A **module** is a `.py` file containing functions, classes and variables. Modules let you split a big program into files and reuse code.

- `import math` then `math.sqrt(16)`
- `from math import sqrt, pi` then `sqrt(16)`
- `import datetime as dt` gives the module a short alias

```python
import math
from math import sqrt, pi
import datetime as dt

print(math.factorial(5), sqrt(49), round(pi, 2))
print(math.ceil(4.2), math.floor(4.8))
print(dt.date(2024, 1, 26).strftime("%d-%m-%Y"))
```

```text
120 7.0 3.14
5 4
26-01-2024
```

### Creating your own module

File `mymath.py`:

```python
PI = 3.14159

def cube(n):
    return n ** 3

if __name__ == "__main__":
    print("Testing cube:", cube(2))
```

File `main.py`, in the same folder:

```python
import mymath

print(mymath.cube(3))
print(mymath.PI)
```

Running `python main.py` prints:

```text
27
3.14159
```

When a file is run directly, its `__name__` is `"__main__"`; when it is imported, `__name__` is the module name. So the test line in `mymath.py` runs only with `python mymath.py`, not on import.

A **package** is a folder of modules, usually with an `__init__.py` file, imported as `import package.module`. Third-party packages are installed with **pip**, for example `pip install requests`.

## Quick revision

- List: ordered, mutable; tuple: ordered, immutable; set: unordered, unique; dict: key-value pairs.
- `(5,)` is a tuple, `(5)` is just an int; `{}` is an empty dict, `set()` an empty set.
- `b = a` shares one list; use `a.copy()` for a real copy.
- `*args` collects a tuple, `**kwargs` collects a dictionary.
- Use `global` to change a global variable inside a function.
- A lambda is a one-expression anonymous function.
- `if __name__ == "__main__":` runs code only when the file is executed directly.

## Important exam questions

1. Differentiate list, tuple, set and dictionary with examples.
2. Explain any six list methods with examples. What is list comprehension?
3. Explain set operations in Python with a program.
4. Write a program to count the frequency of each word in a sentence using a dictionary.
5. Explain positional, keyword, default and variable-length arguments with examples.
6. What is the scope of a variable? Explain the LEGB rule and the `global` keyword.
7. What is a lambda function? Explain `map()` and `filter()` with examples.
8. What is a module? How do you create and import a user-defined module?
