import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { ResourcesPage } from './resources-page'
import articleMedia from './article-media.json'
import articles from './resources.json'

describe('resource index', () => {
  it('links the seven complete guides and the waitlist', () => {
    render(<ResourcesPage />)
    const guides = document.querySelectorAll<HTMLAnchorElement>('.article-list-item')
    expect(guides).toHaveLength(7)
    expect(guides[0]).toHaveAttribute('href', '/organize-medical-records')
    expect(screen.getByRole('heading', { name: 'Helpful reads for a clearer health journey.' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Join waitlist' }).every((link) => link.getAttribute('href') === '/waitlist')).toBe(true)
    expect(screen.queryByText('How to Organize Medical Records for Aging Parents')).not.toBeInTheDocument()
  })
})

describe('article illustrations', () => {
  it('places two small, populated examples in relevant sections of every article', () => {
    for (const article of articles) {
      const visuals = (articleMedia as Record<string, { after: string; src: string; alt: string; caption: string }[]>)[article.path]
      expect(visuals, article.path).toHaveLength(2)
      for (const visual of visuals) {
        expect(article.markdown).toContain(`## ${visual.after}`)
        expect(visual.alt.length).toBeGreaterThan(30)
        expect(visual.caption.length).toBeGreaterThan(30)
        const file = join(process.cwd(), 'public', visual.src.slice(1))
        const svg = readFileSync(file, 'utf8')
        expect(svg).toContain('ILLUSTRATIVE EXAMPLE')
        expect((svg.match(/<text /g) ?? []).length).toBeGreaterThan(6)
        expect(statSync(file).size).toBeLessThan(8_000)
      }
    }
  })
})
