---
title: DSA Unit 2: Trees, Heaps and Hashing
type: notes
description: Tree terminology, binary trees and traversals, binary search trees, AVL trees, heaps and their operations, and hashing with collision resolution.
---
Linear structures store data in a sequence; trees store data in a hierarchy, which makes searching and priority handling much faster. This unit covers binary trees, binary search trees, AVL trees, heaps and hash tables.

## Tree terminology

A **tree** is a non-linear data structure made of nodes connected by edges, with one special node called the **root** and no cycles.

```text
            A            level 0
          /   \
         B     C         level 1
        / \     \
       D   E     F       level 2
```

- **Root**: the top node (A). **Parent** and **child**: B is the parent of D and E; D and E are **siblings**.
- **Leaf**: a node with no children (D, E, F). **Internal node**: a node with at least one child.
- **Degree** of a node: its number of children (B has degree 2, C has degree 1).
- **Depth** of a node: the number of edges from the root to it. **Height** of a tree: the number of edges on the longest root-to-leaf path (this tree has height 2).
- A tree with n nodes has exactly **n - 1 edges**.

Some books count levels instead (height 3 here).

## Binary trees

A **binary tree** is a tree in which every node has at most two children, called the **left** and **right** child.

### Types of binary trees

| Type | Definition |
|---|---|
| Full (strict) binary tree | Every node has 0 or 2 children |
| Complete binary tree | All levels are completely filled except possibly the last, which is filled from left to right |
| Perfect binary tree | All internal nodes have 2 children and all leaves are at the same level |
| Skewed binary tree | Every node has only a left child (left-skewed) or only a right child (right-skewed) |

### Important properties

- Maximum nodes at level l (root at level 0) = 2^l.
- Maximum nodes in a binary tree of height h = 2^(h+1) - 1.
- Minimum height of a binary tree with n nodes = ⌊log₂ n⌋.
- In any non-empty binary tree, **leaves = nodes with two children + 1** (n₀ = n₂ + 1).

### Representation

- **Array representation** (0-based): for the node at index i, the left child is at 2i + 1, the right child at 2i + 2 and the parent at ⌊(i - 1) / 2⌋. Best for complete trees such as heaps.
- **Linked representation**: each node stores data and two pointers.

```c
struct Node {
    int data;
    struct Node *left, *right;
};
```

## Tree traversals

Traversal visits every node exactly once. For the tree above:

| Traversal | Order | Output |
|---|---|---|
| Preorder | Root, Left, Right | A B D E C F |
| Inorder | Left, Root, Right | D B E A C F |
| Postorder | Left, Right, Root | D E B F C A |
| Level order | Level by level, left to right (uses a queue) | A B C D E F |

```c
void inorder(struct Node *root) {
    if (root == NULL) return;
    inorder(root->left);
    printf("%d ", root->data);
    inorder(root->right);
}
```

Preorder and postorder only move the `printf` line. Every traversal takes O(n) time.

A binary tree can be rebuilt uniquely from its **inorder** traversal together with its preorder or postorder traversal. Preorder and postorder alone are not enough in general.

## Binary search tree (BST)

A **BST** is a binary tree in which, for every node, all keys in the left subtree are smaller and all keys in the right subtree are larger. An **inorder traversal of a BST gives the keys in sorted order**.

### Search and insert

Start at the root, go left if the key is smaller and right if it is larger, and stop when the key is found or you reach NULL, where a new key is inserted.

**Example:** insert 50, 30, 70, 20, 40, 60, 80 in this order.

```text
            50
          /    \
        30      70
       /  \    /  \
     20   40  60   80
```

Inorder: 20 30 40 50 60 70 80 (sorted).

### Deletion (three cases)

1. **Leaf node**: simply remove it.
2. **Node with one child**: replace the node with its child.
3. **Node with two children**: copy the **inorder successor** (smallest key in the right subtree) or the **inorder predecessor** into the node, then delete that successor or predecessor.

Deleting 50: its inorder successor 60 moves up to the root.

```text
            60
          /    \
        30      70
       /  \       \
     20   40       80
```

### Complexity

Search, insert and delete take **O(h)** time. For a balanced BST h = O(log n), but if keys arrive in sorted order the tree becomes **skewed**, h = n - 1, and every operation becomes O(n).

## AVL trees

An **AVL tree** is a self-balancing BST. For every node:

```text
Balance factor = height(left subtree) - height(right subtree), and it must be -1, 0 or +1
```

If an insertion or deletion makes some node's balance factor +2 or -2, **rotations** restore the balance:

| Case | Where the new node went | Fix |
|---|---|---|
| LL | Left subtree of the left child | Single right rotation |
| RR | Right subtree of the right child | Single left rotation |
| LR | Right subtree of the left child | Left rotation on the child, then right rotation |
| RL | Left subtree of the right child | Right rotation on the child, then left rotation |

**Example:** inserting 10, 20, 30 gives node 10 a balance factor of -2 (RR case); a left rotation makes 20 the root.

```text
 10                         20
   \                       /  \
    20        ----->     10    30
      \
       30
```

An AVL tree always has height O(log n), so search, insert and delete are O(log n) in the worst case. **Red-black trees** and **B-trees** are other balanced search trees.

## Heaps

A **binary heap** is a **complete binary tree** that satisfies the heap property:

- **Max-heap**: every parent ≥ its children, so the largest key is at the root.
- **Min-heap**: every parent ≤ its children, so the smallest key is at the root.

Being complete, a heap is stored in a plain array.

### Insertion (heapify up)

Add the key at the end of the array, then swap it with its parent while it is larger (max-heap).

**Example:** insert 10, 20, 15, 30, 40 into an empty max-heap.

```text
Insert 10: [10]
Insert 20: [10, 20]             swap with 10 -> [20, 10]
Insert 15: [20, 10, 15]         no swap
Insert 30: [20, 10, 15, 30]     swap with 10 -> [20, 30, 15, 10]
                                swap with 20 -> [30, 20, 15, 10]
Insert 40: [30, 20, 15, 10, 40] swap with 20 -> [30, 40, 15, 10, 20]
                                swap with 30 -> [40, 30, 15, 10, 20]

            40
          /    \
        30      15
       /  \
     10    20
```

### Deleting the root (heapify down)

Remove the root, move the last element there, then keep swapping it with its larger child until the heap property holds. Deleting 40 above: 20 moves to the root, is swapped with 30, and the heap becomes [30, 20, 15, 10].

| Heap operation | Time |
|---|---|
| Find max (in a max-heap) | O(1) |
| Insert | O(log n) |
| Delete max | O(log n) |
| Build a heap from n elements (bottom-up) | O(n) |

**Applications:** priority queues, heap sort, Dijkstra's and Prim's algorithms, and finding the k largest elements.

## Hashing

**Hashing** stores keys in a **hash table** using a **hash function** h(k) that maps each key to a slot index. With a good hash function, search, insert and delete take **O(1) time on average**.

Common hash functions are the **division method** h(k) = k mod m (m is usually a prime not close to a power of 2), the **mid-square method** (square the key and take the middle digits) and the **folding method** (split the key into parts and add them).

The **load factor** α = n / m (number of keys / table size) tells how full the table is.

### Collisions and their resolution

A **collision** happens when two different keys hash to the same slot.

1. **Separate chaining**: each slot holds a linked list of all keys that hash to it.
2. **Open addressing**: all keys are stored inside the table; on a collision, other slots are probed.
   - **Linear probing**: h(k, i) = (h(k) + i) mod m. Simple, but causes **primary clustering**.
   - **Quadratic probing**: h(k, i) = (h(k) + i²) mod m. Removes primary clustering but has **secondary clustering**.
   - **Double hashing**: h(k, i) = (h₁(k) + i × h₂(k)) mod m. Spreads keys best.

**Worked example:** m = 10, h(k) = k mod 10, keys 23, 43, 13, 27, 37.

```text
Linear probing:
23 -> slot 3
43 -> 3 taken -> slot 4
13 -> 3 taken, 4 taken -> slot 5
27 -> slot 7
37 -> 7 taken -> slot 8

Slot:   0   1   2   3   4   5   6   7   8   9
Key:    -   -   -   23  43  13  -   27  37  -

Separate chaining:
slot 3 -> 23 -> 43 -> 13
slot 7 -> 27 -> 37
```

If all keys collide, search degrades to O(n), so a good hash function and a low load factor matter.

## Quick revision

- A tree with n nodes has n - 1 edges; in a binary tree, leaves = (nodes with two children) + 1.
- A binary tree of height h has at most 2^(h+1) - 1 nodes.
- Inorder traversal of a BST gives sorted output.
- BST operations are O(h): O(log n) when balanced, O(n) when skewed.
- The AVL balance factor must stay in {-1, 0, +1}; LL, RR, LR and RL rotations fix it.
- Heap insert and delete are O(log n); building a heap is O(n).
- Hashing gives O(1) average time; collisions are handled by chaining or open addressing.

## Important exam questions

1. Define binary tree, full binary tree and complete binary tree. Prove that n₀ = n₂ + 1.
2. Write recursive functions for preorder, inorder and postorder traversal and give their output for a sample tree.
3. Construct the binary tree whose inorder traversal is D B E A F C G and preorder traversal is A B D E C F G.
4. Build a BST by inserting 45, 15, 79, 90, 10, 55, 12, 20, 50, and show the tree after deleting 45.
5. What is an AVL tree? Explain the four rotations with diagrams.
6. Build a max-heap from 35, 33, 42, 10, 14, 19, 27, 44, and then delete the root.
7. What is a collision? Explain linear probing, quadratic probing and separate chaining with an example.
