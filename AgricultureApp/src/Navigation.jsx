import { Link, NavLink } from 'react-router-dom'
import leaf from './Images/leaf.svg'

const linkClass = ({ isActive }) =>
  `flex min-h-11 items-center px-3 text-sm transition-colors hover:text-ink ${isActive ? 'font-semibold text-ink' : 'text-muted'}`

function Navigation() {
  return (
    <header className="sticky top-0 z-10 border-b border-black/10 bg-[#fafafc]/80 backdrop-blur-xl backdrop-saturate-[1.8]">
      <nav aria-label="Main" className="shell flex h-13 items-center justify-between">
        <Link to="/" className="flex min-h-11 items-center gap-2 text-lead font-semibold">
          <img src={leaf} className="size-5" alt="" />
          AgriApp
        </Link>
        <div className="-mr-3 flex">
          <NavLink to="/" end className={linkClass}>Predict</NavLink>
          <NavLink to="/about" className={linkClass}>About</NavLink>
        </div>
      </nav>
    </header>
  )
}

export default Navigation
