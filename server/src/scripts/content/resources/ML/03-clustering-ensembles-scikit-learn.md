---
title: Machine Learning Unit 3: Unsupervised Learning, Ensembles and scikit-learn
type: notes
description: k-means and hierarchical clustering with worked examples, the idea of PCA, bagging, random forests and boosting, and a complete scikit-learn workflow in Python.
---
Not all data comes with labels, and a single model is not always strong enough. This unit covers **unsupervised learning** (k-means, hierarchical clustering and the idea of PCA), **ensemble methods** that combine many models (bagging, random forests and boosting), and a practical **scikit-learn workflow** that ties together everything from the earlier units.

## Unsupervised learning

In unsupervised learning, the data has **features but no labels**. The algorithm must find structure on its own. Main tasks:

- **Clustering**: group similar items, e.g. customer segmentation, grouping news articles.
- **Dimensionality reduction**: describe data with fewer features, e.g. PCA for visualisation.
- **Association rule mining**: find items that occur together, e.g. "people who buy bread often buy butter" (Apriori algorithm).
- **Anomaly detection**: find unusual points, e.g. odd bank transactions.

## k-means clustering

k-means splits n points into **k clusters**, each represented by its **centroid** (mean point).

1. Choose k and pick k initial centroids.
2. **Assign** each point to the nearest centroid.
3. **Update** each centroid as the mean of the points assigned to it.
4. Repeat steps 2 and 3 until the assignments stop changing.

k-means tries to minimise the **within-cluster sum of squares (WCSS)**, also called **inertia**: the sum of squared distances from each point to its centroid.

### Worked example

Points: A(1, 1), B(2, 1), C(4, 3), D(5, 4). k = 2, initial centroids C1 = (1, 1) and C2 = (2, 1).

**Iteration 1** (Euclidean distances):

| Point | Distance to C1 (1, 1) | Distance to C2 (2, 1) | Cluster |
|---|---|---|---|
| A (1, 1) | 0 | 1 | 1 |
| B (2, 1) | 1 | 0 | 2 |
| C (4, 3) | 3.61 | 2.83 | 2 |
| D (5, 4) | 5.00 | 4.24 | 2 |

New centroids: C1 = (1, 1); C2 = mean of B, C, D = ((2 + 4 + 5) / 3, (1 + 3 + 4) / 3) = (3.67, 2.67).

**Iteration 2**:

| Point | Distance to C1 (1, 1) | Distance to C2 (3.67, 2.67) | Cluster |
|---|---|---|---|
| A (1, 1) | 0 | 3.14 | 1 |
| B (2, 1) | 1 | 2.36 | 1 |
| C (4, 3) | 3.61 | 0.47 | 2 |
| D (5, 4) | 5.00 | 1.89 | 2 |

New centroids: C1 = mean of A, B = (1.5, 1); C2 = mean of C, D = (4.5, 3.5).

**Iteration 3**: every point stays in the same cluster (A and B are 0.5 from C1; C and D are about 0.71 from C2), so the algorithm has **converged**. Final clusters: {A, B} and {C, D}.

### Choosing k and limitations

- **Elbow method**: run k-means for k = 1, 2, 3, ... and plot WCSS. Choose the k where the curve bends (the "elbow") and further increases give little improvement. The **silhouette score** is another option.
- k must be chosen in advance.
- Results depend on the initial centroids; **k-means++** initialisation and several restarts help.
- Sensitive to outliers and feature scale, and works best for roughly round clusters of similar size.

## Hierarchical clustering

Hierarchical clustering builds a tree of clusters called a **dendrogram**, and does not need k in advance.

- **Agglomerative (bottom-up)**: start with every point as its own cluster and repeatedly merge the two closest clusters.
- **Divisive (top-down)**: start with one cluster and repeatedly split it.

**Linkage** decides the distance between two clusters:

| Linkage | Distance between clusters |
|---|---|
| Single | Shortest distance between any two points |
| Complete | Longest distance between any two points |
| Average | Average of all pairwise distances |
| Ward | Increase in total within-cluster variance after merging |

### Worked example (single linkage)

One-dimensional points: A = 1, B = 2, C = 5, D = 10, E = 12.

1. Closest pair: A–B (distance 1). Merge into {A, B}.
2. Next closest: D–E (distance 2). Merge into {D, E}.
3. Distances now: {A, B}–C = min(4, 3) = 3; C–{D, E} = min(5, 7) = 5; {A, B}–{D, E} = 8. Merge {A, B} with C at distance 3.
4. Finally merge {A, B, C} with {D, E} at distance 5.

```text
height
  5 |        +------------+
  3 |    +---+---+        |
  2 |    |       |     +--+--+
  1 |  +-+-+     |     |     |
  0 |  A   B     C     D     E
```

Cutting the dendrogram at height 4 gives two clusters: {A, B, C} and {D, E}.

## Principal Component Analysis (PCA): the idea

PCA is a **dimensionality reduction** method. It finds new axes, called **principal components**, that are combinations of the original features.

- The first component points in the direction of **maximum variance** in the data; each next component captures the most remaining variance and is **orthogonal** (at right angles) to the earlier ones.
- Keeping only the first few components reduces the number of features while keeping most of the information.

Steps: standardise the data, compute the covariance matrix, find its **eigenvectors** (directions) and **eigenvalues** (variance along each direction), sort by eigenvalue, and project the data onto the top components. The **explained variance ratio** tells how much information each component keeps.

Uses: visualising high-dimensional data in 2D, speeding up training, removing noise and correlated features. Drawback: the new components are harder to interpret than the original features.

## Ensemble learning

An ensemble combines several models (base learners) so that their combined prediction is better than any single one. Each model makes different errors, and combining them cancels some of those errors.

### Bagging (bootstrap aggregating)

- Create many **bootstrap samples**: random samples of the training set drawn **with replacement**, each the same size as the original.
- Train one model on each sample, **in parallel**.
- Combine by **majority vote** (classification) or **average** (regression).
- Mainly **reduces variance**, so it works well with unstable, high-variance models like deep decision trees.

### Random forest

A random forest is **bagging of decision trees** plus one extra idea: at each split, a tree considers only a **random subset of features**. This makes the trees less similar to each other, so averaging helps more. Random forests are accurate, handle many features, give **feature importance** scores, and can estimate their error using **out-of-bag (OOB)** samples (the rows a tree did not see in its bootstrap sample).

### Boosting

- Models are trained **one after another**; each new model focuses on the mistakes of the previous ones.
- **AdaBoost** increases the weights of misclassified samples so the next learner pays more attention to them, then combines learners with a weighted vote.
- **Gradient boosting** fits each new model to the **residual errors** (the negative gradient of the loss) of the current ensemble. XGBoost, LightGBM and CatBoost are popular libraries for it.
- Mainly **reduces bias**, but it can overfit noisy data if run for too many rounds.

| | Bagging | Boosting |
|---|---|---|
| Training | Parallel, independent models | Sequential, each fixes earlier errors |
| Sample weighting | Equal (bootstrap samples) | Misclassified samples get more focus |
| Main effect | Reduces variance | Reduces bias |
| Example | Random forest | AdaBoost, gradient boosting |

**Stacking** is a third approach: a meta-model learns how best to combine the predictions of different base models.

## A basic scikit-learn workflow

scikit-learn is the standard Python library for classical ML. Every model follows the same pattern: create it, call `fit()` on training data, then `predict()` on new data. Preprocessing objects use `fit()` and `transform()` (or `fit_transform()`).

### Classification example

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score, confusion_matrix, classification_report

# 1. Load data
X, y = load_iris(return_X_y=True)

# 2. Split (stratify keeps the class ratio)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y)

# 3. k-NN needs scaled features; a pipeline fits the scaler on training data only
knn = make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=5))
knn.fit(X_train, y_train)
print("k-NN accuracy:", accuracy_score(y_test, knn.predict(X_test)))

# 4. Random forest (trees do not need scaling)
rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
y_pred = rf.predict(X_test)
print(confusion_matrix(y_test, y_pred))
print(classification_report(y_test, y_pred))

# 5. 5-fold cross-validation for a more reliable estimate
scores = cross_val_score(rf, X, y, cv=5)
print("CV mean accuracy:", scores.mean())
```

### Clustering and PCA example

```python
import numpy as np
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA

X = np.array([[1, 1], [2, 1], [4, 3], [5, 4]])
km = KMeans(n_clusters=2, n_init=10, random_state=0)
labels = km.fit_predict(X)
print(labels)               # e.g. [0 0 1 1] (cluster numbers may be swapped)
print(km.cluster_centers_)  # (1.5, 1.0) and (4.5, 3.5), as in the worked example

pca = PCA(n_components=1)
X_1d = pca.fit_transform(X)
print(pca.explained_variance_ratio_)
```

Other useful tools: `GridSearchCV` (tries hyperparameter combinations with cross-validation), `SimpleImputer` (fills missing values) and `OneHotEncoder` (encodes categories).

## Quick revision

- Unsupervised learning finds structure in unlabelled data: clustering, dimensionality reduction, association rules.
- k-means alternates between assigning points to the nearest centroid and updating centroids; choose k with the elbow method.
- Agglomerative clustering merges the closest clusters bottom-up and draws a dendrogram; linkage defines cluster distance.
- PCA projects data onto orthogonal directions of maximum variance.
- Bagging trains models in parallel on bootstrap samples and reduces variance.
- Random forest = bagged decision trees + random feature subsets at each split.
- Boosting trains models sequentially on earlier errors and reduces bias.
- scikit-learn pattern: create model, `fit()`, `predict()`, evaluate; use pipelines to avoid leakage.

## Important exam questions

1. Explain the k-means algorithm. Perform two iterations on given points with given initial centroids.
2. How is the value of k chosen in k-means? State the limitations of k-means.
3. Explain agglomerative hierarchical clustering with single and complete linkage. Draw a dendrogram for given points.
4. What is PCA? Explain its steps and uses.
5. What is ensemble learning? Explain bagging with bootstrap sampling.
6. Explain the random forest algorithm and why it performs better than a single decision tree.
7. Compare bagging and boosting. Explain AdaBoost briefly.
8. Write a scikit-learn program to train, test and evaluate a classifier with cross-validation.
