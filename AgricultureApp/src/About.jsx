import small from './Images/about-1200.webp'
import large from './Images/about-2400.webp'

const REPO = 'https://github.com/Dakuaisu/Agriculturewebsite'
const linkClass = 'text-leaf-deep underline underline-offset-4'

function About() {
  return (
    <article className="bg-white pb-20 md:pb-28">
      <header className="relative isolate overflow-hidden">
        <div className="shell relative z-1 pt-16 pb-64 text-center sm:pt-20 md:pb-80">
          <h1 className="text-display font-semibold">About</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lead text-muted">
            AgriApp predicts one of 22 crops from seven numbers: soil nitrogen, phosphorus and potassium,
            temperature, humidity, soil pH and rainfall. It was a 2024 college group project.
          </p>
        </div>
        <img
          src={large}
          srcSet={`${small} 1200w, ${large} 2400w`}
          sizes="100vw"
          width="2400"
          height="1590"
          alt=""
          className="photo-fade absolute inset-x-0 bottom-0 h-1/2 w-full object-cover object-[50%_70%]"
        />
      </header>
      <div className="shell divide-y divide-line">
        <section className="grid gap-4 py-14 md:grid-cols-[1fr_2fr] md:py-20">
          <h2 className="text-title font-semibold">How it works</h2>
          <p className="max-w-2xl">
            Everything runs in your browser. There&apos;s no server, so nothing to wait for and your values never leave
            the page. The model is a Gaussian naive Bayes classifier trained with scikit-learn on the public{' '}
            <a className={linkClass} href="https://www.kaggle.com/datasets/atharvaingle/crop-recommendation-dataset">
              Crop Recommendation Dataset
            </a>{' '}
            by Atharva Ingle (2,200 rows, 100 per crop, Apache 2.0). It&apos;s exported to a small JSON file, and a
            test checks that the browser gives exactly the same answer as scikit-learn on every row of the dataset.
          </p>
        </section>
        <section className="grid gap-4 py-14 md:grid-cols-[1fr_2fr] md:py-20">
          <h2 className="text-title font-semibold">Limits</h2>
          <div className="max-w-2xl space-y-5">
            <p>
              The model scores about 99% on held-out data, but that says more about the dataset than the model:
              decision trees score about the same, and naive Bayes was picked for simplicity, not accuracy.
            </p>
            <p>
              The dataset was built by augmenting Indian rainfall, climate and fertiliser data, and the method
              isn&apos;t documented, so treat it as partly synthetic. Inputs are limited to the ranges seen in that
              data. The sample cases show recorded labels from the held-out split alongside the model&apos;s
              predictions.
            </p>
            <p className="font-semibold">This is a student project, not agronomic advice.</p>
            <p>
              Full numbers and the confusion matrix are in the{' '}
              <a className={linkClass} href={`${REPO}/blob/main/training/evaluation.md`}>evaluation report</a>.
            </p>
          </div>
        </section>
        <section className="grid gap-4 pt-14 md:grid-cols-[1fr_2fr] md:pt-20">
          <h2 className="text-title font-semibold">Authors</h2>
          <p>Adnan Rashid, Anushikha Singh and Utkarsh Dwivedi.</p>
        </section>
      </div>
    </article>
  )
}

export default About
