import { forwardRef } from 'react'
import PropTypes from 'prop-types'

const NOTES = {
  N: 'The units are not documented.',
  P: 'The units are not documented.',
  K: 'The units are not documented.',
  rainfall: 'The duration is not documented.',
}

const Field = forwardRef(function Field({ field, value, error, onChange }, ref) {
  const { key, label, min, max, step } = field
  const position = value !== '' && !error ? ((Number(value) - min) / (max - min)) * 100 : null
  const inRange = position !== null && position >= 0 && position <= 100

  return (
    <div>
      <label htmlFor={key} className="text-sm font-semibold">{label}</label>
      <input
        ref={ref}
        id={key}
        name={key}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        step={step === 0.1 ? 'any' : step}
        required
        value={value}
        onChange={onChange}
        aria-invalid={Boolean(error)}
        aria-describedby={`${key}-hint${error ? ` ${key}-error` : ''}`}
        className={`mt-2 h-12 w-full rounded-field border bg-white px-4 tabular-nums transition-shadow focus:border-leaf focus:ring-4 focus:ring-leaf/15 focus:outline-hidden ${error ? 'border-danger' : 'border-[#86868b]'}`}
      />
      <div aria-hidden="true" className="relative mx-1 mt-3 h-1 rounded-full bg-line">
        {inRange && (
          <span
            className="absolute top-1/2 h-3 w-[3px] -translate-1/2 rounded-full bg-leaf ring-2 ring-white transition-[left] duration-300"
            style={{ left: `${position}%` }}
          />
        )}
      </div>
      <p id={`${key}-hint`} className="mt-2.5 text-caption text-muted">
        Dataset range: {min}–{max}. {NOTES[key]}
      </p>
      {error && <p id={`${key}-error`} className="mt-1 text-caption font-medium text-danger">{error}</p>}
    </div>
  )
})

Field.propTypes = {
  field: PropTypes.shape({
    key: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    min: PropTypes.number.isRequired,
    max: PropTypes.number.isRequired,
    step: PropTypes.number.isRequired,
  }).isRequired,
  value: PropTypes.string.isRequired,
  error: PropTypes.string,
  onChange: PropTypes.func.isRequired,
}

export default Field
