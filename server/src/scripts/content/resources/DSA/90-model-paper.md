---
title: Data Structures & Algorithms model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt all questions.

1. Define time complexity. What does it mean when an algorithm is O(n log n)?
2. Differentiate between linear and non-linear data structures with one example of each.
3. Write the postfix form of the infix expression (A + B) * C - D.
4. Give two applications of a stack.
5. What is a circular queue? State its advantage over a linear queue.
6. What is the maximum number of nodes in a binary tree of height 4? (Take the height of a single-node tree as 0.)
7. Define a complete binary tree.
8. What is a collision in hashing? Name two collision resolution techniques.
9. What is a spanning tree? How many edges does a spanning tree of a connected graph with 8 vertices have?
10. What is a stable sorting algorithm? Give one example.

## Section B (4 × 5 = 20 marks)

Attempt any four questions.

1. Explain the Big-O, Omega and Theta notations with suitable examples.
2. Write an algorithm to insert a node at a given position in a singly linked list. Explain the special case of inserting at position 1.
3. Convert the infix expression A + (B * C - (D / E ^ F) * G) * H into postfix using a stack. Show the stack and output after each symbol.
4. Construct a binary search tree by inserting 40, 25, 70, 22, 35, 60, 80, 90, 10, 30 in this order. Write its inorder, preorder and postorder traversals.
5. Insert the keys 76, 93, 40, 47, 10, 55 into a hash table of size 7 using h(k) = k mod 7 and linear probing. Show the final table and explain primary clustering.
6. Compare BFS and DFS. Write the BFS algorithm and state its time complexity.

## Section C (3 × 10 = 30 marks)

Attempt any three questions.

1. (a) Write C functions for enqueue and dequeue operations on a circular queue implemented with an array. (5)

   (b) Explain the structure of a doubly linked list and write a function to delete a given node from it. (5)
2. (a) What is an AVL tree? Construct an AVL tree by inserting 50, 20, 60, 10, 8, 15, 32, 46, 11, 48, showing each rotation. (6)

   (b) Explain how a max-heap is built and sort 12, 11, 13, 5, 6, 7 using heap sort. (4)
3. A weighted undirected graph has the edges A-B 4, A-H 8, B-C 8, B-H 11, C-D 7, C-F 4, C-I 2, D-E 9, D-F 14, E-F 10, F-G 2, G-H 1, G-I 6, H-I 7. Find its minimum spanning tree using (a) Kruskal's algorithm and (b) Prim's algorithm starting from A. Show every step and the total cost. (10)
4. (a) Explain Dijkstra's algorithm. Apply it to the directed graph with edges s→t 10, s→y 5, t→x 1, t→y 2, y→t 3, y→x 9, y→z 2, x→z 4, z→x 6, z→s 7, taking s as the source. (7)

   (b) Why does Dijkstra's algorithm fail when the graph has negative edge weights? (3)
5. (a) Explain quick sort with its partition procedure and sort 35, 50, 15, 25, 80, 20, 90, 45. State its best-case and worst-case complexity. (6)

   (b) Differentiate between the greedy method and dynamic programming. Solve the 0/1 knapsack problem with capacity 5 and items (weight, value) = (2, 12), (1, 10), (3, 20), (2, 15). (4)

## Answer hints for Section A

1. Time complexity is the number of basic steps an algorithm performs as a function of input size n. O(n log n) means the running time grows at most in proportion to n × log n, as in merge sort.
2. Linear structures store elements in a sequence (array, stack, queue, linked list); non-linear structures store them in a hierarchy or network (tree, graph).
3. A B + C * D -
4. Any two: function calls and recursion, undo operations, balanced-parentheses checking, infix-to-postfix conversion, postfix evaluation, backtracking.
5. A queue whose last position wraps around to the first using rear = (rear + 1) % SIZE. It reuses the slots freed by deletions, which a linear array queue cannot do.
6. 2^(h+1) - 1 = 2^5 - 1 = 31 nodes.
7. A binary tree in which every level is completely filled except possibly the last, and the last level's nodes are as far left as possible.
8. A collision occurs when two different keys hash to the same slot. Techniques: separate chaining, linear probing, quadratic probing, double hashing.
9. A subgraph that is a tree and includes all vertices of the graph. With 8 vertices it has 8 - 1 = 7 edges.
10. A stable sort keeps records with equal keys in their original relative order. Examples: merge sort, insertion sort, bubble sort.
