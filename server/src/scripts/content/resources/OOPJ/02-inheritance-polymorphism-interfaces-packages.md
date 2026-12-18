---
title: Java OOP Unit 2: Inheritance, Polymorphism, Abstract Classes, Interfaces and Packages
type: notes
description: Types of inheritance, super, method overriding and dynamic dispatch, overloading, final, abstract classes, interfaces and user-defined packages in Java.
---
Inheritance and polymorphism let you reuse code and write programs that work with many related types through one common reference. This unit explains how Java supports them, how **abstract classes** and **interfaces** describe what a class must do, and how **packages** organise classes into folders.

## Inheritance

**Inheritance** lets a new class (the **subclass** or child) acquire the fields and methods of an existing class (the **superclass** or parent) using the `extends` keyword. It models an **IS-A** relationship: a `Student` IS-A `Person`.

Benefits: code reuse, method overriding (run-time polymorphism) and a clear class hierarchy.

### Types of inheritance

| Type | Structure | Supported with classes? |
|---|---|---|
| Single | B extends A | Yes |
| Multilevel | C extends B, B extends A | Yes |
| Hierarchical | B and C both extend A | Yes |
| Multiple | C extends A and B | **No** (only through interfaces) |
| Hybrid | Mix of the above | Only through interfaces |

Java does not allow a class to extend two classes, because if both parents had the same method, the child would not know which one to use. This is called the **diamond problem**.

### The super keyword

- `super(...)` calls the parent class constructor. It must be the **first statement** in the child constructor. If you do not write it, the compiler inserts `super()` automatically.
- `super.method()` calls the parent's version of an overridden method.
- `super.field` accesses a parent field hidden by a child field with the same name.

Constructors run from **parent to child**.

```java
class Person {
    String name;

    Person(String name) {
        this.name = name;
        System.out.println("Person constructor");
    }

    void show() {
        System.out.println("Name: " + name);
    }
}

class Student extends Person {
    int roll;

    Student(String name, int roll) {
        super(name);                  // parent constructor first
        this.roll = roll;
        System.out.println("Student constructor");
    }

    @Override
    void show() {
        super.show();                 // parent version
        System.out.println("Roll: " + roll);
    }
}

public class InheritDemo {
    public static void main(String[] args) {
        Student s = new Student("Asha", 7);
        s.show();
    }
}
```

```text
Person constructor
Student constructor
Name: Asha
Roll: 7
```

## Polymorphism

**Polymorphism** means "one name, many forms". Java has two kinds:

| Compile-time (static) | Run-time (dynamic) |
|---|---|
| Achieved by **method overloading** | Achieved by **method overriding** |
| Method chosen by the compiler from the argument types | Method chosen by the JVM from the actual object type |
| Same class (usually) | Parent and child classes |
| Faster, less flexible | Slightly slower, more flexible |

### Method overloading

Same method name, **different parameter lists** (number, type or order of parameters). The return type alone cannot distinguish overloaded methods.

```java
public class OverloadDemo {
    static int add(int a, int b) { return a + b; }
    static double add(double a, double b) { return a + b; }
    static int add(int a, int b, int c) { return a + b + c; }

    public static void main(String[] args) {
        System.out.println(add(2, 3));
        System.out.println(add(2.5, 3.5));
        System.out.println(add(1, 2, 3));
    }
}
```

```text
5
6.0
6
```

### Method overriding and dynamic method dispatch

A subclass **overrides** a method when it gives a new body to a parent method with the **same name, parameters and return type** (or a subtype of it).

**Rules for overriding:**

- The access level cannot be more restrictive (a `public` method cannot become `protected`).
- `private`, `static` and `final` methods cannot be overridden.
- Use the `@Override` annotation so the compiler checks the signature.

**Dynamic method dispatch**: when a **parent reference** points to a **child object**, the call to an overridden method is resolved at run time based on the actual object.

```java
class Shape {
    double area() { return 0; }
}

class Circle extends Shape {
    double r;
    Circle(double r) { this.r = r; }
    @Override
    double area() { return 3.14 * r * r; }
}

class Rectangle extends Shape {
    double l, w;
    Rectangle(double l, double w) { this.l = l; this.w = w; }
    @Override
    double area() { return l * w; }
}

public class DispatchDemo {
    public static void main(String[] args) {
        Shape[] shapes = { new Circle(2), new Rectangle(3, 4), new Shape() };
        for (Shape s : shapes)              // parent reference, child objects
            System.out.println(s.getClass().getSimpleName() + " area = " + s.area());
    }
}
```

```text
Circle area = 12.56
Rectangle area = 12.0
Shape area = 0.0
```

## The final keyword

| Used with | Effect |
|---|---|
| Variable | Becomes a constant; can be assigned only once |
| Method | Cannot be overridden |
| Class | Cannot be extended (for example, `String` is final) |

```java
final class MathUtil {                    // cannot be extended
    static final double PI = 3.14159;     // constant
    static double circleArea(double r) { return PI * r * r; }
}

public class FinalDemo {
    public static void main(String[] args) {
        final int limit = 10;
        // limit = 20;    // compile error: cannot assign a value to final variable
        System.out.println("Limit: " + limit);
        System.out.println("Area: " + MathUtil.circleArea(1));
    }
}
```

```text
Limit: 10
Area: 3.14159
```

## Abstract classes

An **abstract class** is declared with `abstract` and **cannot be instantiated**. It can contain:

- **abstract methods** (no body), which every concrete subclass must implement, and
- normal methods, fields and constructors.

Use an abstract class when related classes share some code but each must supply some behaviour of its own. This is **abstraction**: showing what an object does and hiding how.

```java
abstract class Employee {
    String name;

    Employee(String name) {          // abstract classes can have constructors
        this.name = name;
    }

    abstract double salary();        // no body

    void print() {                   // concrete method
        System.out.println(name + " earns " + salary());
    }
}

class FullTime extends Employee {
    FullTime(String name) { super(name); }
    double salary() { return 50000; }
}

class PartTime extends Employee {
    int hours;
    PartTime(String name, int hours) { super(name); this.hours = hours; }
    double salary() { return hours * 400; }
}

public class AbstractDemo {
    public static void main(String[] args) {
        Employee e1 = new FullTime("Meena");
        Employee e2 = new PartTime("Arjun", 60);
        e1.print();
        e2.print();
        // new Employee("X");  // compile error: Employee is abstract
    }
}
```

```text
Meena earns 50000.0
Arjun earns 24000.0
```

## Interfaces

An **interface** is a contract: it lists methods that an implementing class must provide. A class uses `implements`, and **one class can implement many interfaces**, which is how Java supports multiple inheritance of type.

- Methods without a body are `public abstract` by default.
- Variables are `public static final` (constants) by default.
- Java 8 added `default` and `static` methods with a body; Java 9 added `private` methods.
- An interface can extend other interfaces.

```java
interface Payable {
    double TAX = 0.1;                 // public static final
    double amount();                  // public abstract

    default void receipt() {          // default method (Java 8+)
        System.out.println("Paid: " + amount() + ", tax: " + amount() * TAX);
    }
}

interface Printable {
    void print();
}

class Invoice implements Payable, Printable {
    public double amount() { return 2000; }
    public void print() { System.out.println("Invoice printed"); }
}

public class InterfaceDemo {
    public static void main(String[] args) {
        Invoice inv = new Invoice();
        inv.print();
        inv.receipt();
        Payable p = inv;              // interface reference
        System.out.println(p.amount());
    }
}
```

```text
Invoice printed
Paid: 2000.0, tax: 200.0
2000.0
```

| Abstract class | Interface |
|---|---|
| `abstract class` keyword, used with `extends` | `interface` keyword, used with `implements` |
| Can have abstract and concrete methods | Abstract methods, plus `default`, `static` and `private` methods |
| Can have instance variables of any kind | Only `public static final` constants |
| Can have constructors | No constructors |
| A class can extend only one | A class can implement many |
| Use for closely related classes sharing code | Use for a capability shared by unrelated classes |

## Packages

A **package** is a group of related classes and interfaces, stored as a folder. Packages avoid name clashes, control access and organise large programs.

**Built-in packages:** `java.lang` (String, Math, System; imported automatically), `java.util` (collections, Scanner), `java.io` (files and streams), `java.sql` (database access), `java.net` (networking).

### Creating and using a user-defined package

File `Calculator.java`:

```java
package mypack;

public class Calculator {
    public int square(int n) {
        return n * n;
    }
}
```

File `PackageDemo.java`, in the same folder:

```java
import mypack.Calculator;

public class PackageDemo {
    public static void main(String[] args) {
        Calculator c = new Calculator();
        System.out.println("Square of 9 = " + c.square(9));
        System.out.println("Max = " + Math.max(4, 11));   // java.lang needs no import
    }
}
```

Compile and run:

```text
javac -d . Calculator.java
javac PackageDemo.java
java PackageDemo
```

```text
Square of 9 = 81
Max = 11
```

`-d .` tells `javac` to create the folder `mypack` and put `Calculator.class` inside it. The class and its method must be `public` to be used outside the package. You can import one class (`import java.util.ArrayList;`) or all classes of a package (`import java.util.*;`).

## Quick revision

- `extends` gives single, multilevel and hierarchical inheritance; multiple inheritance only through interfaces.
- `super(...)` must be the first statement in a constructor; constructors run parent first.
- Overloading = same name, different parameters (compile time); overriding = same signature in a subclass (run time).
- A parent reference can hold a child object; the overridden method of the actual object runs.
- `final` variable = constant, `final` method = no overriding, `final` class = no subclass.
- Abstract classes cannot be instantiated but can have constructors and concrete methods.
- Interface variables are `public static final`; a class can implement many interfaces.

## Important exam questions

1. What is inheritance? Explain its types with diagrams. Why does Java not support multiple inheritance through classes?
2. Explain the uses of the `super` keyword with a program.
3. What is dynamic method dispatch? Explain with an example.
4. Differentiate method overloading and method overriding.
5. Explain the `final` keyword with variables, methods and classes.
6. What is an abstract class? How is it different from an interface?
7. How does Java achieve multiple inheritance? Explain with a program.
8. What is a package? Explain how to create and import a user-defined package.
