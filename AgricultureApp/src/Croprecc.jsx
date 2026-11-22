import { useState } from 'react'
import { FIELDS, validate } from './validation'
import { explainMatches, rankMatches } from './predict'

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, '']))
const RICE_EXAMPLE = { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82', ph: '6.5', rainfall: '203' }

function Croprecc() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    setResult(null)
    if (errors[name]) setErrors({ ...errors, [name]: validate(next).errors[name] })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setResult(null)
    const { errors: found, payload } = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    const ranking = rankMatches(payload)
    setResult({ values: payload, ranking, explanation: explainMatches(payload, ranking) })
  }

  const reset = () => {
    setResult(null)
    setValues(EMPTY)
    setErrors({})
  }

  const loadExample = () => {
    setValues({ ...RICE_EXAMPLE })
    setErrors({})
    setResult(null)
  }

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-center text-3xl font-extrabold text-background sm:text-4xl">Crop Recommendation</h1>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 rounded-lg bg-white/60 p-4 shadow-sm sm:grid-cols-2 sm:p-6">
        <button type="button" onClick={loadExample} className="rounded-lg border border-primary px-5 py-2.5 font-medium text-background hover:bg-white sm:col-span-2">
          Load rice example
        </button>
        {FIELDS.map(({ key, label, min, max, step }) => (
          <div key={key}>
            <label htmlFor={key} className="block text-sm font-medium text-gray-800">{label}</label>
            <input
              id={key}
              name={key}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step}
              required
              value={values[key]}
              onChange={handleChange}
              placeholder={`${min} – ${max}`}
              aria-invalid={Boolean(errors[key])}
              aria-describedby={`${key}-hint${errors[key] ? ` ${key}-error` : ''}`}
              className={`mt-1 w-full rounded-sm border bg-white px-3 py-2 text-gray-900 focus:outline-hidden focus:ring-2 focus:ring-secondary ${errors[key] ? 'border-red-600' : 'border-gray-300'}`}
            />
            <p id={`${key}-hint`} className="mt-1 text-sm text-gray-800">
              Dataset range: {min}–{max}.
              {['N', 'P', 'K'].includes(key) && ' NPK units are not documented in the dataset.'}
              {key === 'rainfall' && ' Rainfall duration is not documented in the dataset.'}
            </p>
            {errors[key] && <p id={`${key}-error`} className="mt-1 text-sm text-red-700">{errors[key]}</p>}
          </div>
        ))}
        <button type="submit" className="rounded-lg bg-secondary px-5 py-2.5 font-medium text-white hover:bg-primary sm:col-span-2">
          Recommend a crop
        </button>
      </form>
      {result && (
        <section className="mt-6 rounded-lg bg-white/80 p-4 text-gray-900 shadow-sm sm:p-6">
          <div role="status">
            <p className="text-lg">Closest crop match in this dataset: <strong className="capitalize">{result.ranking[0].crop}</strong></p>
            <p className="mt-2 text-sm text-gray-800">This is not field advice or a basis for agricultural decisions.</p>
          </div>
          <h2 className="mt-6 text-xl font-bold">Ranked crop matches</h2>
          <p className="mt-1 text-sm">Ordered by the model&apos;s log score; ties follow model class order.</p>
          <ol aria-label="Ranked crop matches" className="mt-3 grid list-decimal gap-1 pl-6 sm:grid-cols-2">
            {result.ranking.map(({ crop }) => <li key={crop} className="capitalize">{crop}</li>)}
          </ol>
          <h2 className="mt-6 text-xl font-bold">
            {result.ranking[0].score === result.ranking[1].score
              ? `Why ${result.ranking[0].crop} and ${result.ranking[1].crop} are tied`
              : `Why ${result.ranking[0].crop} ranked ahead of ${result.ranking[1].crop}`}
          </h2>
          <p className="mt-2 text-sm">
            These differences are model log-score contributions, not percentages or causal effects. Fitted means
            describe the model&apos;s training split; class priors also contribute {result.explanation.priorDifference.toPrecision(3)} log-score units.
          </p>
          <ul className="mt-3 space-y-3">
            {result.explanation.differences.map(({ key, input, winnerMean, runnerUpMean, delta }) => (
              <li key={key} className="border-t border-gray-300 pt-3">
                <strong>{FIELDS.find((field) => field.key === key).label}</strong>
                <p className="text-sm">Your input: {input}. {result.ranking[0].crop} fitted mean: {winnerMean.toFixed(2)}; {result.ranking[1].crop} fitted mean: {runnerUpMean.toFixed(2)}.</p>
                <p className="text-sm">{delta === 0 ? 'No difference in this feature’s model contribution.' : `This feature favors ${delta > 0 ? result.ranking[0].crop : result.ranking[1].crop} by ${Math.abs(delta).toPrecision(3)} log-score units.`}</p>
              </li>
            ))}
          </ul>
          <button onClick={reset} className="mt-6 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-primary">
            Start again
          </button>
        </section>
      )}
    </div>
  )
}

export default Croprecc
