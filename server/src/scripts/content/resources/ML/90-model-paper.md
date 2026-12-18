---
title: Machine Learning model question paper (practice)
type: paper
description: Practice paper in the usual semester exam pattern, with answer hints for Section A.
---
> Practice paper written by ITStudyHub in the usual semester exam pattern. It is not an official university paper.

**Time:** 3 hours · **Maximum marks:** 70

## Section A (10 × 2 = 20 marks)

Attempt **all** questions. Each question carries 2 marks.

1. Define machine learning in terms of task, experience and performance.
2. Differentiate between classification and regression with one example each.
3. What is one-hot encoding? When should it be used?
4. What is the role of the learning rate in gradient descent?
5. Why is the sigmoid function used in logistic regression?
6. Define precision and recall.
7. What is overfitting? Name two ways to reduce it.
8. State one difference between L1 and L2 regularization.
9. What is a centroid in k-means clustering?
10. Differentiate between bagging and boosting.

## Section B (4 × 5 = 20 marks)

Attempt **any four** questions. Each question carries 5 marks.

1. Explain the main steps of data preprocessing (missing values, encoding, feature scaling, outliers) with examples.
2. Explain k-fold cross-validation. Why is it better than a single train/test split?
3. Explain the k-nearest neighbours algorithm. How does the choice of k affect the result?
4. Explain the idea of a support vector machine: hyperplane, margin, support vectors and the kernel trick.
5. Explain agglomerative hierarchical clustering and compare single, complete and average linkage.
6. Explain the random forest algorithm. Why does it usually perform better than a single decision tree?

## Section C (3 × 10 = 30 marks)

Attempt **any three** questions. Each question carries 10 marks.

1. The table shows hours of practice per week (x) and test score out of 10 (y) for five students.

   | x | 1 | 2 | 3 | 4 | 5 |
   |---|---|---|---|---|---|
   | y | 3 | 5 | 6 | 8 | 8 |

   (a) Find the least squares regression line `y = w·x + b`. **(6)**

   (b) Predict the score for x = 7 and calculate the mean squared error on the given data. **(4)**

2. A spam classifier is tested on 200 emails, with the following results: TP = 60, FP = 20, FN = 15, TN = 105.

   (a) Draw the confusion matrix and calculate accuracy, precision, recall, specificity and F1 score. **(6)**

   (b) Explain the ROC curve and AUC. Why can accuracy be misleading on imbalanced data? **(4)**

3. Use the dataset below to decide the root node of a decision tree using the ID3 algorithm.

   | Student | Attendance | Assignment | Pass |
   |---|---|---|---|
   | 1 | High | Done | Yes |
   | 2 | High | Done | Yes |
   | 3 | High | Not done | Yes |
   | 4 | High | Not done | Yes |
   | 5 | Low | Done | Yes |
   | 6 | Low | Done | No |
   | 7 | Low | Not done | No |
   | 8 | Low | Not done | No |

   (a) Calculate the entropy of the whole dataset. **(2)**

   (b) Calculate the information gain of Attendance and of Assignment, and choose the root node. **(6)**

   (c) What is tree pruning and why is it needed? **(2)**

4. (a) Apply k-means clustering with k = 2 to the points (2, 3), (3, 3), (6, 8), (7, 8) and (8, 9), taking (2, 3) and (8, 9) as the initial centroids. Use Euclidean distance and show each iteration until convergence. **(6)**

   (b) Explain the idea of Principal Component Analysis and its uses. **(4)**

5. (a) Of 100 training emails, 30 are spam. The word "win" appears in 18 spam and 7 non-spam emails. The word "project" appears in 3 spam and 35 non-spam emails. Using Naive Bayes, classify a new email that contains both "win" and "project". **(6)**

   (b) Write a scikit-learn program that splits a dataset into training and test sets, trains a random forest classifier, prints its accuracy and runs 5-fold cross-validation. **(4)**

## Answer hints for Section A

1. A program learns from experience E for task T if its performance P on T improves with E; e.g. a spam filter improving as it sees more labelled emails.
2. Classification predicts a discrete class (spam or not spam); regression predicts a continuous number (house price).
3. It turns a categorical feature into one 0/1 column per category; use it for unordered (nominal) categories such as city names.
4. It sets the step size in `w = w − α · gradient`; too small makes training slow, too large overshoots and may diverge.
5. It maps any real number to a value between 0 and 1 that can be read as a probability; predict class 1 if it is at least 0.5.
6. `Precision = TP / (TP + FP)` (how many predicted positives are correct); `Recall = TP / (TP + FN)` (how many actual positives are found).
7. The model learns noise in the training data and performs poorly on new data; reduce it with more data, regularization, pruning or a simpler model.
8. L1 (Lasso) adds `λ · Σ |w|` and can make some weights exactly zero; L2 (Ridge) adds `λ · Σ w²` and shrinks all weights smoothly.
9. The mean of all points in a cluster; it represents the cluster and is recomputed after every assignment step.
10. Bagging trains models in parallel on bootstrap samples and mainly reduces variance; boosting trains models one after another on earlier errors and mainly reduces bias.
