---
title: Java OOP Unit 3: Exception Handling, Multithreading and Collections
type: notes
description: Exception hierarchy, try-catch-finally, throw and throws, custom exceptions, creating and synchronising threads, and the List, Set and Map collections.
---
A good program must handle errors gracefully, do several things at once and store groups of objects efficiently. Java provides **exception handling** for the first, **multithreading** for the second and the **Collections Framework** for the third. These three topics are asked in almost every OOP with Java exam and in placement interviews.

## Exception handling

An **exception** is an unexpected event at run time that disturbs the normal flow of a program, such as dividing by zero or opening a missing file. **Exception handling** catches the problem, reports it and lets the program continue instead of crashing.

### Exception hierarchy

```text
java.lang.Object
  Throwable
    Error                      (serious JVM problems: OutOfMemoryError, StackOverflowError)
    Exception
      IOException, SQLException, ...           (checked)
      RuntimeException                         (unchecked)
        ArithmeticException
        NullPointerException
        ArrayIndexOutOfBoundsException
        NumberFormatException
```

| Checked exceptions | Unchecked exceptions |
|---|---|
| Checked by the compiler | Not checked by the compiler |
| Must be caught or declared with `throws` | Handling is optional |
| Subclasses of `Exception` (except `RuntimeException`) | `RuntimeException` and its subclasses |
| `IOException`, `SQLException`, `FileNotFoundException` | `ArithmeticException`, `NullPointerException` |

An **Error** (like `OutOfMemoryError`) is a serious problem that a program normally should not try to catch.

### try, catch and finally

- **try**: contains code that may throw an exception.
- **catch**: handles a specific exception type. One try can have **multiple catch blocks**; put the more specific types first.
- **finally**: always runs, whether an exception occurred or not. Used to close files and connections.

```java
public class TryDemo {
    public static void main(String[] args) {
        int[] data = {10, 20, 30};
        try {
            System.out.println(data[1] / 0);
            System.out.println("Not printed");
        } catch (ArithmeticException e) {
            System.out.println("Caught: " + e.getMessage());
        } catch (ArrayIndexOutOfBoundsException e) {
            System.out.println("Bad index");
        } finally {
            System.out.println("finally always runs");
        }
        System.out.println("Program continues");
    }
}
```

```text
Caught: / by zero
finally always runs
Program continues
```

### throw, throws and custom exceptions

| throw | throws |
|---|---|
| Used **inside** a method body | Used in the method **declaration** |
| Actually throws one exception object | Declares exceptions the method may throw |
| `throw new ArithmeticException("x");` | `void read() throws IOException` |

You can create your own **custom (user-defined) exception** by extending `Exception` (checked) or `RuntimeException` (unchecked).

```java
class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String message) {
        super(message);
    }
}

class Wallet {
    private int balance = 1000;

    void withdraw(int amount) throws InsufficientBalanceException {
        if (amount > balance)
            throw new InsufficientBalanceException("Balance is only " + balance);
        balance -= amount;
        System.out.println("Withdrawn " + amount + ", left " + balance);
    }
}

public class CustomExceptionDemo {
    public static void main(String[] args) {
        Wallet w = new Wallet();
        try {
            w.withdraw(300);
            w.withdraw(900);
        } catch (InsufficientBalanceException e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}
```

```text
Withdrawn 300, left 700
Error: Balance is only 700
```

**try-with-resources** (Java 7+) closes resources such as files automatically: `try (BufferedReader br = new BufferedReader(new FileReader("a.txt"))) { ... }`. Any class that implements `AutoCloseable` can be used this way.

## Multithreading

A **thread** is the smallest unit of execution inside a program. **Multithreading** runs several threads at the same time inside one process, for example downloading a file while the user keeps typing.

| Process | Thread |
|---|---|
| A program in execution | A path of execution inside a process |
| Has its own memory space | Shares the memory of its process |
| Heavyweight; switching is costly | Lightweight; switching is cheaper |
| Communication between processes is slower | Threads communicate easily through shared data |

### Creating threads

1. **Extend the `Thread` class** and override `run()`.
2. **Implement the `Runnable` interface** and pass the object to a `Thread`. This is preferred because your class can still extend another class. Since `Runnable` has one method, a lambda can be used.

Always call `start()`, not `run()`. `start()` creates a new thread that then calls `run()`; calling `run()` directly just runs it in the current thread like a normal method. `join()` makes the current thread wait for another thread to finish.

```java
class Worker extends Thread {
    @Override
    public void run() {
        for (int i = 1; i <= 3; i++)
            System.out.println(getName() + " step " + i);
    }
}

public class ThreadDemo {
    public static void main(String[] args) throws InterruptedException {
        Worker t1 = new Worker();
        t1.setName("Worker-A");
        t1.start();
        t1.join();                      // main waits for t1

        Runnable task = () -> System.out.println("Runnable task running");
        Thread t2 = new Thread(task);
        t2.start();
        t2.join();
        System.out.println("Main thread ends");
    }
}
```

```text
Worker-A step 1
Worker-A step 2
Worker-A step 3
Runnable task running
Main thread ends
```

### Thread life cycle

Textbooks describe five states: **New** (created, not started) → **Runnable** (ready, after `start()`) → **Running** (executing `run()`) → **Blocked/Waiting** (sleeping, waiting for a lock or for another thread) → **Dead/Terminated** (`run()` finished). In the Java API, `Thread.State` has six values: `NEW`, `RUNNABLE`, `BLOCKED`, `WAITING`, `TIMED_WAITING` and `TERMINATED`.

Useful methods: `sleep(ms)`, `join()`, `isAlive()`, `setPriority(n)` (1 to 10, default 5), and `wait()`, `notify()`, `notifyAll()` for communication between threads.

### Synchronization

When two threads update the same data at the same time, updates can be lost. This is a **race condition**. A `synchronized` method or block lets **only one thread at a time** run it on the same object, using the object's lock (monitor).

```java
class Counter {
    private int count = 0;

    synchronized void increment() {   // one thread at a time
        count++;
    }

    int get() { return count; }
}

public class SyncDemo {
    public static void main(String[] args) throws InterruptedException {
        Counter c = new Counter();
        Runnable job = () -> {
            for (int i = 0; i < 10000; i++)
                c.increment();
        };
        Thread a = new Thread(job);
        Thread b = new Thread(job);
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println("Count = " + c.get());
    }
}
```

```text
Count = 20000
```

Without `synchronized`, the result would often be less than 20000, because `count++` is a read, add and write, not one single step.

## Collections Framework

The **Collections Framework** (package `java.util`) is a set of interfaces and classes for storing and processing groups of objects. Collections grow and shrink automatically, unlike arrays. They store objects only, so primitives are wrapped automatically (**autoboxing**: `int` → `Integer`). **Generics** (`List<String>`) make collections type-safe.

```text
Iterable
  Collection
    List   : ArrayList, LinkedList, Vector
    Set    : HashSet, LinkedHashSet, TreeSet
    Queue  : PriorityQueue, ArrayDeque, LinkedList
Map (separate hierarchy) : HashMap, LinkedHashMap, TreeMap, Hashtable
```

| Interface | Order | Duplicates | Typical class |
|---|---|---|---|
| `List` | Keeps insertion order, index-based | Allowed | `ArrayList` |
| `Set` | Depends on class (none, insertion or sorted) | Not allowed | `HashSet` |
| `Map` | Depends on class | Keys unique, values may repeat | `HashMap` |

### List

```java
import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

public class ListDemo {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>();
        names.add("Ravi");
        names.add("Asha");
        names.add("Meena");
        names.add("Asha");                 // duplicates allowed
        names.remove("Ravi");
        Collections.sort(names);
        System.out.println(names + " size=" + names.size());
        System.out.println("First: " + names.get(0));

        Iterator<String> it = names.iterator();
        while (it.hasNext()) {
            if (it.next().startsWith("A"))
                it.remove();               // safe removal while iterating
        }
        System.out.println(names);
    }
}
```

```text
[Asha, Asha, Meena] size=3
First: Asha
[Meena]
```

| ArrayList | LinkedList |
|---|---|
| Backed by a resizable array | Backed by a doubly linked list |
| Fast random access with `get(i)` | Slow random access |
| Insert or delete in the middle is slow (elements shift) | Insert or delete is fast once the position is reached |

### Set and Map

`HashSet` gives no guaranteed order, `LinkedHashSet` keeps insertion order and `TreeSet` keeps elements sorted. Maps follow the same pattern: `HashMap`, `LinkedHashMap` and `TreeMap`.

```java
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.TreeSet;

public class SetMapDemo {
    public static void main(String[] args) {
        int[] nums = {5, 3, 8, 3, 1, 5};
        Set<Integer> inOrder = new LinkedHashSet<>();
        Set<Integer> sorted = new TreeSet<>();
        for (int n : nums) {
            inOrder.add(n);
            sorted.add(n);
        }
        System.out.println("LinkedHashSet: " + inOrder);
        System.out.println("TreeSet: " + sorted);

        Map<String, Integer> freq = new TreeMap<>();
        for (String w : "to be or not to be".split(" "))
            freq.put(w, freq.getOrDefault(w, 0) + 1);
        System.out.println("Word count: " + freq);
        System.out.println("Count of 'to': " + freq.get("to"));
    }
}
```

```text
LinkedHashSet: [5, 3, 8, 1]
TreeSet: [1, 3, 5, 8]
Word count: {be=2, not=1, or=1, to=2}
Count of 'to': 2
```

`HashMap` allows one `null` key and is not synchronized; the older `Hashtable` allows no `null` key or value and is synchronized.

## Quick revision

- Checked exceptions must be caught or declared; unchecked ones (`RuntimeException`) need not be.
- `finally` runs whether or not an exception occurs.
- `throw` throws one exception object; `throws` declares exceptions in a method signature.
- Create threads by extending `Thread` or implementing `Runnable`; always call `start()`.
- `synchronized` prevents race conditions by allowing one thread at a time.
- List allows duplicates and keeps order; Set has no duplicates; Map stores unique keys with values.
- `TreeSet` and `TreeMap` keep elements sorted; `LinkedHashSet` and `LinkedHashMap` keep insertion order.

## Important exam questions

1. What is an exception? Explain the exception hierarchy in Java.
2. Differentiate checked and unchecked exceptions with examples.
3. Explain try, catch, finally, throw and throws with a program.
4. Write a program to create and use a user-defined exception.
5. What are the two ways to create a thread in Java? Which one is better and why?
6. Explain the life cycle of a thread with a diagram.
7. What is synchronization? Why is it needed? Explain with an example.
8. Explain the Collections Framework hierarchy. Differentiate ArrayList and LinkedList.
