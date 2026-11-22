// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import Croprecc from './Croprecc'

const rice = { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82', ph: '6.5', rainfall: '203' }

function fill(values) {
  for (const [name, value] of Object.entries(values)) {
    fireEvent.change(document.querySelector(`[name="${name}"]`), { target: { value } })
  }
}

afterEach(cleanup)

describe('crop form', () => {
  it('clears a previous result as soon as an input changes or a submission is invalid', () => {
    render(<Croprecc />)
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
    render(<Croprecc />)
    fill({ ...rice, N: '999' })
    fireEvent.click(screen.getByRole('button', { name: 'Recommend a crop' }))
    fill({ N: '998' })
    expect(screen.getByText('Must be between 0 and 140.')).toBeTruthy()
    fill({ N: '' })
    expect(screen.getByText('Required.')).toBeTruthy()
    fill({ N: '90' })
    expect(screen.queryByText('Required.')).toBeNull()
  })
})
