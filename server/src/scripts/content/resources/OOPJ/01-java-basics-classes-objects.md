---
title: Java OOP Unit 1: Java Basics, Classes, Objects and Constructors
type: notes
description: Java features, JDK/JRE/JVM, data types and casting, control statements, classes and objects, constructors, this, static members and access modifiers.
---
Java is a high-level, **object-oriented** language created by a team led by **James Gosling** at Sun Microsystems (now part of Oracle) and released in 1995. Its main promise is "**write once, run anywhere**": Java code is compiled to bytecode that runs on any machine with a Java Virtual Machine. This unit covers the Java platform, basic syntax and the core of OOP: classes, objects and constructors.

## Introduction to Java

### Features of Java

- **Object-oriented**: everything is organised around classes and objects.
- **Platform independent**: compiled bytecode (`.class` file) runs on any JVM.
- **Simple and familiar**: syntax similar to C/C++, but no explicit pointers or operator overloading.
- **Robust**: strong type checking, exception handling and automatic **garbage collection**.
- **Secure**: bytecode is verified before running; no direct memory access.
- **Multithreaded**: built-in support for running tasks in parallel.

### JDK, JRE and JVM

| Term | Full form | What it contains / does |
|---|---|---|
| **JVM** | Java Virtual Machine | Loads, verifies and runs bytecode; converts it to machine code (using an interpreter and JIT compiler) |
| **JRE** | Java Runtime Environment | JVM + core class libraries; enough to **run** Java programs |
| **JDK** | Java Development Kit | JRE + development tools (`javac`, `java`, `javadoc`, `jar`); needed to **write and compile** programs |

### First program

```java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}
```

```text
Hello, Java!
```

Save as `Hello.java` (the file name must match the public class), compile with `javac Hello.java` to get `Hello.class` (bytecode), then run with `java Hello`.

- `public`: the JVM can call `main` from outside the class.
- `static`: `main` can run without creating an object.
- `void`: `main` returns nothing.
- `String[] args`: command-line arguments.

## Data types and type casting

Java has **8 primitive types**. Everything else (String, arrays, classes) is a **reference type**.

| Type | Size | Default value (fields) | Example |
|---|---|---|---|
| `byte` | 1 byte | 0 | `byte b = 100;` |
| `short` | 2 bytes | 0 | `short s = 3000;` |
| `int` | 4 bytes | 0 | `int n = 50000;` |
| `long` | 8 bytes | 0L | `long l = 9000000000L;` |
| `float` | 4 bytes | 0.0f | `float f = 3.5f;` |
| `double` | 8 bytes | 0.0 | `double d = 3.14159;` |
| `char` | 2 bytes (Unicode) | `'\u0000'` | `char c = 'A';` |
| `boolean` | JVM-dependent | false | `boolean ok = true;` |

Unlike C, these sizes are the **same on every platform**. Default values apply only to fields; local variables must be given a value before use.

- **Widening (implicit)**: smaller to larger type, done automatically: `byte → short → int → long → float → double`.
- **Narrowing (explicit)**: larger to smaller, needs a cast and may lose data.

```java
public class CastDemo {
    public static void main(String[] args) {
        int i = 100;
        double d = i;                 // widening: automatic
        double price = 99.99;
        int whole = (int) price;      // narrowing: decimal part is dropped
        byte b = (byte) 130;          // out of byte range: wraps around
        char c = 'A';
        int code = c + 2;             // char is promoted to int
        System.out.println(d + " " + whole + " " + b + " " + code + " " + (char) code);
    }
}
```

```text
100.0 99 -126 67 C
```

## Control statements

Java has the same `if`, `if-else`, `switch`, `for`, `while`, `do-while`, `break` and `continue` as C. Two useful additions are the **enhanced for loop** (for-each) and the **switch expression** (Java 14+).

```java
public class ControlDemo {
    public static void main(String[] args) {
        int[] marks = {45, 82, 67};
        for (int m : marks) {                       // enhanced for loop
            String result = (m >= 50) ? "Pass" : "Fail";
            System.out.println(m + " -> " + result);
        }

        int day = 3;
        String type = switch (day) {                // switch expression
            case 1, 7 -> "Weekend";
            case 2, 3, 4, 5, 6 -> "Weekday";
            default -> "Invalid";
        };
        System.out.println("Day " + day + " is a " + type);
    }
}
```

```text
45 -> Fail
82 -> Pass
67 -> Pass
Day 3 is a Weekday
```

## Classes and objects

- A **class** is a blueprint or template. It defines **fields** (data) and **methods** (behaviour).
- An **object** is an instance of a class, created at run time with the `new` keyword. Each object has its own copy of the instance fields.
- A **reference variable** (like `s1` below) stores the reference to an object, not the object itself.

```java
class Student {
    String name;          // instance variables
    int roll;

    void display() {      // instance method
        System.out.println(roll + ": " + name);
    }
}

public class StudentDemo {
    public static void main(String[] args) {
        Student s1 = new Student();
        s1.name = "Asha";
        s1.roll = 1;

        Student s2 = new Student();
        s2.name = "Ravi";
        s2.roll = 2;

        s1.display();
        s2.display();
    }
}
```

```text
1: Asha
2: Ravi
```

## Constructors

A **constructor** is a special method that initialises a new object. It runs automatically when you use `new`.

**Rules:**

- Its name is the same as the class name.
- It has **no return type**, not even `void`.
- If you write no constructor, the compiler adds a **default constructor** with no parameters. If you write any constructor, it does not add one.
- Constructors can be **overloaded** (several constructors with different parameter lists).

### Types and the this keyword

- **Default (no-argument) constructor**: takes no parameters.
- **Parameterized constructor**: takes values to set the fields.
- **Copy constructor**: Java has no built-in one, but you can write a constructor that takes an object of the same class.

The `this` keyword refers to the **current object**. It is used to separate fields from parameters with the same name (`this.length = length`) and to call another constructor of the same class (`this(...)`, which must be the first statement).

```java
class Box {
    double length, width;

    Box() {                                // no-argument constructor
        this(1, 1);                        // calls Box(double, double)
    }

    Box(double length, double width) {     // parameterized constructor
        this.length = length;
        this.width = width;
    }

    Box(Box other) {                       // copy-style constructor
        this(other.length, other.width);
    }

    double area() {
        return length * width;
    }
}

public class BoxDemo {
    public static void main(String[] args) {
        Box b1 = new Box();
        Box b2 = new Box(4, 2.5);
        Box b3 = new Box(b2);
        System.out.println(b1.area() + " " + b2.area() + " " + b3.area());
    }
}
```

```text
1.0 10.0 10.0
```

| Constructor | Method |
|---|---|
| Same name as the class | Any valid name |
| No return type | Must have a return type (or `void`) |
| Called automatically by `new` | Called explicitly |
| Not inherited | Inherited (unless private) |

## The static keyword

A `static` member belongs to the **class**, not to any one object.

- **Static variable**: one shared copy for all objects (for example, a counter).
- **Static method**: called with the class name; it cannot use `this` or instance fields directly.
- **Static block**: runs once when the class is loaded, used to initialise static data.

```java
class Counter {
    static int count = 0;     // shared by all objects
    int id;                   // separate for each object

    static {
        System.out.println("Counter class loaded");
    }

    Counter() {
        count++;
        id = count;
    }

    static void showCount() {
        System.out.println("Objects created: " + count);
    }
}

public class StaticDemo {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        Counter c = new Counter();
        System.out.println("Ids: " + a.id + ", " + b.id + ", " + c.id);
        Counter.showCount();
    }
}
```

```text
Counter class loaded
Ids: 1, 2, 3
Objects created: 3
```

## Access modifiers and encapsulation

| Modifier | Same class | Same package | Subclass in other package | Any class |
|---|---|---|---|---|
| `private` | Yes | No | No | No |
| default (no keyword) | Yes | Yes | No | No |
| `protected` | Yes | Yes | Yes | No |
| `public` | Yes | Yes | Yes | Yes |

**Encapsulation** means keeping fields `private` and allowing access only through public methods (getters and setters), which can check the data.

```java
class Account {
    private double balance;           // hidden from other classes

    public void deposit(double amount) {
        if (amount > 0)
            balance += amount;
    }

    public double getBalance() {
        return balance;
    }
}

public class BankDemo {
    public static void main(String[] args) {
        Account acc = new Account();
        acc.deposit(500);
        acc.deposit(-100);            // rejected by the check
        System.out.println("Balance: " + acc.getBalance());
    }
}
```

```text
Balance: 500.0
```

**Garbage collection**: when no reference points to an object, the JVM's garbage collector frees its memory automatically. You can request it with `System.gc()`, but the JVM decides when it actually runs.

## Quick revision

- Java source compiles to bytecode, which the JVM runs on any platform.
- JDK = JRE + development tools; JRE = JVM + libraries.
- Java has 8 primitive types with fixed sizes; `char` is 2 bytes (Unicode).
- Widening is automatic; narrowing needs an explicit cast.
- A constructor has the class name and no return type; `this(...)` must be its first statement.
- Static members belong to the class and are shared by all objects.
- Encapsulation = private fields + public getters and setters.

## Important exam questions

1. Explain the features of Java. Why is Java called platform independent?
2. Differentiate JDK, JRE and JVM.
3. Explain the primitive data types of Java and type casting with examples.
4. What is a class and an object? Write a Java program to create and use objects of a class.
5. What is a constructor? Explain its types and constructor overloading with a program.
6. Explain the uses of the `this` keyword.
7. Explain static variables, static methods and static blocks with an example.
8. Explain the access modifiers in Java with a table.
