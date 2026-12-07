import { Fragment, useEffect, type ReactNode } from 'react'
import { useParams } from '@tanstack/react-router'

import articles from './resources.json'
import articleMedia from './article-media.json'
import { ContourField } from './components/contour-field'
import { PageMetadata } from './components/page-metadata'
import { PublicFooter } from './components/public-footer'
import { PublicHeader } from './components/public-header'

type Article = (typeof articles)[number]
type ArticleVisual = { after: string; src: string; alt: string; caption: string }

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
  const media = (articleMedia as Record<string, ArticleVisual[]>)[article.path] ?? []
  const figuresAfter = new Map<number, ArticleVisual[]>()
  for (const visual of media) {
    const heading = blocks.findIndex((block) => block === `## ${visual.after}`)
    if (heading < 0) continue
    const nextHeading = blocks.findIndex((block, index) => index > heading && block.startsWith('## '))
    const paragraph = blocks.findIndex((block, index) => index > heading && (nextHeading < 0 || index < nextHeading) && !block.startsWith('#') && !block.startsWith('- ') && !block.startsWith('|'))
    if (paragraph < 0) continue
    figuresAfter.set(paragraph, [...(figuresAfter.get(paragraph) ?? []), visual])
  }
  return blocks.map((block, index) => {
    const lines = block.split('\n')
    let content: ReactNode
    if (block.startsWith('## ')) content = <h2>{block.slice(3)}</h2>
    else if (block.startsWith('### ')) content = <h3>{block.slice(4)}</h3>
    else if (lines.every((line) => line.startsWith('- '))) {
      content = <ul>{lines.map((line) => <li key={line}>{inline(line.slice(2))}</li>)}</ul>
    } else if (lines[0].startsWith('|')) {
      const rows = lines.filter((line) => !/^\|[\s:|-]+\|$/.test(line))
      content = <div className="resource-table-wrap"><table><thead><tr>{rows[0].split('|').slice(1, -1).map((cell) => <th key={cell}>{cell.trim()}</th>)}</tr></thead><tbody>{rows.slice(1).map((row, rowIndex) => <tr key={rowIndex}>{row.split('|').slice(1, -1).map((cell, cellIndex) => <td key={cellIndex}>{inline(cell.trim())}</td>)}</tr>)}</tbody></table></div>
    } else content = <p>{inline(block.replace(/\n/g, ' '))}</p>
    return <Fragment key={index}>{content}{figuresAfter.get(index)?.map((visual) => <figure className="article-figure" key={visual.src}><img src={visual.src} alt={visual.alt} width="1536" height="1024" loading="lazy" decoding="async" /><figcaption>{visual.caption}</figcaption></figure>)}</Fragment>
  })
}

export function ResourcesPage() {
  return (
    <div className="resources-page">
      <PageMetadata title="Health Articles | Vein Health" description="Read practical Vein Health articles about organizing medical records, understanding lab reports, and preparing for care appointments." path="/articles/" />
      <ContourField />
      <PublicHeader />
      <main className="resources-main articles-index">
        <header className="articles-index__header">
          <p className="eyebrow">Vein Health articles</p>
          <h1>Helpful reads for a clearer health journey.</h1>
          <p>Practical, easy to follow articles on organizing your records and preparing for conversations with your care team.</p>
        </header>
        <div className="articles-list">
          {articles.map((article, index) => (
            <a className="article-list-item" href={article.path} key={article.path}>
              <span aria-hidden="true" className="article-list-item__number">{String(index + 1).padStart(2, '0')}</span>
              <span className="article-list-item__copy"><strong>{article.heading}</strong><span>{article.description}</span></span>
              <span aria-hidden="true" className="article-list-item__arrow">↗</span>
            </a>
          ))}
        </div>
      </main>
      <PublicFooter />
    </div>
  )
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
      { '@type': 'ListItem', position: 2, name: 'Articles', item: 'https://veinhealth.co/articles/' },
        { '@type': 'ListItem', position: 3, name: article.heading, item: `https://veinhealth.co${article.path}` },
      ] },
    ] })
    document.querySelector('script[data-resource-schema]')?.remove()
    document.head.append(script)
    return () => script.remove()
  }, [article])

  if (!article) return <div className="resources-page"><PublicHeader /><main className="resources-main"><h1>Article not found</h1><a href="/articles/">Browse articles</a></main><PublicFooter /></div>
  const related = (relatedPaths[article.path] ?? []).map((path) => articles.find((item) => item.path === path)).filter((item): item is Article => Boolean(item))
  return (
    <div className="resources-page">
      <PageMetadata title={article.title} description={article.description} path={article.path} />
      <ContourField />
      <PublicHeader />
      <main className="resources-main article-main">
        <nav aria-label="Breadcrumb" className="resource-breadcrumb">
          <a href="/">Home</a><span aria-hidden="true">/</span>
          <a href="/articles/">Articles</a><span aria-hidden="true">/</span>
          <span aria-current="page">{article.heading}</span>
        </nav>
        <article className="resource-article">
          <header className="resource-article__header">
            <p className="eyebrow">Vein Health articles</p>
            <h1>{article.heading}</h1>
            <p className="resource-article__lead">{article.description}</p>
            <div className="resource-article__byline"><span>Vein Health</span><span aria-hidden="true">·</span><span>General information</span></div>
            <a className="resource-article__early-link" href="/waitlist">Get launch updates →</a>
          </header>
          <div className="resource-article__body"><ArticleBody article={article} /></div>
          <aside className="resource-article__cta" aria-label="Join the waitlist">
            <div><p className="eyebrow">Coming soon</p><h2>Stay close to what’s next.</h2><p>Join the Vein Health waitlist for launch updates and early access news.</p></div>
            <a className="button button--primary" href="/waitlist">Join the waitlist</a>
          </aside>
        </article>
        <section className="resource-related" aria-labelledby="related-heading">
          <h2 id="related-heading">More articles to explore</h2>
          <div className="resource-related__list">{related.map((item) => <a href={item.path} key={item.path}><span>{item.heading}</span><span aria-hidden="true">↗</span></a>)}</div>
          <a className="resource-related__all" href="/articles/">View all articles →</a>
        </section>
      </main>
      <PublicFooter />
    </div>
  )
}
