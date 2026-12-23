import { Link } from 'react-router-dom'

const FACTS = [
  ['2,200', 'dataset rows where the browser gives the same answer as scikit-learn. That is every row.'],
  ['438 of 440', 'held-out rows predicted correctly. Both misses were rice, predicted as jute.'],
  ['0', 'network requests to make a prediction. Your readings stay on this page.'],
]

function Proof() {
  return (
    <section className="bg-white py-20 md:py-28">
      <div className="shell">
        <h2 className="max-w-3xl text-section font-semibold">Trained in Python. Checked in your browser.</h2>
        <dl className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
          {FACTS.map(([figure, text]) => (
            <div key={figure} className="flex flex-col border-t border-line pt-6">
              <dt className="order-2 mt-2 text-muted">{text}</dt>
              <dd className="text-section font-semibold text-leaf">{figure}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-12 max-w-2xl text-muted">
          High scores here say more about a tidy dataset than about real farms.{' '}
          <Link to="/about" className="text-leaf-deep underline underline-offset-4">Read about the limits</Link>
        </p>
      </div>
    </section>
  )
}

export default Proof
