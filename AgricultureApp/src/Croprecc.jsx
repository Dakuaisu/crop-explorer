import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { FIELDS, validate } from './validation'
import { explainMatches, rankMatches } from './predict'
import Hero from './Hero'
import Field from './Field'
import Result from './Result'
import Comparison from './Comparison'
import Explanation from './Explanation'
import Proof from './Proof'
import samples from '../../training/held_out_samples.json'

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, '']))
const GROUPS = [
  { title: 'Soil', keys: ['N', 'P', 'K', 'ph'] },
  { title: 'Climate', keys: ['temperature', 'humidity', 'rainfall'] },
].map(({ title, keys }) => ({ title, fields: keys.map((key) => FIELDS.find((f) => f.key === key)) }))

function Croprecc() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [result, setResult] = useState(null)
  const [baseline, setBaseline] = useState(null)
  const [sample, setSample] = useState(null)
  const firstInput = useRef(null)
  const form = useRef(null)
  const resultPanel = useRef(null)
  const resultHeading = useRef(null)
  const runs = useRef(0)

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
    runs.current += 1
    setResult({ id: runs.current, values: payload, draft: { ...draft }, ranking, explanation: explainMatches(payload, ranking) })
  }

  const showOutcome = () => {
    const invalid = form.current.querySelector('[aria-invalid="true"]')
    if (invalid) {
      invalid.focus()
      return
    }
    resultHeading.current.focus({ preventScroll: true })
    const { top, bottom } = resultPanel.current.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight) resultPanel.current.scrollIntoView?.({ block: 'start' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    flushSync(() => runPrediction(values))
    showOutcome()
  }

  const reset = () => {
    setResult(null)
    setValues(EMPTY)
    setErrors({})
    setSample(null)
  }

  const runSample = (example) => {
    const draft = { ...example.values }
    flushSync(() => {
      setValues(draft)
      setSample({ recordedCrop: example.recordedCrop, modified: false })
      runPrediction(draft)
    })
    showOutcome()
  }

  const saveBaseline = () => {
    setBaseline({
      values: { ...result.values },
      draft: { ...result.draft },
      ranking: result.ranking.map((entry) => ({ ...entry })),
      sample,
    })
  }

  const editDuplicate = () => {
    setValues({ ...baseline.draft })
    setErrors({})
    setResult(null)
    setSample(baseline.sample)
    firstInput.current?.focus()
  }

  return (
    <>
      <Hero onSample={() => runSample(samples.correct)} onMistake={() => runSample(samples.mistake)} />
      <section aria-labelledby="readings-title" className="py-20 md:py-28">
        <div className="shell">
          <h2 id="readings-title" className="text-section font-semibold">Change a reading. See what shifts.</h2>
          <p className="mt-4 max-w-2xl text-lead text-muted">
            Start from a sample or enter your own. Each value has to fall within the range the model was trained on.
          </p>
          <div className="mt-10 grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
            <form ref={form} onSubmit={handleSubmit} noValidate className="card">
              {GROUPS.map(({ title, fields }) => (
                <fieldset key={title} className="mb-10">
                  <legend className="text-title font-semibold">{title}</legend>
                  <div className="mt-5 grid gap-x-6 gap-y-7 sm:grid-cols-2">
                    {fields.map((field) => (
                      <Field
                        key={field.key}
                        ref={field.key === 'N' ? firstInput : undefined}
                        field={field}
                        value={values[field.key]}
                        error={errors[field.key]}
                        onChange={handleChange}
                      />
                    ))}
                  </div>
                </fieldset>
              ))}
              <div className="flex flex-wrap gap-3">
                <button type="submit" className="btn btn-primary">Run prediction</button>
                <button type="button" onClick={reset} className="btn btn-quiet">Start again</button>
              </div>
            </form>
            <div ref={resultPanel} className="lg:sticky lg:top-18">
              <Result ref={resultHeading} result={result} sample={sample} hasBaseline={Boolean(baseline)} onSaveBaseline={saveBaseline} />
            </div>
          </div>
          <div className="mt-5 space-y-5">
            {baseline && (
              <Comparison baseline={baseline} result={result} onEditDuplicate={editDuplicate} onRemove={() => setBaseline(null)} />
            )}
            {result && <Explanation result={result} />}
          </div>
        </div>
      </section>
      <Proof />
    </>
  )
}

export default Croprecc
