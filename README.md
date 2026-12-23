<div align="center">

<a href="https://dakuaisu.github.io/crop-explorer/"><img src="docs/home.webp" alt="AgriApp home page: the headline “Explore crop predictions” above misty green tea gardens" width="100%"></a>

<h1>AgriApp</h1>

**A crop prediction model you can question.**<br>
Trained in Python, running entirely in your browser, and open about what it gets wrong.

[![CI](https://github.com/Dakuaisu/crop-explorer/actions/workflows/ci.yml/badge.svg)](https://github.com/Dakuaisu/crop-explorer/actions/workflows/ci.yml)
[![Deploy](https://github.com/Dakuaisu/crop-explorer/actions/workflows/pages.yml/badge.svg)](https://github.com/Dakuaisu/crop-explorer/actions/workflows/pages.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-1e7a3c)](LICENSE)

[**Live demo**](https://dakuaisu.github.io/crop-explorer/) · [How it works](#how-it-works) · [Results](#results) · [Run it locally](#run-it-locally) · [Model card](#model-card)

</div>

## Overview

AgriApp takes seven soil and climate readings and predicts one of 22 crops. Alongside the answer, it shows the
recorded crop for its sample rows, breaks down why the model chose what it did, and gives you a button for a case
it got wrong.

| | |
|---|---|
| **2,200 of 2,200** | dataset rows where the browser returns the same crop as scikit-learn |
| **438 of 440** | held-out rows predicted correctly |
| **0** | network requests to make a prediction |
| **7.6 KB** | model size, as plain JSON |

> [!IMPORTANT]
> This is an educational project. The dataset is partly synthetic and nothing here has been validated on real
> fields, so don't use it to decide what to plant.

## Features

### See where the model fails

Both samples are real dataset rows the model never saw in training. One is predicted correctly. The other was
recorded as rice, and the model calls it jute. Edit any reading and the recorded label disappears, because it no
longer applies.

<img src="docs/result.webp" alt="A held-out sample with the prediction “Jute” above the recorded crop “Rice”" width="100%">

### See why it chose that crop

Every prediction ranks all 22 crops and shows how far each reading pushed the model towards the winner or the
runner-up.

<img src="docs/explanation.webp" alt="Bars showing how much each reading favoured jute or rice, beside the full crop ranking" width="100%">

### Ask “what if?”

Save a result as a baseline, change a reading, and compare both outcomes side by side.

<img src="docs/comparison.webp" alt="Baseline and current predictions compared, with the changed rainfall reading listed below" width="100%">

## How it works

```mermaid
flowchart LR
    data[(Dataset<br/>2,200 rows)] --> train[train.py<br/>scikit-learn]
    train --> model[model.json]
    train --> preds[sklearn_predictions.json]
    model --> js[predict.js<br/>in the browser]
    js --> ui[Prediction, ranking<br/>and explanation]
    js <-. "parity test, every row" .-> preds
```

The model is Gaussian naive Bayes, so all it needs is a prior for each crop, plus a mean and a variance for each
crop and reading. `train.py` exports those numbers, and `predict.js` scores each crop $c$ from readings $x$:

$$\text{score}(c) = \log P(c) + \sum_{j=1}^{7} \log \mathcal{N}\left(x_j \mid \mu_{cj},\ \sigma^2_{cj}\right)$$

The highest score wins. Because the score is a sum, each reading's contribution can be read off directly, which
is what the explanation bars show.

### Engineering decisions

| Decision | Reason |
|---|---|
| **Run the model in the browser** | No server to host and no cold start. Readings never leave the page. |
| **Naive Bayes over tree ensembles** | It scores about the same here, fits in a small JSON file and is easy to explain. |
| **Test parity on every row** | Rewriting a model in another language can fail silently, so CI compares every prediction. |
| **Retrain in CI** | Training is deterministic. The build fails if the committed model, predictions or report change. |
| **Reject out-of-range readings** | The model has no basis for values outside the data it was built from. |

## Results

Measured on a stratified 80/20 split with seed 42, giving 440 held-out rows.

| Model | Accuracy | Errors |
|---|---:|---:|
| **Gaussian naive Bayes (shipped)** | **99.5%** | **2** |
| Bagged decision trees | 98.9% | 5 |
| Single decision tree | 98.0% | 9 |
| Majority class | 4.5% | 420 |

Five-fold cross-validation gives 99.5% (standard deviation 0.2%). Both errors are rice predicted as jute. The
[evaluation report](training/evaluation.md) has the full confusion matrix.

**These scores say more about the dataset than the model.** When even simple models come close to perfect, the
crops form tidy, well-separated clusters. Real farms are unlikely to be that neat.

## Run it locally

You need Node 22. The trained model is already in the repository.

```sh
git clone https://github.com/Dakuaisu/crop-explorer.git
cd crop-explorer/AgricultureApp
npm ci
npm run dev
```

Then open http://localhost:5173.

<details>
<summary><b>Retrain the model</b> (Python 3.12)</summary>

```sh
cd training
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python train.py
```

</details>

<details>
<summary><b>Run the same checks as CI</b></summary>

From the repository root, with the Python environment above active:

```sh
(cd training && ruff check . && python -m unittest test_held_out_samples && python train.py && git diff --exit-code -- .)
(cd AgricultureApp && npm ci && npm run lint && npm test && npm run build)
```

</details>

## Project structure

```text
AgricultureApp/                 React site
  src/predict.js                scoring, ranking and explanation
  src/validation.js             input ranges and error messages
  src/Croprecc.jsx              prediction page
  src/*.test.*                  parity, validation and interface tests
training/
  train.py                      trains, evaluates and exports the model
  model.json                    parameters the browser loads
  held_out_samples.json         the two sample rows
  evaluation.md                 generated report
  data/                         dataset and its licence notice
.github/workflows/              CI and GitHub Pages deployment
```

**Built with** React 18, Tailwind CSS 4, Vite 8 and Vitest for the site, scikit-learn 1.9 and pandas for training,
and GitHub Actions and Pages for delivery.

## Model card

| | |
|---|---|
| **Intended use** | Learning how a simple classifier behaves. Not agronomic advice. |
| **Data** | [Crop Recommendation Dataset](https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset) by Atharva Ingle: 22 crops with 100 rows each |
| **Origin of the data** | Built by augmenting Indian rainfall, climate and fertiliser data. The method isn't documented, so treat it as partly synthetic. |
| **Training** | scikit-learn `GaussianNB` with default settings and no preprocessing, on 1,760 rows |
| **Output** | One of 22 crops, plus a ranking. The scores are not probabilities of a successful harvest. |

<details>
<summary><b>Accepted input ranges</b></summary>

| Reading | Range | Note |
|---|---|---|
| Nitrogen (N) | 0–140 | Units not documented in the dataset |
| Phosphorus (P) | 5–145 | Units not documented in the dataset |
| Potassium (K) | 5–205 | Units not documented in the dataset |
| Soil pH | 3.5–10 | |
| Temperature | 8–44 °C | |
| Relative humidity | 14–100% | |
| Rainfall | 20–299 mm | Time period not documented in the dataset |

</details>

## Background

AgriApp began as a 2024 college group project. A 2026 audit found that its prediction page had never worked end
to end: the route returned a 404, and the model behind it scored 9.1%. The project was cut back to one feature
and rebuilt around a model that could be reproduced and tested. [AUDIT.md](AUDIT.md) lists all 30 findings.

## Authors

Adnan Rashid, Anushikha Singh and Utkarsh Dwivedi.

## License

The code is available under the [MIT License](LICENSE). The dataset is licensed separately under
[Apache 2.0](training/data/NOTICE.md).

Photos are CC0, from Wikimedia Commons:
[Amidst the Tea Gardens](https://commons.wikimedia.org/wiki/File:Amidst_the_Tea_Gardens_%28Unsplash%29.jpg) by Vivek Kumar and
[Foggy Foliage](https://commons.wikimedia.org/wiki/File:Foggy_Foliage_%28Unsplash%29.jpg) by Will Langenberg.
