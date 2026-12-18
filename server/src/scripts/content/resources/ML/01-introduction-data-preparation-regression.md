---
title: Machine Learning Unit 1: Introduction, Data Preparation and Regression
type: notes
description: What machine learning is, types of learning, the ML workflow, data preparation and train/test split, linear and logistic regression, and gradient descent.
---
Machine learning (ML) lets a computer **learn patterns from data** instead of following rules written by hand. This unit explains what ML is, the main types of learning, how data is prepared and split, and the two most basic models: **linear regression** for predicting numbers and **logistic regression** for predicting classes, along with the **gradient descent** idea used to train them.

## What is machine learning?

A widely used definition (by Tom Mitchell) says: a program **learns** from experience E with respect to a task T and a performance measure P if its performance on T, measured by P, improves with experience E.

Example, a spam filter:
- **Task T**: classify emails as spam or not spam.
- **Experience E**: emails that users have already marked as spam or not spam.
- **Performance P**: percentage of emails classified correctly.

### Traditional programming vs machine learning

| | Traditional programming | Machine learning |
|---|---|---|
| Input | Data + rules (the program) | Data + expected outputs (examples) |
| Output | Answers | Rules (a trained model) |
| When things change | Programmer rewrites the rules | Retrain the model on new data |

### Key terms

- **Dataset**: a table of examples. Each row is a **sample** (instance), each column a **feature** (attribute).
- **Label / target**: the value we want to predict.
- **Model**: the function learned from data. **Training** = learning it; **inference / prediction** = using it on new data.
- **Parameters** are learned from data (weights, bias). **Hyperparameters** are set before training (learning rate, k in k-NN, tree depth).

## Types of learning

| Type | Data | Goal | Examples |
|---|---|---|---|
| Supervised | Labelled pairs (x, y) | Learn a mapping x → y | Classification: spam or not; regression: house price |
| Unsupervised | Unlabelled x only | Find hidden structure | Clustering customers, PCA, market-basket rules |
| Semi-supervised | Few labelled + many unlabelled | Use both to learn better | Labelling a large photo collection from a few tagged photos |
| Reinforcement | Rewards and penalties from an environment | Learn actions (a policy) that maximise total reward | Game-playing agents, robot control |

In supervised learning, **classification** predicts a discrete class (pass/fail, cat/dog) and **regression** predicts a continuous number (price, temperature).

## The ML workflow

1. Define the problem and how success will be measured.
2. Collect data.
3. Explore and clean the data (exploratory data analysis, EDA).
4. Split the data into training and test sets.
5. Choose a model and train it.
6. Evaluate it on the test set.
7. Tune hyperparameters and improve features.
8. Deploy the model and monitor it on real data.

## Data preparation

Real data is messy. Good preparation often matters more than the choice of algorithm.

### Missing values

- **Remove** rows or columns that have many missing values (only if little data is lost).
- **Impute** (fill in): mean or median for numeric columns (the median is safer when there are outliers), mode (most frequent value) for categorical columns.

### Encoding categorical data

- **Label (ordinal) encoding**: Small = 0, Medium = 1, Large = 2. Use it when the categories have a natural order.
- **One-hot encoding**: City ∈ {Delhi, Mumbai, Pune} becomes three 0/1 columns. Use it when there is no order, so the model does not assume Pune > Mumbai.

### Feature scaling

- **Min-max normalization**: `x' = (x − min) / (max − min)`, giving values in [0, 1].
- **Standardization (z-score)**: `z = (x − mean) / standard deviation`, giving mean 0 and standard deviation 1.

Scaling matters for distance-based models (k-NN, k-means, SVM) and for gradient descent. Decision trees do not need it.

Worked example for the values 10, 20, 30, 40, 50:
- Min-max of 40: `(40 − 10) / (50 − 10) = 30 / 40 = 0.75`
- Mean = 30; standard deviation = `√((400 + 100 + 0 + 100 + 400) / 5) = √200 ≈ 14.14`; z-score of 40 = `(40 − 30) / 14.14 ≈ 0.71`

### Outliers

Find outliers with a box plot, the **IQR rule** (below `Q1 − 1.5·IQR` or above `Q3 + 1.5·IQR`) or a z-score beyond about ±3. Then decide whether to remove, cap or keep them.

### Train/test split

- The **training set** is used to learn; the **test set** is kept aside to check performance on unseen data. Common ratios are 80:20 and 70:30.
- A **validation set** (for example 60:20:20) is used to tune hyperparameters, so the test set stays untouched until the end.
- For classification, use a **stratified** split so each set keeps the same class ratio.
- Avoid **data leakage**: fit scalers, imputers and encoders on the training data only, then apply them to the test data.

```python
from sklearn.model_selection import train_test_split

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42)
```

## Linear regression

Linear regression predicts a number as a weighted sum of the features.

- Simple: `y = w·x + b` (w = slope or weight, b = intercept or bias)
- Multiple: `y = w1·x1 + w2·x2 + ... + wn·xn + b`

Training finds the w and b that minimise the **mean squared error**:

`MSE = (1/n) · Σ (yi − ŷi)²`, where yi is the actual and ŷi the predicted value.

For simple linear regression, the **least squares** solution is:

`w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²` and `b = ȳ − w·x̄`

Other metrics: MAE (mean absolute error), RMSE (square root of MSE) and **R²**, the fraction of the variance in y explained by the model: `R² = 1 − SS_res / SS_tot`.

Assumptions: a linear relationship, independent errors, constant error variance (homoscedasticity), roughly normal errors and no strong multicollinearity between features.

### Worked example: hours studied vs marks

| x (hours) | y (marks) | x − x̄ | y − ȳ | (x − x̄)(y − ȳ) | (x − x̄)² |
|---|---|---|---|---|---|
| 1 | 50 | −2 | −14 | 28 | 4 |
| 2 | 55 | −1 | −9 | 9 | 1 |
| 3 | 65 | 0 | 1 | 0 | 0 |
| 4 | 70 | 1 | 6 | 6 | 1 |
| 5 | 80 | 2 | 16 | 32 | 4 |
| Sum: 15 | Sum: 320 | | | **75** | **10** |

- x̄ = 15 / 5 = 3 and ȳ = 320 / 5 = 64
- w = 75 / 10 = **7.5** and b = 64 − 7.5 × 3 = **41.5**
- Model: `marks = 7.5·hours + 41.5`. For 6 hours: 7.5 × 6 + 41.5 = **86.5**
- Predictions for x = 1 to 5: 49, 56.5, 64, 71.5, 79. Errors: 1, −1.5, 1, −1.5, 1.
- MSE = (1 + 2.25 + 1 + 2.25 + 1) / 5 = 7.5 / 5 = **1.5**
- SS_tot = 196 + 81 + 1 + 36 + 256 = 570, so R² = 1 − 7.5 / 570 ≈ **0.987**

## Gradient descent

For large datasets and most models, we cannot solve for the best weights directly. **Gradient descent** starts with some weights and repeatedly moves them a small step **opposite to the gradient** (the direction in which the cost increases fastest):

`w = w − α · ∂J/∂w` and `b = b − α · ∂J/∂b`

where J is the cost function and α is the **learning rate**.

- α too small: training is very slow.
- α too large: the steps overshoot the minimum and the cost may diverge.
- **Batch GD** uses all samples per step, **stochastic GD (SGD)** uses one sample, **mini-batch GD** uses a small batch (the usual choice).
- Feature scaling helps gradient descent converge faster.

Tiny example: minimise `J(w) = (w − 3)²`, whose gradient is `2(w − 3)`, with α = 0.1 and starting w = 0.

```text
Step 1: gradient = 2(0 − 3)    = −6     → w = 0    + 0.6   = 0.6
Step 2: gradient = 2(0.6 − 3)  = −4.8   → w = 0.6  + 0.48  = 1.08
Step 3: gradient = 2(1.08 − 3) = −3.84  → w = 1.08 + 0.384 = 1.464
```

Each step moves w closer to the minimum at w = 3, and the steps get smaller as the slope flattens.

## Logistic regression

Despite its name, logistic regression is a **classification** algorithm, mainly for two classes.

1. Compute a linear score: `z = w1·x1 + ... + wn·xn + b`
2. Squash it with the **sigmoid** function: `p = σ(z) = 1 / (1 + e^(−z))`, which lies between 0 and 1 and is read as P(y = 1 given x).
3. Predict class 1 if p ≥ 0.5 (equivalently z ≥ 0), else class 0. The **decision boundary** is linear.

The loss is **log loss** (binary cross-entropy), averaged over samples: `−[y·log(p) + (1 − y)·log(1 − p)]`. MSE is not used, because with the sigmoid it gives a non-convex cost. Training uses gradient descent. For more than two classes, use one-vs-rest or softmax (multinomial) regression.

Worked example: suppose a trained model for passing an exam is `z = 1.5·hours − 4`.
- 2 hours: z = −1, p = 1 / (1 + e^1) ≈ 0.27, so predict **fail**.
- 4 hours: z = 2, p = 1 / (1 + e^(−2)) ≈ 0.88, so predict **pass**.

### Linear vs logistic regression

| | Linear regression | Logistic regression |
|---|---|---|
| Task | Regression | Classification |
| Output | Any real number | Probability between 0 and 1 |
| Function | `y = w·x + b` | `p = σ(w·x + b)` |
| Loss | Mean squared error | Log loss (cross-entropy) |
| Example | Predict house price | Predict spam or not spam |

## Quick revision

- ML learns rules from data; Mitchell's definition uses task T, experience E and performance P.
- Supervised (labelled), unsupervised (unlabelled), semi-supervised and reinforcement (rewards) learning.
- Prepare data: handle missing values, encode categories, scale features, treat outliers.
- Fit preprocessing on the training set only to avoid data leakage.
- Linear regression minimises MSE; `w = Σ(x − x̄)(y − ȳ) / Σ(x − x̄)²`, `b = ȳ − w·x̄`.
- Gradient descent update: `w = w − α · ∂J/∂w`; the learning rate controls the step size.
- Logistic regression uses the sigmoid and log loss for classification.

## Important exam questions

1. Define machine learning with T, E and P. How is it different from traditional programming?
2. Explain supervised, unsupervised, semi-supervised and reinforcement learning with examples.
3. Explain the steps of data preprocessing: missing values, encoding and feature scaling.
4. Why do we split data into training, validation and test sets? What is data leakage?
5. Fit a simple linear regression line to given data and predict a new value.
6. Explain gradient descent. What happens if the learning rate is too high or too low?
7. Explain logistic regression and the sigmoid function. Why is it a classification method?
8. Compare linear regression and logistic regression.
