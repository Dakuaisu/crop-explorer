import PropTypes from 'prop-types'
import small from './Images/hero-1200.webp'
import large from './Images/hero-2400.webp'

function Hero({ onSample, onMistake }) {
  return (
    <section className="relative isolate overflow-hidden bg-white">
      <div className="shell relative z-1 flex min-h-[min(60rem,calc(100dvh-3.25rem))] flex-col items-center pt-16 pb-72 text-center sm:pt-20 lg:pt-24">
        <h1 className="text-display font-semibold">Explore crop predictions</h1>
        <p className="mt-5 max-w-xl text-lead text-muted">
          Seven soil and climate readings in, one of 22 crops out. See what the model gets right, and where it slips.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <button type="button" onClick={onSample} className="btn btn-primary">Try a sample</button>
          <button type="button" onClick={onMistake} className="btn btn-quiet">Try a case the model got wrong</button>
        </div>
      </div>
      <img
        src={large}
        srcSet={`${small} 1200w, ${large} 2400w`}
        sizes="100vw"
        width="2400"
        height="1600"
        alt=""
        className="photo-fade absolute inset-x-0 bottom-0 h-[66%] w-full object-cover object-[50%_80%]"
      />
    </section>
  )
}

Hero.propTypes = { onSample: PropTypes.func.isRequired, onMistake: PropTypes.func.isRequired }

export default Hero
