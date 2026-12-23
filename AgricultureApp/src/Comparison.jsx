import PropTypes from 'prop-types'
import { FIELDS } from './validation'
import { rankingType, resultType } from './types'

function Outcome({ title, ranking }) {
  return (
    <div className="min-w-0 rounded-2xl bg-canvas p-4 sm:p-6">
      <h3 className="text-sm font-semibold text-muted">{title}</h3>
      {ranking ? (
        <>
          <p className="mt-2 text-sm">Model prediction: <strong className="block text-title font-semibold wrap-anywhere capitalize">{ranking[0].crop}</strong></p>
          <p className="mt-2 text-sm text-muted">Runner-up: <span className="capitalize">{ranking[1].crop}</span></p>
        </>
      ) : <p className="mt-2 text-sm">Submit the current inputs to compare outcomes.</p>}
    </div>
  )
}

Outcome.propTypes = { title: PropTypes.string.isRequired, ranking: rankingType }

function Comparison({ baseline, result, onEditDuplicate, onRemove }) {
  const changed = result ? FIELDS.filter(({ key }) => baseline.values[key] !== result.values[key]) : []

  return (
    <section aria-labelledby="comparison-title" className="card">
      <h2 id="comparison-title" className="text-title font-semibold">Compare baseline and current</h2>
      <p className="mt-2 text-muted">These dataset matches are not field advice.</p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5">
        <Outcome title="Baseline" ranking={baseline.ranking} />
        <Outcome title="Current" ranking={result?.ranking} />
      </div>
      {result && (
        <div className="mt-8">
          <h3 className="font-semibold">Changed inputs</h3>
          {changed.length === 0 ? <p className="mt-1 text-muted">No input values changed.</p> : (
            <table className="mt-2 w-full table-fixed text-left text-sm tabular-nums">
              <thead className="text-muted"><tr><th scope="col" className="py-2 font-medium">Input</th><th scope="col" className="font-medium">Baseline</th><th scope="col" className="font-medium">Current</th></tr></thead>
              <tbody>
                {changed.map(({ key, label }) => (
                  <tr key={key} className="border-t border-line">
                    <th scope="row" className="py-3 pr-2 font-medium wrap-break-word">{label}</th>
                    <td className="py-3 pr-2 text-muted wrap-break-word">{baseline.values[key]}</td>
                    <td className="py-3 font-medium wrap-break-word">{result.values[key]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onEditDuplicate} className="btn btn-primary">Edit duplicate</button>
        <button type="button" onClick={onRemove} className="btn btn-quiet">Remove baseline</button>
      </div>
    </section>
  )
}

Comparison.propTypes = {
  baseline: PropTypes.shape({ values: PropTypes.objectOf(PropTypes.number).isRequired, ranking: rankingType.isRequired }).isRequired,
  result: resultType,
  onEditDuplicate: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
}

export default Comparison
