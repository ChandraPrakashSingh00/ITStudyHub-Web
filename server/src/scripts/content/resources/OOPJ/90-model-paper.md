---
title: Object Oriented Programming with Java model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. Why is Java called a platform-independent language?
2. Differentiate between JDK and JRE.
3. What is the output of this code?

   ```java
   int a = 10, b = 3;
   System.out.println(a / b + " " + a % b + " " + (double) a / b);
   ```

4. What is a constructor? How is it different from a method?
5. Give two uses of the `super` keyword.
6. What is the output of this code?

   ```java
   class A { void show() { System.out.println("A"); } }
   class B extends A { void show() { System.out.println("B"); } }

   // inside main():
   A obj = new B();
   obj.show();
   ```

7. Give any two differences between an abstract class and an interface.
8. Differentiate between checked and unchecked exceptions with one example of each.
9. What is the difference between calling `start()` and calling `run()` on a thread?
10. What is the output of this code? (Assume `java.util.*` is imported.)

    ```java
    List<Integer> list = new ArrayList<>(List.of(3, 1, 2));
    Collections.sort(list);
    list.add(0, 9);
    System.out.println(list);
    ```

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain any five features of Java.
2. What is constructor overloading? Explain with a program that also uses `this()`.
3. Explain the `static` keyword with static variables, static methods and static blocks.
4. What is dynamic method dispatch? Explain with an example program.
5. Differentiate `throw` and `throws`. Write a program to create and use a user-defined exception.
6. Differentiate `ArrayList` and `LinkedList`. Write a program to store five names in an `ArrayList` and print them in sorted order.

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. (a) Explain JDK, JRE and JVM. Describe how a Java program is compiled and executed. (6)

   (b) Explain widening and narrowing type casting in Java with examples. (4)
2. What is inheritance? Explain the types of inheritance supported in Java. Write a program to demonstrate multilevel inheritance in which each constructor uses `super`. (10)
3. (a) What is an interface? How does Java achieve multiple inheritance using interfaces? Explain with a program. (6)

   (b) Explain the steps to create and use a user-defined package. (4)
4. (a) Explain exception handling in Java using `try`, `catch` and `finally`, with a program that handles more than one type of exception. (5)

   (b) Explain the life cycle of a thread with a neat diagram. (5)
5. (a) What is synchronization? Write a program in which two threads safely increment a shared counter. (6)

   (b) Write a program that uses a `HashMap` to count how many times each word appears in a sentence. (4)

## Answer hints for Section A

1. `javac` compiles source code to bytecode (`.class`), and the same bytecode runs on any machine that has a JVM: "write once, run anywhere".
2. JRE = JVM + core libraries, enough to run programs. JDK = JRE + development tools such as `javac`, `jar` and `javadoc`, needed to write and compile programs.
3. Output: `3 1 3.3333333333333335`. `10 / 3` is integer division, `10 % 3` is the remainder, and the cast makes the last division a `double` division.
4. A constructor initialises a new object; it has the class's name, no return type and is called automatically by `new`. A method can have any name, has a return type and is called explicitly.
5. `super(...)` calls the parent class constructor; `super.method()` calls the parent's version of an overridden method (it can also access a hidden parent field).
6. Output: `B`. The reference type is `A`, but the object is a `B`, so the overridden method of `B` runs (run-time polymorphism).
7. An abstract class can have constructors, instance variables and concrete methods, and a class can extend only one. An interface has only constants (plus abstract, default, static and private methods), and a class can implement many.
8. Checked exceptions are checked by the compiler and must be caught or declared (`IOException`); unchecked exceptions are `RuntimeException` subclasses, not checked at compile time (`ArithmeticException`).
9. `start()` creates a new thread, which then calls `run()`. Calling `run()` directly just executes it in the current thread like an ordinary method.
10. Output: `[9, 1, 2, 3]`. The list is sorted to `[1, 2, 3]`, then 9 is inserted at index 0.
