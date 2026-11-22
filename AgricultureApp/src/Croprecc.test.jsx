// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import App from './App'

const rice = { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82', ph: '6.5', rainfall: '203' }

function fill(values) {
  for (const [name, value] of Object.entries(values)) {
    fireEvent.change(document.querySelector(`[name="${name}"]`), { target: { value } })
  }
}

function renderApp() {
  return render(<MemoryRouter><App /></MemoryRouter>)
}

afterEach(cleanup)

describe('crop form', () => {
  it('clears a previous result as soon as an input changes or a submission is invalid', () => {
    renderApp()
    fill(rice)
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.getByRole('status').textContent).toContain('rice')

    fill({ N: '999' })
    expect(screen.queryByRole('status')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByText('Must be between 0 and 140.')).toBeTruthy()
  })

  it('keeps a tracked error until the field is valid and updates its message', () => {
    renderApp()
    fill({ ...rice, N: '999' })
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    fill({ N: '998' })
    expect(screen.getByText('Must be between 0 and 140.')).toBeTruthy()
    fill({ N: '' })
    expect(screen.getByText('Required.')).toBeTruthy()
    fill({ N: '90' })
    expect(screen.queryByText('Required.')).toBeNull()
  })

  it('retains values and results when navigating to About and back', () => {
    renderApp()
    fill(rice)
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    fireEvent.click(screen.getByRole('link', { name: 'About' }))
    fireEvent.click(screen.getByRole('link', { name: 'Recommend', exact: true }))
    expect(screen.getByLabelText('Nitrogen (N)').value).toBe('90')
    expect(screen.getByRole('status').textContent).toContain('rice')
  })

  it('retains invalid values and their tracked errors across navigation', () => {
    renderApp()
    fill({ ...rice, N: '999' })
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    fireEvent.click(screen.getByRole('link', { name: 'About' }))
    fireEvent.click(screen.getByRole('link', { name: 'Recommend', exact: true }))
    expect(screen.getByLabelText('Nitrogen (N)').value).toBe('999')
    expect(screen.getByText('Must be between 0 and 140.')).toBeTruthy()
    fill({ N: '998' })
    expect(screen.getByText('Must be between 0 and 140.')).toBeTruthy()
  })

  it('connects every field to its guidance and preserves it alongside errors', () => {
    renderApp()
    for (const input of screen.getAllByRole('spinbutton')) {
      const hint = document.getElementById(input.getAttribute('aria-describedby'))
      expect(hint.textContent).toContain('Dataset range:')
      expect(input.required).toBe(true)
    }
    expect(document.getElementById('N-hint').textContent).toContain('units are not documented')
    expect(document.getElementById('rainfall-hint').textContent).toContain('duration is not documented')
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.getByLabelText('Nitrogen (N)').getAttribute('aria-describedby')).toBe('N-hint N-error')
  })

  it('describes the result as a dataset match, not field advice', () => {
    renderApp()
    fill(rice)
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.getByRole('status').textContent).toContain('Closest crop match in this dataset')
    expect(screen.getByRole('status').textContent).toContain('not field advice')
  })

  it('loads the editable rice example without submitting and clears old state', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.getAllByText('Required.')).toHaveLength(7)
    fireEvent.click(screen.getByRole('button', { name: 'Load rice example' }))
    for (const [name, value] of Object.entries(rice)) {
      expect(document.querySelector(`[name="${name}"]`).value).toBe(value)
    }
    expect(screen.queryByText('Required.')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
    fill({ N: '91' })
    expect(screen.getByLabelText('Nitrogen (N)').value).toBe('91')
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    expect(screen.getByRole('status').textContent).toContain('rice')
    fireEvent.click(screen.getByRole('button', { name: 'Load rice example' }))
    expect(screen.queryByRole('status')).toBeNull()
  })

  it('shows ranked matches and explains the winner against the runner-up', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Load rice example' }))
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    const ranking = screen.getByRole('list', { name: 'Ranked crop matches' })
    expect(ranking.querySelectorAll('li')).toHaveLength(22)
    expect(ranking.querySelector('li').textContent).toContain('rice')
    expect(screen.getByRole('heading', { name: /Why rice ranked ahead of/i })).toBeTruthy()
    expect(screen.getAllByText(/Your input:/)).toHaveLength(7)
    expect(screen.getAllByText(/fitted mean:/i)).toHaveLength(7)
    expect(screen.getByText(/not percentages or causal effects/i)).toBeTruthy()
  })
})
