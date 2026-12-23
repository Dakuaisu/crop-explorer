import { FIELDS } from './validation'
import { resultType } from './types'

const LABELS = Object.fromEntries(FIELDS.map(({ key, label }) => [key, label]))

function Explanation({ result }) {
  const { ranking, explanation } = result
  const [winner, runnerUp] = ranking
  const largest = Math.max(...explanation.differences.map(({ delta }) => Math.abs(delta))) || 1

  return (
    <div className="grid gap-5 lg:grid-cols-[1.7fr_1fr]">
      <section className="card">
        <h2 className="text-title font-semibold">
          {winner.score === runnerUp.score
            ? `Why ${winner.crop} and ${runnerUp.crop} are tied`
            : `Why ${winner.crop} ranked ahead of ${runnerUp.crop}`}
        </h2>
        <p className="mt-3 text-sm text-muted">
          These differences are model log-score contributions, not percentages or causal effects. Fitted means
          describe the model&apos;s training split; class priors also contribute {explanation.priorDifference.toPrecision(3)} log-score units.
        </p>
        <div aria-hidden="true" className="mt-6 flex justify-between text-caption font-semibold">
          <span className="text-soil">Favors {runnerUp.crop}</span>
          <span className="text-leaf">Favors {winner.crop}</span>
        </div>
        <ul className="mt-3">
          {explanation.differences.map(({ key, input, winnerMean, runnerUpMean, delta }) => (
            <li key={key} className="border-t border-line py-4">
              <strong className="font-semibold">{LABELS[key]}</strong>
              <div aria-hidden="true" className="relative my-2.5 h-2 rounded-full bg-canvas">
                <span
                  className={`absolute inset-y-0 min-w-0.5 ${delta < 0 ? 'right-1/2 rounded-l-full bg-soil' : 'left-1/2 rounded-r-full bg-leaf'}`}
                  style={{ width: `${(Math.abs(delta) / largest) * 50}%` }}
                />
                <span className="absolute -inset-y-1 left-1/2 w-px bg-[#86868b]" />
              </div>
              <p className="text-sm">{delta === 0 ? 'No difference in this feature’s model contribution.' : `This feature favors ${delta > 0 ? winner.crop : runnerUp.crop} by ${Math.abs(delta).toPrecision(3)} log-score units.`}</p>
              <p className="text-sm text-muted">Your input: {Number(input.toFixed(2))}. Fitted mean: {winnerMean.toFixed(2)} for {winner.crop}, {runnerUpMean.toFixed(2)} for {runnerUp.crop}.</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2 className="text-title font-semibold">Ranked crop matches</h2>
        <p className="mt-3 text-sm text-muted">Ordered by the model&apos;s log score; ties follow model class order.</p>
        <ol aria-label="Ranked crop matches" className="mt-5 columns-2 gap-6 text-sm lg:columns-1">
          {ranking.map(({ crop }, i) => (
            <li key={crop} className={`flex break-inside-avoid gap-3 py-1.5 ${i < 2 ? 'font-semibold' : ''}`}>
              <span className="w-5 text-right text-muted tabular-nums">{i + 1}</span>
              <span className="capitalize">{crop}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

Explanation.propTypes = { result: resultType.isRequired }

export default Explanation
