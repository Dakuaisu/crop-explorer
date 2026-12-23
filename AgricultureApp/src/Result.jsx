import { forwardRef } from 'react'
import PropTypes from 'prop-types'
import { resultType } from './types'

const Result = forwardRef(function Result({ result, sample, hasBaseline, onSaveBaseline }, headingRef) {
  const recorded = sample && !sample.modified ? sample.recordedCrop : null
  const matches = result && recorded === result.ranking[0].crop

  return (
    <div className="flex min-h-80 flex-col rounded-card bg-forest bg-radial-[at_85%_0%] from-[#1f5a35] to-forest to-70% p-6 text-white md:p-9">
      <div role="status">
        {sample?.modified && <p className="mb-4 w-fit rounded-full bg-white/15 px-3 py-1 text-caption font-medium">Modified sample</p>}
        {result && (
          <div key={result.id} className="animate-reveal">
            {recorded && <p className="mb-4 w-fit rounded-full bg-white/15 px-3 py-1 text-caption font-medium">Held-out sample</p>}
            <h2 ref={headingRef} tabIndex={-1} className="focus:outline-hidden">
              <span className="block font-semibold text-mint">Model prediction: </span>
              <span className="mt-1 block text-display font-semibold wrap-anywhere capitalize">{result.ranking[0].crop}</span>
            </h2>
            {recorded && (
              <div className="mt-6 border-t border-white/20 pt-5">
                <p>Recorded crop: <strong className="font-semibold capitalize">{recorded}</strong></p>
                <p className="text-mint">{matches ? 'Matches recorded crop.' : 'Does not match recorded crop.'}</p>
              </div>
            )}
            <p className="mt-6 text-caption text-white/75">This is not field advice or a basis for agricultural decisions.</p>
          </div>
        )}
      </div>
      {result ? (
        <div className="mt-auto pt-8">
          <button type="button" onClick={onSaveBaseline} className="btn bg-white text-forest hover:bg-mint focus-visible:outline-white">
            {hasBaseline ? 'Replace baseline with current result' : 'Save as baseline'}
          </button>
        </div>
      ) : (
        <div className="my-auto py-6">
          <p className="text-title font-semibold">Your prediction appears here.</p>
          <p className="mt-3 text-white/75">Fill in all seven readings and run the model. Nothing you enter leaves this page.</p>
        </div>
      )}
    </div>
  )
})

Result.propTypes = {
  result: resultType,
  sample: PropTypes.shape({ recordedCrop: PropTypes.string, modified: PropTypes.bool.isRequired }),
  hasBaseline: PropTypes.bool.isRequired,
  onSaveBaseline: PropTypes.func.isRequired,
}

export default Result
