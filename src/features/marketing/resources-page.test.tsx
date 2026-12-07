import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { ResourcesPage } from './resources-page'
import articleMedia from './article-media.json'
import articles from './resources.json'

describe('resource index', () => {
  it('shows seven editorial article cards without an extra footer signup panel', () => {
    render(<ResourcesPage />)
    const guides = document.querySelectorAll<HTMLAnchorElement>('.article-list-item')
    expect(guides).toHaveLength(7)
    expect(guides[0]).toHaveAttribute('href', '/organize-medical-records')
    expect(guides[0].querySelector('img')).toHaveAttribute('src', articleMedia['/organize-medical-records'][0].src)
    expect(guides[0]).toHaveClass('article-list-item--featured')
    expect(screen.getByRole('heading', { name: 'Helpful reads for a clearer health journey.' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Join waitlist' }).every((link) => link.getAttribute('href') === '/waitlist')).toBe(true)
    expect(screen.getByRole('navigation', { name: 'Primary navigation' })).toHaveTextContent('Articles')
    expect(document.querySelector('.public-footer__waitlist')).not.toBeInTheDocument()
    expect(screen.queryByText('How to Organize Medical Records for Aging Parents')).not.toBeInTheDocument()
  })
})

describe('article illustrations', () => {
  it('places two compressed images in relevant sections of every article', () => {
    for (const article of articles) {
      const visuals = (articleMedia as Record<string, { after: string; src: string; alt: string; caption: string }[]>)[article.path]
      expect(visuals, article.path).toHaveLength(2)
      expect(article.markdown.toLowerCase()).not.toContain('waitlist')
      expect(article.disclaimer.length).toBeGreaterThan(50)
      for (const visual of visuals) {
        expect(article.markdown).toContain(`## ${visual.after}`)
        expect(visual.alt.length).toBeGreaterThan(30)
        expect(visual.caption.length).toBeGreaterThan(30)
        const file = join(process.cwd(), 'public', visual.src.slice(1))
        const header = readFileSync(file).subarray(0, 12)
        expect(header.toString('ascii', 0, 4)).toBe('RIFF')
        expect(header.toString('ascii', 8, 12)).toBe('WEBP')
        expect(statSync(file).size).toBeLessThan(300_000)
      }
    }
  })
})
