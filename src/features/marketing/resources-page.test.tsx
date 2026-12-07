import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { ResourcesPage } from './resources-page'

describe('resource index', () => {
  it('links the seven complete guides and the waitlist', () => {
    render(<ResourcesPage />)
    const guides = screen.getAllByRole('link', { name: /Read guide/ })
    expect(guides).toHaveLength(7)
    expect(guides[0]).toHaveAttribute('href', '/organize-medical-records')
    expect(screen.getAllByRole('link', { name: 'Join waitlist' }).every((link) => link.getAttribute('href') === '/waitlist')).toBe(true)
    expect(screen.queryByText('How to Organize Medical Records for Aging Parents')).not.toBeInTheDocument()
  })
})
