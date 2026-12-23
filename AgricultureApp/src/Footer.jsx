const linkClass = 'underline decoration-line underline-offset-2 hover:text-ink'

function Footer() {
  return (
    <footer className="border-t border-line bg-canvas py-8 text-caption text-muted">
      <div className="shell space-y-3">
        <p>
          AgriApp is a student project trained on a partly synthetic public dataset. It has not been validated on
          real fields.
        </p>
        <div className="flex flex-col gap-2 border-t border-line pt-3 sm:flex-row sm:justify-between">
          <p>
            Built in 2024 by Adnan Rashid, Anushikha Singh and Utkarsh Dwivedi.{' '}
            <a href="https://github.com/Dakuaisu/Agriculturewebsite" className={linkClass}>Source</a>
          </p>
          <p>
            Photos (CC0):{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Amidst_the_Tea_Gardens_(Unsplash).jpg" className={linkClass}>Vivek Kumar</a>,{' '}
            <a href="https://commons.wikimedia.org/wiki/File:Foggy_Foliage_(Unsplash).jpg" className={linkClass}>Will Langenberg</a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
