import { useEffect, type ReactNode } from 'react'
import { useParams } from '@tanstack/react-router'

import articles from './resources.json'
import { ContourField } from './components/contour-field'
import { PageMetadata } from './components/page-metadata'
import { PublicFooter } from './components/public-footer'
import { PublicHeader } from './components/public-header'

type Article = (typeof articles)[number]

const relatedPaths: Record<string, string[]> = {
  '/organize-medical-records': ['/scan-medical-documents', '/medical-records-for-doctor-appointment', '/how-to-get-medical-records'],
  '/scan-medical-documents': ['/organize-medical-records', '/medical-records-for-doctor-appointment'],
  '/medical-records-for-doctor-appointment': ['/organize-medical-records', '/how-to-keep-a-medication-list'],
  '/how-to-read-blood-test-results': ['/track-blood-test-results', '/how-to-keep-a-medication-list', '/organize-medical-records'],
  '/track-blood-test-results': ['/how-to-read-blood-test-results', '/organize-medical-records'],
  '/how-to-keep-a-medication-list': ['/how-to-read-blood-test-results', '/medical-records-for-doctor-appointment', '/organize-medical-records'],
  '/how-to-get-medical-records': ['/organize-medical-records', '/medical-records-for-doctor-appointment'],
}

function inline(value: string): ReactNode[] {
  const chunks = value.split(/(\[[^\]]+\]\([^)]*\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g)
  return chunks.map((chunk, index) => {
    const link = /^\[([^\]]+)\]\(([^)]*)\)$/.exec(chunk)
    if (link) return <a href={link[2]} key={index}>{link[1]}</a>
    if (chunk.startsWith('**') && chunk.endsWith('**')) return <strong key={index}>{chunk.slice(2, -2)}</strong>
    if (chunk.startsWith('*') && chunk.endsWith('*')) return <em key={index}>{chunk.slice(1, -1)}</em>
    if (chunk.startsWith('`') && chunk.endsWith('`')) return <code key={index}>{chunk.slice(1, -1)}</code>
    return chunk
  })
}

function ArticleBody({ article }: { article: Article }) {
  const blocks = article.markdown.replace(/([:.])\n(- )/g, '$1\n\n$2').split(/\n\s*\n/).slice(1)
  return blocks.map((block, index) => {
    const lines = block.split('\n')
    if (block.startsWith('## ')) return <h2 key={index}>{block.slice(3)}</h2>
    if (block.startsWith('### ')) return <h3 key={index}>{block.slice(4)}</h3>
    if (lines.every((line) => line.startsWith('- '))) {
      return <ul key={index}>{lines.map((line) => <li key={line}>{inline(line.slice(2))}</li>)}</ul>
    }
    if (lines[0].startsWith('|')) {
      const rows = lines.filter((line) => !/^\|[\s:|-]+\|$/.test(line))
      return <div className="resource-table-wrap" key={index}><table><thead><tr>{rows[0].split('|').slice(1, -1).map((cell) => <th key={cell}>{cell.trim()}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, rowIndex) => <tr key={rowIndex}>{row.split('|').slice(1, -1).map((cell, cellIndex) => <td key={cellIndex}>{inline(cell.trim())}</td>)}</tr>)}</tbody></table></div>
    }
    return <p key={index}>{inline(block.replace(/\n/g, ' '))}</p>
  })
}

export function ResourcesPage() {
  return <div className="resources-page"><PageMetadata title="Health Resources | Vein Health" description="Browse practical Vein Health guides to organizing medical records, reading lab reports, and preparing for care appointments." path="/resources/" /><ContourField /><PublicHeader /><main className="resources-main"><p className="eyebrow">Resources</p><h1>Health information, made clearer.</h1><p>Practical guides for keeping track of your health documents and preparing for conversations with your care team.</p><div className="resources-grid">{articles.map((article) => <a className="resource-card" href={article.path} key={article.path}><h2>{article.heading}</h2><p>{article.description}</p><span>Read guide →</span></a>)}</div></main><PublicFooter /></div>
}

export function ResourceArticlePage() {
  const { slug } = useParams({ strict: false }) as { slug: string }
  const article = articles.find((item) => item.path === `/${slug}`)
  useEffect(() => {
    if (!article) return
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.resourceSchema = 'true'
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', headline: article.heading, description: article.description, mainEntityOfPage: `https://veinhealth.co${article.path}`, publisher: { '@type': 'Organization', name: 'Vein Health' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://veinhealth.co/' },
        { '@type': 'ListItem', position: 2, name: 'Resources', item: 'https://veinhealth.co/resources/' },
        { '@type': 'ListItem', position: 3, name: article.heading, item: `https://veinhealth.co${article.path}` },
      ] },
    ] })
    document.querySelector('script[data-resource-schema]')?.remove()
    document.head.append(script)
    return () => script.remove()
  }, [article])

  if (!article) return <div className="resources-page"><PublicHeader /><main className="resources-main"><h1>Guide not found</h1><a href="/resources/">Browse resources</a></main><PublicFooter /></div>
  const related = (relatedPaths[article.path] ?? []).map((path) => articles.find((item) => item.path === path)).filter((item): item is Article => Boolean(item))
  return <div className="resources-page"><PageMetadata title={article.title} description={article.description} path={article.path} /><ContourField /><PublicHeader /><main className="resources-main"><nav aria-label="Breadcrumb" className="resource-breadcrumb"><a href="/">Home</a><span aria-hidden="true">/</span><a href="/resources/">Resources</a><span aria-hidden="true">/</span><span aria-current="page">{article.heading}</span></nav><article className="resource-article"><header><p className="eyebrow">Vein Health resources</p><h1>{article.heading}</h1><p>{article.description}</p><a className="button button--primary" href="/waitlist">Join the waitlist</a></header><div className="resource-article__body"><ArticleBody article={article} /></div><div className="resource-article__cta"><h2>Stay informed as Vein Health develops</h2><p>Get launch updates and early access information.</p><a className="button button--primary" href="/waitlist">Join the waitlist</a></div></article><section className="resource-related" aria-labelledby="related-heading"><h2 id="related-heading">More guides</h2><div className="resources-grid">{related.map((item) => <a className="resource-card" href={item.path} key={item.path}><h3>{item.heading}</h3><span>Read guide →</span></a>)}</div></section></main><PublicFooter /></div>
}
