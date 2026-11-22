import { useState } from 'react'
import { FIELDS, validate } from './validation'
import { predict } from './predict'

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, '']))
const RICE_EXAMPLE = { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82', ph: '6.5', rainfall: '203' }

function Croprecc() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [crop, setCrop] = useState(null)

  const handleChange = (e) => {
    const { name, value } = e.target
    const next = { ...values, [name]: value }
    setValues(next)
    setCrop(null)
    if (errors[name]) setErrors({ ...errors, [name]: validate(next).errors[name] })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setCrop(null)
    const { errors: found, payload } = validate(values)
    setErrors(found)
    if (Object.keys(found).length) return
    setCrop(predict(payload))
  }

  const reset = () => {
    setCrop(null)
    setValues(EMPTY)
    setErrors({})
  }

  const loadExample = () => {
    setValues({ ...RICE_EXAMPLE })
    setErrors({})
    setCrop(null)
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
      {crop && (
        <div className="mt-6 rounded-lg bg-white/80 p-4 shadow-sm" role="status">
          <p className="text-lg">Closest crop match in this dataset: <strong className="capitalize">{crop}</strong></p>
          <p className="mt-2 text-sm text-gray-800">This is not field advice or a basis for agricultural decisions.</p>
          <button onClick={reset} className="mt-3 rounded-lg bg-secondary px-4 py-2 text-sm font-medium text-white hover:bg-primary">
            Start again
          </button>
        </div>
      )}
    </div>
  )
}

export default Croprecc
