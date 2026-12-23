import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { FIELDS, validate } from './validation'
import { explainMatches, rankMatches } from './predict'
import samples from '../../training/held_out_samples.json'

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, '']))

function Croprecc() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)
  const [baseline, setBaseline] = useState(null)
  const [sample, setSample] = useState(null)
  const firstInput = useRef(null)
  const resultHeading = useRef(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    setResult(null)
    setSample((current) => current ? { modified: true } : null)
    if (errors[name]) setErrors({ ...errors, [name]: validate(next).errors[name] })
  }

  const runPrediction = (draft) => {
    setResult(null)
    const { errors: found, payload } = validate(draft)
    setErrors(found)
    if (Object.keys(found).length) return
    const ranking = rankMatches(payload)
    setResult({ values: payload, draft: { ...draft }, ranking, explanation: explainMatches(payload, ranking) })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const form = e.currentTarget
    flushSync(() => runPrediction(values))
    const target = form.querySelector('[aria-invalid="true"]') ?? resultHeading.current
    target.focus()
  }

  const reset = () => {
    setResult(null)
    setValues(EMPTY)
    setErrors({})
    setSample(null)
  }

  const runSample = (example) => {
    const draft = { ...example.values }
    setValues(draft)
    setSample({ recordedCrop: example.recordedCrop, modified: false })
    runPrediction(draft)
  }

  const saveBaseline = () => {
    setBaseline({
      values: { ...result.values },
      draft: { ...result.draft },
      ranking: result.ranking.map((entry) => ({ ...entry })),
      fromSample: Boolean(sample),
    })
  }

  const editDuplicate = () => {
    setValues({ ...baseline.draft })
    setErrors({})
    setResult(null)
    setSample(baseline.fromSample ? { modified: true } : null)
    firstInput.current?.focus()
  }

  const changedFields = baseline && result
    ? FIELDS.filter(({ key }) => baseline.values[key] !== result.values[key])
    : []

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="mb-6 text-center text-3xl font-extrabold text-background sm:text-4xl">Explore crop predictions</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => runSample(samples.correct)} className="rounded-lg border border-primary bg-white/60 px-5 py-2.5 font-medium text-background hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">
          Try a sample
        </button>
        <button type="button" onClick={() => runSample(samples.mistake)} className="rounded-lg border border-primary bg-white/60 px-5 py-2.5 font-medium text-background hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">
          Try a case the model got wrong
        </button>
      </div>
      <div role="status">
        {sample?.modified && <p className="mt-4 font-medium text-background">Modified sample</p>}
        {result && (
          <section className="mt-4 rounded-lg bg-white/80 p-4 text-gray-900 shadow-sm sm:p-6">
            <div>
              {sample && !sample.modified && <p className="text-sm font-medium">Held-out sample</p>}
              <h2 ref={resultHeading} tabIndex={-1} className="text-xl font-bold focus:outline-hidden">Model prediction: <span className="capitalize">{result.ranking[0].crop}</span></h2>
              {sample && !sample.modified && (
                <>
                  <p className="mt-1">Recorded crop: <strong className="capitalize">{sample.recordedCrop}</strong></p>
                  <p className="text-sm">{result.ranking[0].crop === sample.recordedCrop ? 'Matches recorded crop.' : 'Does not match recorded crop.'}</p>
                </>
              )}
              <p className="mt-2 text-sm text-gray-800">This is not field advice or a basis for agricultural decisions.</p>
            </div>
          </section>
        )}
      </div>
      <form onSubmit={handleSubmit} noValidate className="mt-6 grid gap-4 rounded-lg bg-white/60 p-4 shadow-sm sm:grid-cols-2 sm:p-6">
        {FIELDS.map(({ key, label, min, max, step }) => (
          <div key={key}>
            <label htmlFor={key} className="block text-sm font-medium text-gray-800">{label}</label>
            <input
              ref={key === 'N' ? firstInput : undefined}
              id={key}
              name={key}
              type="number"
              inputMode="decimal"
              min={min}
              max={max}
              step={step === 0.1 ? 'any' : step}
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
          Run prediction
        </button>
        <button type="button" onClick={reset} className="rounded-lg border border-primary px-5 py-2.5 font-medium text-background hover:bg-white sm:col-span-2">
          Start again
        </button>
      </form>
      {baseline && (
        <section aria-labelledby="comparison-title" className="mt-6 rounded-lg bg-white/80 p-4 text-gray-900 shadow-sm sm:p-6">
          <h2 id="comparison-title" className="text-xl font-bold">Compare baseline and current</h2>
          <p className="mt-2 text-sm">These dataset matches are not field advice.</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="min-w-0 rounded-sm border border-gray-300 p-3">
              <h3 className="font-bold">Baseline</h3>
              <p className="mt-1 text-sm">Model prediction: <strong className="capitalize">{baseline.ranking[0].crop}</strong></p>
              <p className="text-sm">Runner-up: <span className="capitalize">{baseline.ranking[1].crop}</span></p>
            </div>
            <div className="min-w-0 rounded-sm border border-gray-300 p-3">
              <h3 className="font-bold">Current</h3>
              {result ? (
                <>
                  <p className="mt-1 text-sm">Model prediction: <strong className="capitalize">{result.ranking[0].crop}</strong></p>
                  <p className="text-sm">Runner-up: <span className="capitalize">{result.ranking[1].crop}</span></p>
                </>
              ) : <p className="mt-1 text-sm">Submit the current inputs to compare outcomes.</p>}
            </div>
          </div>
          {result && (
            <div className="mt-4">
              <h3 className="font-bold">Changed inputs</h3>
              {changedFields.length === 0 ? <p className="mt-1 text-sm">No input values changed.</p> : (
                <table className="mt-2 w-full table-fixed text-left text-sm">
                  <thead><tr><th scope="col">Input</th><th scope="col">Baseline</th><th scope="col">Current</th></tr></thead>
                  <tbody>
                    {changedFields.map(({ key, label }) => (
                      <tr key={key} className="border-t border-gray-300">
                        <th scope="row" className="break-words py-2 pr-2 font-medium">{label}</th>
                        <td className="break-words py-2 pr-2">{baseline.values[key]}</td>
                        <td className="break-words py-2">{result.values[key]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={editDuplicate} className="rounded-lg bg-background px-4 py-2 text-sm font-medium text-white hover:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">Edit duplicate</button>
            <button type="button" onClick={() => setBaseline(null)} className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-background hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">Remove baseline</button>
          </div>
        </section>
      )}
      {result && (
        <section className="mt-6 rounded-lg bg-white/80 p-4 text-gray-900 shadow-sm sm:p-6">
          <button type="button" onClick={saveBaseline} className="rounded-lg border border-primary px-4 py-2 text-sm font-medium text-background hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-background">
            {baseline ? 'Replace baseline with current result' : 'Save as baseline'}
          </button>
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
        </section>
      )}
    </div>
  )
}

export default Croprecc
