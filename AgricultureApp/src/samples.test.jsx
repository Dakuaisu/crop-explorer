// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'
import samples from '../../training/held_out_samples.json'

afterEach(cleanup)

function renderApp() {
  return render(<MemoryRouter><App /></MemoryRouter>)
}

function changeNitrogen(value) {
  fireEvent.change(screen.getByLabelText('Nitrogen (N)'), { target: { value } })
}

describe('held-out sample workflow', () => {
  it('runs the correct sample immediately and shows its recorded crop before the form', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample' }))

    const result = screen.getByRole('status')
    expect(result.textContent).toMatch(/model prediction:\s*rice/i)
    expect(result.textContent).toMatch(/recorded crop:\s*rice/i)
    expect(result.textContent).toMatch(/matches recorded crop/i)
    expect(result.compareDocumentPosition(document.querySelector('form')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.getAllByRole('spinbutton')).toHaveLength(7)
    for (const input of screen.getAllByRole('spinbutton')) expect(input.value).not.toBe('')
  })

  it('runs the held-out error immediately and distinguishes recorded rice from predicted jute', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a case the model got wrong' }))

    const result = screen.getByRole('status')
    expect(result.textContent).toMatch(/model prediction:\s*jute/i)
    expect(result.textContent).toMatch(/recorded crop:\s*rice/i)
    expect(result.textContent).toMatch(/does not match recorded crop/i)
    for (const [name, value] of Object.entries(samples.mistake.values)) {
      const input = document.querySelector(`[name="${name}"]`)
      expect(input.value).toBe(value)
      expect(input.validity.stepMismatch).toBe(false)
    }
  })

  it('marks an edited sample as modified and never restores the recorded label on resubmit', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a case the model got wrong' }))
    const original = screen.getByLabelText('Nitrogen (N)').value
    changeNitrogen(String(Number(original) + 1))

    expect(screen.getByText('Modified sample')).toBeTruthy()
    expect(screen.queryByText(/recorded crop:/i)).toBeNull()
    expect(screen.queryByText(/(?:does not )?match(?:es)? recorded crop/i)).toBeNull()
    expect(screen.queryByRole('heading', { name: /Model prediction/ })).toBeNull()

    changeNitrogen(original)
    fireEvent.click(screen.getByRole('button', { name: 'Run prediction' }))
    expect(screen.getByText('Modified sample')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toMatch(/model prediction:\s*jute/i)
    expect(screen.queryByText(/recorded crop:/i)).toBeNull()
    expect(screen.queryByText(/(?:does not )?match(?:es)? recorded crop/i)).toBeNull()
  })

  it('marks a duplicated sample as modified only once a reading changes', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample' }))
    fireEvent.click(screen.getByRole('button', { name: 'Save as baseline' }))
    fireEvent.click(screen.getByRole('button', { name: 'Edit duplicate' }))
    expect(screen.queryByText('Modified sample')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Run prediction' }))
    expect(screen.getByRole('status').textContent).toMatch(/recorded crop:\s*rice/i)

    changeNitrogen('91')
    fireEvent.click(screen.getByRole('button', { name: 'Run prediction' }))
    expect(screen.getByText('Modified sample')).toBeTruthy()
    expect(screen.queryByText(/recorded crop:/i)).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Replace baseline with current result' }))
    fireEvent.click(screen.getByRole('button', { name: 'Edit duplicate' }))
    expect(screen.getByText('Modified sample')).toBeTruthy()
  })

  it('uses all edited readings for a new prediction without claiming a recorded crop', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a case the model got wrong' }))
    const apple = { N: '24', P: '128', K: '196', temperature: '22.75', humidity: '90.69', ph: '5.52', rainfall: '110.43' }
    for (const [name, value] of Object.entries(apple)) {
      const input = document.querySelector(`[name="${name}"]`)
      fireEvent.change(input, { target: { value } })
      expect(input.value).toBe(value)
    }

    fireEvent.click(screen.getByRole('button', { name: 'Run prediction' }))
    expect(screen.getByText('Modified sample')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toMatch(/model prediction:\s*apple/i)
    expect(screen.queryByText(/recorded crop:/i)).toBeNull()
    expect(screen.queryByText(/(?:does not )?match(?:es)? recorded crop/i)).toBeNull()
  })

  it('retains a labeled sample across navigation and restores labels only when a sample is selected again', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Try a sample' }))
    fireEvent.click(screen.getByRole('link', { name: 'About' }))
    fireEvent.click(screen.getByRole('link', { name: 'Predict' }))
    expect(screen.getByRole('status').textContent).toMatch(/recorded crop:\s*rice/i)

    changeNitrogen('91')
    expect(screen.queryByText(/recorded crop:/i)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Try a case the model got wrong' }))
    expect(screen.queryByText('Modified sample')).toBeNull()
    expect(screen.getByRole('status').textContent).toMatch(/model prediction:\s*jute/i)
    expect(screen.getByRole('status').textContent).toMatch(/recorded crop:\s*rice/i)
  })
})
