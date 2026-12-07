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

function ArticleFigure({ visual, featured = false }: { visual: ArticleVisual; featured?: boolean }) {
  return <figure className={`article-figure${featured ? ' article-figure--featured' : ''}`}>
    <img src={visual.src} alt={visual.alt} width="1536" height="1024" loading={featured ? 'eager' : 'lazy'} decoding="async" />
    <figcaption>{visual.caption}</figcaption>
  </figure>
}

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
  const media = ((articleMedia as Record<string, ArticleVisual[]>)[article.path] ?? []).slice(1)
  const figuresAfter = new Map<number, ArticleVisual[]>()
  for (const visual of media) {
    const heading = blocks.findIndex((block) => block === `## ${visual.after}`)
    if (heading < 0) continue
    const nextHeading = blocks.findIndex((block, index) => index > heading && block.startsWith('## '))
    const end = (nextHeading < 0 ? blocks.length : nextHeading) - 1
    if (end <= heading) continue
    figuresAfter.set(end, [...(figuresAfter.get(end) ?? []), visual])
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
    return <Fragment key={index}>{content}{figuresAfter.get(index)?.map((visual) => <ArticleFigure key={visual.src} visual={visual} />)}</Fragment>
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
            <a className={`article-list-item${index === 0 ? ' article-list-item--featured' : ''}`} href={article.path} key={article.path}>
              <img alt="" src={(articleMedia as Record<string, ArticleVisual[]>)[article.path][0].src} width="1536" height="1024" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" />
              <span className="article-list-item__copy"><span className="article-list-item__label">Article {String(index + 1).padStart(2, '0')}</span><strong>{article.heading}</strong><span>{article.description}</span><span className="article-list-item__read">Read article <span aria-hidden="true">↗</span></span></span>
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
  const leadVisual = (articleMedia as Record<string, ArticleVisual[]>)[article.path][0]
  const readingMinutes = Math.max(3, Math.ceil(article.markdown.split(/\s+/).length / 220))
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
            <div className="resource-article__byline"><span>Vein Health</span><span aria-hidden="true">·</span><span>{readingMinutes} min read</span></div>
          </header>
          <ArticleFigure featured visual={leadVisual} />
          <div className="resource-article__body"><ArticleBody article={article} /></div>
          <aside className="resource-article__disclaimer" aria-label="Article information note">{article.disclaimer}</aside>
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
