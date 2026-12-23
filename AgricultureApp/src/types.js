import PropTypes from 'prop-types'

export const rankingType = PropTypes.arrayOf(PropTypes.shape({
  crop: PropTypes.string.isRequired,
  score: PropTypes.number.isRequired,
}))

export const resultType = PropTypes.shape({
  values: PropTypes.objectOf(PropTypes.number).isRequired,
  ranking: rankingType.isRequired,
  explanation: PropTypes.shape({
    priorDifference: PropTypes.number.isRequired,
    differences: PropTypes.arrayOf(PropTypes.object).isRequired,
  }),
})
