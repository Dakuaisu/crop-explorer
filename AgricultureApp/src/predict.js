import model from '../../training/model.json'

// Mirrors sklearn GaussianNB._joint_log_likelihood; var already includes epsilon.
export function rankMatches(values, m = model) {
  const x = m.features.map((f) => values[f])
  const ranking = m.classes.map((crop, i) => {
    let logNorm = 0
    let sq = 0
    for (let j = 0; j < x.length; j++) logNorm += Math.log(2 * Math.PI * m.var[i][j])
    for (let j = 0; j < x.length; j++) sq += (x[j] - m.theta[i][j]) ** 2 / m.var[i][j]
    const score = Math.log(m.class_prior[i]) + (-0.5 * logNorm - 0.5 * sq)
    return { crop, score, index: i }
  })
  return ranking.sort((a, b) => b.score - a.score || a.index - b.index)
}

export function predict(values, m = model) {
  return rankMatches(values, m)[0].crop
}

export function explainMatches(values, ranking, m = model) {
  const winner = ranking[0].index
  const runnerUp = ranking[1].index
  const differences = m.features.map((key, j) => {
    const input = values[key]
    const contribution = (i) => -0.5 * (
      Math.log(2 * Math.PI * m.var[i][j]) + (input - m.theta[i][j]) ** 2 / m.var[i][j]
    )
    return {
      key, input, winnerMean: m.theta[winner][j], runnerUpMean: m.theta[runnerUp][j],
      delta: contribution(winner) - contribution(runnerUp),
    }
  })
  differences.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))
  return { differences, priorDifference: Math.log(m.class_prior[winner]) - Math.log(m.class_prior[runnerUp]) }
}
