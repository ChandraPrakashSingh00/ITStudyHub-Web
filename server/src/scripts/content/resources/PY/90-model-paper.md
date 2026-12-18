---
title: Python Programming model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. Give any two differences between a list and a tuple.
2. What is the output of this code?

   ```python
   print(7 // 2, -7 // 2, 7 % 3, 2 ** 3 ** 2)
   ```

3. What is the output of this code?

   ```python
   s = "Python"
   print(s[1:4], s[-2:], s[::-2])
   ```

4. What is the use of the `pass` statement? Give an example.
5. What are `*args` and `**kwargs` in a function definition?
6. What is the output of this code?

   ```python
   def f(x, items=[]):
       items.append(x)
       return items

   print(f(1), f(2))
   ```

7. What is a lambda function? Give an example.
8. What is `self` in a Python class?
9. Differentiate between the `"w"` and `"a"` file opening modes.
10. What is the output of this code?

    ```python
    try:
        print(int("12a"))
    except ValueError:
        print("Invalid")
    finally:
        print("End")
    ```

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain the features of Python and list any four areas where it is used.
2. Explain `for` and `while` loops in Python with `break`, `continue` and the loop `else` clause.
3. Explain any five string methods with examples.
4. Differentiate list, tuple, set and dictionary with examples.
5. Explain positional, keyword, default and variable-length arguments with examples.
6. How is encapsulation achieved in Python? Explain public, protected and private members and name mangling.

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. (a) Explain the built-in data types of Python. Differentiate mutable and immutable types with examples. (6)

   (b) Write a program to check whether a given number is an Armstrong number. (4)
2. (a) Write a program to count the frequency of each character in a string using a dictionary. (5)

   (b) Explain set operations in Python (union, intersection, difference, symmetric difference) with a program. (5)
3. (a) What is a module? How do you create and import a user-defined module? Explain the use of `if __name__ == "__main__":`. (6)

   (b) Explain `lambda` with `map()` and `filter()` using examples. (4)
4. (a) Explain the types of inheritance in Python. Write a program that shows method overriding and the use of `super()`. (6)

   (b) What is operator overloading? Write a class `Point` that overloads the `+` operator. (4)
5. (a) Explain exception handling using `try`, `except`, `else` and `finally`. Write a program that defines and raises a custom exception. (5)

   (b) Write a program to copy the contents of one text file into another and print the number of lines copied. (5)

## Answer hints for Section A

1. A list is mutable and written with `[ ]`; a tuple is immutable and written with `( )`. Tuples are slightly faster and can be used as dictionary keys.
2. Output: `3 -4 1 512`. `//` is floor division (rounds down, so -3.5 becomes -4), and `**` is right-associative, so `2 ** 3 ** 2` is `2 ** 9`.
3. Output: `yth on nhy`. `s[1:4]` takes indexes 1 to 3, `s[-2:]` takes the last two characters, and `s[::-2]` walks backwards from the end taking every second character.
4. `pass` is a null statement used where a statement is required but nothing should happen, for example an empty function body: `def todo(): pass`.
5. `*args` collects extra positional arguments into a tuple; `**kwargs` collects extra keyword arguments into a dictionary.
6. Output: `[1, 2] [1, 2]`. The default list is created once, when the function is defined, so both calls append to and return the same list. Use `items=None` and create a new list inside the function to avoid this.
7. A small anonymous function with a single expression, for example `square = lambda x: x * x`, then `square(4)` gives 16.
8. `self` refers to the current object. It is the first parameter of every instance method and is used to access the object's attributes and methods.
9. `"w"` creates the file or erases its old content before writing; `"a"` keeps the old content and adds new data at the end.
10. Output: `Invalid` then `End`. `int("12a")` raises `ValueError`, which is handled, and the `finally` block always runs.
