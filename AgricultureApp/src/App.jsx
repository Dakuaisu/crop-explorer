import { useEffect } from 'react'
import { Route, Routes, useMatch } from 'react-router-dom'
import Navigation from './Navigation'
import Footer from './Footer'
import Croprecc from './Croprecc'
import About from './About'

function App() {
  const isAbout = Boolean(useMatch('/about'))

  useEffect(() => {
    document.documentElement.scrollTo?.({ top: 0, behavior: 'instant' })
  }, [isAbout])

  return (
    <div className="flex min-h-dvh flex-col">
      <Navigation />
      <main className="flex-1">
        <Routes>
          <Route path="/about" element={<About />} />
          <Route path="*" element={null} />
        </Routes>
        <div hidden={isAbout}><Croprecc /></div>
      </main>
      <Footer />
    </div>
  )
}

export default App
