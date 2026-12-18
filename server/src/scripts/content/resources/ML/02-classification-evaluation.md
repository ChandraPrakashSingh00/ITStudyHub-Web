---
title: Machine Learning Unit 2: Classification, Evaluation and Model Selection
type: notes
description: k-NN, decision trees, Naive Bayes and the SVM idea, confusion matrix metrics with worked calculations, ROC and AUC, overfitting, regularization and cross-validation.
---
Classification means predicting a **category**: spam or not spam, pass or fail, which disease. This unit covers four classic classifiers (k-NN, decision trees, Naive Bayes and SVM), how to **measure** a classifier properly with the confusion matrix and related metrics, and how to choose models that **generalise** well using regularization and cross-validation.

## k-Nearest Neighbours (k-NN)

k-NN stores all training data and classifies a new point by a **majority vote of its k nearest neighbours**. It does no work during training, so it is called a **lazy learner** (instance-based learning).

Steps:
1. Choose k (usually odd for two classes, to avoid ties).
2. Compute the distance from the new point to every training point.
3. Take the k closest points.
4. Predict the most common class among them (for regression, take the average).

Distances: **Euclidean** `d = √((x1 − x2)² + (y1 − y2)²)` and **Manhattan** `d = |x1 − x2| + |y1 − y2|`. Scale the features first, or features with large ranges will dominate the distance.

### Worked example

Training points: A(1, 2) Red, B(2, 3) Red, C(3, 1) Red, D(6, 5) Blue, E(7, 7) Blue, F(5, 6) Blue. Classify Q(4, 3) with k = 3.

| Point | Class | Euclidean distance to Q(4, 3) |
|---|---|---|
| B (2, 3) | Red | √(4 + 0) = 2.00 |
| C (3, 1) | Red | √(1 + 4) = 2.24 |
| D (6, 5) | Blue | √(4 + 4) = 2.83 |
| A (1, 2) | Red | √(9 + 1) = 3.16 |
| F (5, 6) | Blue | √(1 + 9) = 3.16 |
| E (7, 7) | Blue | √(9 + 16) = 5.00 |

The 3 nearest are B, C and D: 2 Red and 1 Blue, so Q is classified **Red**.

A small k (like 1) is sensitive to noise (overfitting); a very large k smooths too much (underfitting). Prediction is slow on large datasets because every distance must be computed.

## Decision trees

A decision tree asks a series of questions about features. **Internal nodes** test a feature, **branches** are the outcomes and **leaves** give the class. The tree is built top-down by choosing, at each node, the feature that best separates the classes.

### Entropy and information gain (ID3)

- **Entropy** measures impurity: `H(S) = − Σ pi · log2(pi)`. It is 0 for a pure set and 1 for a 50:50 split of two classes.
- **Information gain**: `Gain(S, A) = H(S) − Σ (|Sv| / |S|) · H(Sv)`, the reduction in entropy after splitting on attribute A. ID3 splits on the attribute with the **highest gain**.

Worked example: 14 days, 9 "Play = Yes" and 5 "No".

```text
H(S) = −(9/14)·log2(9/14) − (5/14)·log2(5/14) = 0.410 + 0.530 = 0.940
```

Split on Wind: Weak has 8 days (6 Yes, 2 No), Strong has 6 days (3 Yes, 3 No).

```text
H(Weak)   = −(6/8)·log2(6/8) − (2/8)·log2(2/8) = 0.311 + 0.500 = 0.811
H(Strong) = −(3/6)·log2(3/6) − (3/6)·log2(3/6) = 1.000
Gain(Wind) = 0.940 − (8/14)(0.811) − (6/14)(1.000) = 0.940 − 0.463 − 0.429 = 0.048
```

Wind gives very little information, so another attribute with higher gain would be chosen as the root.

### Gini index (CART)

`Gini = 1 − Σ pi²`. For 9 Yes and 5 No: `1 − (9/14)² − (5/14)² = 1 − 0.413 − 0.128 = 0.459`. CART picks the split with the lowest weighted Gini.

**Pros**: easy to read and explain, handle numeric and categorical data, need no scaling. **Cons**: they overfit easily (a deep tree memorises the data) and small data changes can change the tree. **Pruning** (limiting depth or removing weak branches) reduces overfitting.

## Naive Bayes

Naive Bayes applies **Bayes' theorem** and assumes all features are **independent given the class** (the "naive" assumption):

`P(class given x1..xn) ∝ P(class) · P(x1 | class) · P(x2 | class) · ... · P(xn | class)`

Predict the class with the largest value.

### Worked example: spam filter

Training: 10 emails, 4 spam and 6 not spam (ham). "offer" appears in 3 of 4 spam and 1 of 6 ham emails. "meeting" appears in 1 of 4 spam and 4 of 6 ham emails. A new email contains "offer" but not "meeting".

```text
Spam: P(spam) · P(offer | spam) · P(no meeting | spam) = 0.4 × 3/4 × 3/4 = 0.225
Ham:  P(ham)  · P(offer | ham)  · P(no meeting | ham)  = 0.6 × 1/6 × 2/6 ≈ 0.033
```

0.225 > 0.033, so the email is classified **spam** (normalised: 0.225 / 0.258 ≈ 87%).

If a word never appears with a class, its probability becomes 0 and wipes out the whole product. **Laplace (add-one) smoothing** fixes this. Types: **Gaussian** (continuous features), **Multinomial** (word counts) and **Bernoulli** (word present or absent). Naive Bayes is fast and works well for text classification.

## Support Vector Machine (SVM): the idea

- An SVM finds the **hyperplane** that separates two classes with the **maximum margin**, the widest gap between the hyperplane and the nearest points of each class.
- The nearest points that define the margin are the **support vectors**.
- **Soft margin**: the parameter C allows some misclassification. Large C = fewer training errors, narrower margin; small C = wider margin, more tolerance.
- **Kernel trick**: for data that is not linearly separable, kernels (polynomial, RBF/Gaussian) implicitly map the data to a higher dimension where a linear separator exists.

## Evaluating classifiers

### Confusion matrix

| | Predicted Positive | Predicted Negative |
|---|---|---|
| **Actual Positive** | True Positive (TP) | False Negative (FN) |
| **Actual Negative** | False Positive (FP) | True Negative (TN) |

- `Accuracy = (TP + TN) / (TP + TN + FP + FN)`
- `Precision = TP / (TP + FP)`: of the predicted positives, how many were correct
- `Recall (Sensitivity, TPR) = TP / (TP + FN)`: of the actual positives, how many were found
- `Specificity = TN / (TN + FP)`
- `F1 = 2 · Precision · Recall / (Precision + Recall)`, the harmonic mean

### Worked example

A disease model tested on 100 patients gives TP = 40, FN = 5, FP = 10, TN = 45.

```text
Accuracy    = (40 + 45) / 100 = 0.85
Precision   = 40 / (40 + 10)  = 0.80
Recall      = 40 / (40 + 5)   ≈ 0.889
Specificity = 45 / (45 + 10)  ≈ 0.818
F1          = 2 × 0.80 × 0.889 / (0.80 + 0.889) ≈ 0.842   (also = 2TP / (2TP + FP + FN) = 80 / 95)
```

**When accuracy misleads**: if 99% of transactions are genuine, a model that always says "genuine" has 99% accuracy but catches no fraud (recall 0). For imbalanced data, look at precision, recall and F1. Prefer **high recall** when missing a positive is costly (disease screening) and **high precision** when false alarms are costly (marking real email as spam).

### ROC curve and AUC

The **ROC curve** plots TPR (recall) against FPR `= FP / (FP + TN)` as the classification threshold changes. **AUC** (area under the curve) summarises it: 1.0 is a perfect classifier and 0.5 is random guessing. A higher AUC means the model ranks positives above negatives more often.

## Overfitting and underfitting

| | Underfitting | Good fit | Overfitting |
|---|---|---|---|
| Training error | High | Low | Very low |
| Test error | High | Low | High |
| Cause | Model too simple (high bias) | Balanced | Model too complex, learns noise (high variance) |

This is the **bias–variance trade-off**: simple models have high bias, complex models have high variance, and the goal is the balance with the lowest test error.

Ways to reduce overfitting: more training data, simpler models, feature selection, pruning trees, early stopping, dropout (in neural networks), regularization and cross-validation.

### Regularization

Regularization adds a penalty for large weights to the loss:
- **L2 (Ridge)**: `Loss = MSE + λ · Σ wi²`. Shrinks all weights towards zero.
- **L1 (Lasso)**: `Loss = MSE + λ · Σ |wi|`. Can make some weights exactly zero, so it also does feature selection.
- **Elastic Net** combines L1 and L2. A larger λ means a stronger penalty and a simpler model.

## Cross-validation

A single train/test split can be lucky or unlucky. In **k-fold cross-validation**:

1. Split the data into k equal folds (commonly 5 or 10).
2. Train on k − 1 folds and test on the remaining fold.
3. Repeat k times so each fold is the test fold once.
4. Report the average score (and its spread).

Variants: **stratified k-fold** keeps class ratios in each fold; **leave-one-out (LOOCV)** uses k = number of samples. Cross-validation is used with **grid search** to pick hyperparameters such as k in k-NN or the depth of a tree.

## Quick revision

- k-NN is a lazy learner: majority vote of the k nearest points; scale features first.
- Decision trees split on the highest information gain (ID3) or lowest Gini (CART); prune to avoid overfitting.
- Naive Bayes assumes features are independent given the class; use Laplace smoothing.
- SVM maximises the margin; support vectors define it; kernels handle non-linear data.
- Precision = TP / (TP + FP), Recall = TP / (TP + FN), F1 is their harmonic mean.
- Accuracy misleads on imbalanced data; ROC-AUC of 0.5 means random guessing.
- Overfitting = low training error but high test error; fix with regularization, more data or simpler models.
- k-fold cross-validation averages scores over k train/test rounds.

## Important exam questions

1. Explain the k-NN algorithm and classify a given point using k = 3.
2. Define entropy and information gain. Calculate the information gain of an attribute for a given dataset.
3. Explain Naive Bayes classification with a numerical example. Why is it called "naive"?
4. Explain the idea of SVM: hyperplane, margin, support vectors and the kernel trick.
5. Draw a confusion matrix and calculate accuracy, precision, recall and F1 score for given values.
6. What is an ROC curve? What does AUC tell us?
7. Explain overfitting, underfitting and the bias–variance trade-off. How does regularization help?
8. Explain k-fold cross-validation and why it is better than a single train/test split.
