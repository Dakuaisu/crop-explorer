import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import model from '../../training/model.json'
import sklearnPredictions from '../../training/sklearn_predictions.json'
import { explainMatches, predict, rankMatches } from './predict'

const csv = readFileSync(new URL('../../training/data/Crop_recommendation.csv', import.meta.url), 'utf8')
const [header, ...lines] = csv.trim().split('\n')
const columns = header.split(',')
const rows = lines.map((line) => {
  const cells = line.split(',')
  return Object.fromEntries(model.features.map((f) => [f, Number(cells[columns.indexOf(f)])]))
})

describe('predict', () => {
  it('has one sklearn prediction per dataset row', () => {
    expect(rows).toHaveLength(2200)
    expect(sklearnPredictions).toHaveLength(rows.length)
  })

  it("matches sklearn's predict exactly on every row of the dataset", () => {
    const mismatches = rows
      .map((row, i) => ({ row: i, js: predict(row), sklearn: sklearnPredictions[i] }))
      .filter((r) => r.js !== r.sklearn)
    expect(mismatches).toEqual([])
  })

  it('uses only predict-time parameters with no preprocessing', () => {
    expect(model.type).toBe('GaussianNB')
    expect(model.preprocessing).toEqual([])
  })

  it('ranks the sklearn winner first for every dataset row', () => {
    expect(rows.map((row) => rankMatches(row)[0].crop)).toEqual(sklearnPredictions)
  })

  it('keeps model class order for exact score ties', () => {
    const tied = {
      features: ['N'], classes: ['first', 'second', 'third'],
      class_prior: [0.4, 0.4, 0.2], theta: [[1], [1], [1]], var: [[1], [1], [1]],
    }
    const ranking = rankMatches({ N: 1 }, tied)
    expect(ranking.map((entry) => entry.crop)).toEqual(['first', 'second', 'third'])
    expect(predict({ N: 1 }, tied)).toBe('first')
  })

  it('explains the winner using actual inputs, fitted means, and log-score contributions', () => {
    const example = {
      features: ['N', 'P'], classes: ['first', 'second'],
      class_prior: [0.5, 0.5], theta: [[0, 2], [2, 0]], var: [[1, 1], [1, 1]],
    }
    const values = { N: 0, P: 2 }
    const ranking = rankMatches(values, example)
    const explanation = explainMatches(values, ranking, example)
    expect(explanation.differences).toEqual([
      { key: 'N', input: 0, winnerMean: 0, runnerUpMean: 2, delta: 2 },
      { key: 'P', input: 2, winnerMean: 2, runnerUpMean: 0, delta: 2 },
    ])
    expect(explanation.priorDifference).toBe(0)
    expect(explanation.differences.reduce((sum, field) => sum + field.delta, explanation.priorDifference))
      .toBeCloseTo(ranking[0].score - ranking[1].score)
  })
})
