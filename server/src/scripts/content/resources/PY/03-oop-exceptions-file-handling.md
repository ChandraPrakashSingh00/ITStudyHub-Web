---
title: Python Unit 3: OOP, Exception Handling and File Handling
type: notes
description: Classes, objects and __init__, encapsulation, inheritance and super(), polymorphism and operator overloading, try-except-else-finally, custom exceptions and file I/O.
---
Python fully supports **object-oriented programming**: you can define classes, create objects, inherit from other classes and override methods. This unit covers OOP in Python, then **exception handling** for dealing with run-time errors, and **file handling** for saving and reading data. These topics are common in both theory papers and practical exams.

## Classes and objects

A **class** is a blueprint that defines **attributes** (data) and **methods** (functions inside a class). An **object** is an instance of a class.

- `__init__()` is the **constructor**. It runs automatically when an object is created and sets up the instance attributes.
- `self` refers to the **current object**. It must be the first parameter of every instance method (Python passes it automatically).
- **Instance variables** (`self.name`) belong to one object. **Class variables** are defined directly in the class and are shared by all objects.
- `__str__()` returns the text shown when the object is printed.

```python
class Student:
    course = "BCA"                       # class variable (shared)

    def __init__(self, name, marks):     # constructor
        self.name = name                 # instance variables
        self.marks = marks

    def result(self):
        return "Pass" if self.marks >= 40 else "Fail"

    def __str__(self):
        return f"{self.name} ({self.marks})"

s1 = Student("Asha", 85)
s2 = Student("Ravi", 32)
print(s1, s1.result())
print(s2, s2.result())
print(Student.course, s1.course)
```

```text
Asha (85) Pass
Ravi (32) Fail
BCA BCA
```

Python also has `@classmethod` (receives the class as `cls`) and `@staticmethod` (receives neither the object nor the class).

## Encapsulation

Python has no `private` keyword. It uses naming conventions instead:

| Name | Meaning |
|---|---|
| `name` | Public: use from anywhere |
| `_name` | Protected by convention: "internal, please do not use from outside" |
| `__name` | Private: Python changes the name to `_ClassName__name` (**name mangling**) so it is hard to access from outside |

The `@property` decorator lets a method be read like an attribute, which is a clean way to give read-only access.

```python
class Account:
    def __init__(self, owner, balance=0):
        self.owner = owner           # public
        self.__balance = balance     # private (name mangled)

    def deposit(self, amount):
        if amount > 0:
            self.__balance += amount

    @property
    def balance(self):               # read-only access
        return self.__balance

acc = Account("Meena", 500)
acc.deposit(250)
acc.deposit(-50)                     # ignored by the check
print(acc.balance)
print(hasattr(acc, "__balance"), hasattr(acc, "_Account__balance"))
```

```text
750
False True
```

## Inheritance

**Inheritance** lets a child class reuse and extend a parent class: `class Child(Parent):`. The child can **override** a parent method by defining a method with the same name. `super()` calls the parent's version, most often in `__init__`.

Python supports all types: **single**, **multilevel**, **hierarchical**, **multiple** (a class with several parents) and **hybrid**.

```python
class Person:
    def __init__(self, name):
        self.name = name

    def info(self):
        return f"Name: {self.name}"

class Employee(Person):
    def __init__(self, name, salary):
        super().__init__(name)          # call the parent constructor
        self.salary = salary

    def info(self):                     # method overriding
        return super().info() + f", Salary: {self.salary}"

e = Employee("Arjun", 40000)
print(e.info())
print(isinstance(e, Person), issubclass(Employee, Person))
```

```text
Name: Arjun, Salary: 40000
True True
```

### Multiple inheritance and MRO

With multiple inheritance, Python searches for a method using the **Method Resolution Order (MRO)**: the class itself, then its parents from left to right, and so on (C3 linearisation). You can see it with `ClassName.__mro__` or `ClassName.mro()`.

```python
class A:
    def hello(self):
        return "A"

class B(A):
    def hello(self):
        return "B"

class C(A):
    def hello(self):
        return "C"

class D(B, C):
    pass

print(D().hello())
print([cls.__name__ for cls in D.__mro__])
```

```text
B
['D', 'B', 'C', 'A', 'object']
```

## Polymorphism and abstraction

**Polymorphism** means the same operation works differently for different types.

- **Duck typing**: Python does not check an object's class, only whether it has the method being called ("if it walks like a duck and quacks like a duck...").
- **Operator overloading**: special methods such as `__add__` (for `+`), `__eq__` (for `==`) and `__len__` (for `len()`) define how operators work on your objects.
- **Built-in polymorphism**: `len()` works on strings, lists and dictionaries alike.

```python
class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __add__(self, other):           # overloads +
        return Vector(self.x + other.x, self.y + other.y)

    def __str__(self):
        return f"({self.x}, {self.y})"

class Dog:
    def sound(self):
        return "Woof"

class Cat:
    def sound(self):
        return "Meow"

print(Vector(1, 2) + Vector(3, 4))
for animal in (Dog(), Cat()):           # duck typing
    print(animal.sound())
print(len("abc"), len([1, 2]))
```

```text
(4, 6)
Woof
Meow
3 2
```

**Abstraction**: the `abc` module provides `ABC` and `@abstractmethod`. A class with an abstract method cannot be instantiated; subclasses must implement the method.

```python
from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self):
        pass

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(4).area())
try:
    Shape()
except TypeError:
    print("Cannot create an object of an abstract class")
```

```text
16
Cannot create an object of an abstract class
```

## Exception handling

**Syntax errors** are mistakes in the code's structure and stop the program before it runs. **Exceptions** are errors that happen while the program runs. If an exception is not handled, Python prints a traceback and stops.

| Exception | When it occurs |
|---|---|
| `ZeroDivisionError` | Dividing by zero |
| `ValueError` | Right type, wrong value: `int("abc")` |
| `TypeError` | Wrong type: `"5" + 2` |
| `IndexError` | List index out of range |
| `KeyError` | Missing dictionary key |
| `NameError` | Using an undefined variable |
| `FileNotFoundError` | Opening a file that does not exist for reading |

### try, except, else, finally

- **try**: code that may raise an exception.
- **except**: handles a specific exception (you can have several).
- **else**: runs only if **no** exception occurred.
- **finally**: **always** runs; used for clean-up.

```python
def divide(a, b):
    try:
        result = a / b
    except ZeroDivisionError:
        print("Cannot divide by zero")
    except TypeError as e:
        print("Type problem:", e)
    else:
        print("Result:", result)
    finally:
        print("Done")

divide(10, 4)
divide(5, 0)
divide("5", 2)
```

```text
Result: 2.5
Done
Cannot divide by zero
Done
Type problem: unsupported operand type(s) for /: 'str' and 'int'
Done
```

### raise and custom exceptions

`raise` throws an exception yourself. A **custom exception** is a class that inherits from `Exception`.

```python
class InvalidAgeError(Exception):
    """Raised when an age is outside the allowed range."""

def set_age(age):
    if not 0 < age < 120:
        raise InvalidAgeError(f"{age} is not a valid age")
    return age

for value in (25, -3):
    try:
        print("Age set to", set_age(value))
    except InvalidAgeError as e:
        print("Error:", e)
```

```text
Age set to 25
Error: -3 is not a valid age
```

## File handling

Use `open(filename, mode)` to get a file object. The **`with` statement** closes the file automatically, even if an error occurs, so always prefer it.

| Mode | Meaning |
|---|---|
| `"r"` | Read (default); error if the file does not exist |
| `"w"` | Write; creates the file or **erases** existing content |
| `"a"` | Append at the end; creates the file if needed |
| `"x"` | Create a new file; error if it already exists |
| `"r+"` | Read and write |
| `"b"` / `"t"` | Binary or text mode, added to another mode: `"rb"`, `"wb"` |

Reading methods: `read()` (whole file as one string), `readline()` (one line), `readlines()` (list of lines), or loop over the file object line by line. Writing methods: `write(string)` and `writelines(list_of_strings)`. `seek(pos)` moves the file pointer and `tell()` returns its position.

```python
with open("marks.txt", "w") as f:
    f.write("Asha,85\n")
    f.writelines(["Ravi,72\n", "Meena,91\n"])

with open("marks.txt", "a") as f:
    f.write("Arjun,64\n")

with open("marks.txt") as f:              # default mode "r"
    for line in f:
        name, marks = line.strip().split(",")
        print(f"{name:<6} {marks}")

with open("marks.txt") as f:
    first = f.readline()
    rest = f.readlines()
print(first.strip(), "|", len(rest), "more lines")

try:
    with open("missing.txt") as f:
        print(f.read())
except FileNotFoundError:
    print("missing.txt not found")
```

```text
Asha   85
Ravi   72
Meena  91
Arjun  64
Asha,85 | 3 more lines
missing.txt not found
```

The `os` module helps with files and folders: `os.path.exists(path)`, `os.remove(path)`, `os.rename(old, new)` and `os.listdir(folder)`.

## Quick revision

- `__init__` is the constructor; `self` is the current object.
- Class variables are shared; instance variables belong to one object.
- `__name` triggers name mangling to `_ClassName__name`.
- `super()` calls the parent class; MRO decides the search order in multiple inheritance.
- Operator overloading uses special methods like `__add__` and `__str__`.
- `else` runs when no exception occurs; `finally` always runs.
- Mode `"w"` erases the file, `"a"` appends; `with` closes the file automatically.

## Important exam questions

1. Explain class, object, constructor and `self` in Python with a program.
2. Differentiate class variables and instance variables.
3. How is encapsulation achieved in Python? Explain name mangling.
4. Explain the types of inheritance in Python. What is MRO?
5. What is operator overloading? Write a program to overload the `+` operator.
6. Explain try, except, else and finally with an example. How do you create a custom exception?
7. Explain the different file opening modes in Python.
8. Write a program to count the number of lines, words and characters in a text file.
