import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const articles = JSON.parse(readFileSync(new URL('../src/features/marketing/resources.json', import.meta.url), 'utf8'))
const articleMedia = JSON.parse(readFileSync(new URL('../src/features/marketing/article-media.json', import.meta.url), 'utf8'))
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const inline = (text) => escape(text).replace(/\[([^\]]+)\]\(\/waitlist\)/g, '<a href="/waitlist">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>')
const body = (markdown, path) => {
  const blocks = markdown.replace(/([:.])\n(- )/g, '$1\n\n$2').split(/\n\s*\n/).slice(1)
  const figuresAfter = new Map()
  for (const visual of articleMedia[path] ?? []) {
    const heading = blocks.findIndex((block) => block === `## ${visual.after}`)
    if (heading < 0) throw new Error(`Missing illustration section: ${path} ${visual.after}`)
    const nextHeading = blocks.findIndex((block, index) => index > heading && block.startsWith('## '))
    const paragraph = blocks.findIndex((block, index) => index > heading && (nextHeading < 0 || index < nextHeading) && !block.startsWith('#') && !block.startsWith('- ') && !block.startsWith('|'))
    if (paragraph < 0) throw new Error(`Missing illustration paragraph: ${path} ${visual.after}`)
    figuresAfter.set(paragraph, [...(figuresAfter.get(paragraph) ?? []), visual])
  }
  return blocks.map((block, index) => {
  let content
  if (block.startsWith('## ')) content = `<h2>${escape(block.slice(3))}</h2>`
  else if (block.startsWith('### ')) content = `<h3>${escape(block.slice(4))}</h3>`
  else {
  const lines = block.split('\n')
  if (lines.every((line) => line.startsWith('- '))) content = `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`
  else if (block.startsWith('|')) content = `<div class="resource-table-wrap"><table>${lines.filter((line) => !/^\|[\s:|-]+\|$/.test(line)).map((line, index) => `<tr>${line.split('|').slice(1, -1).map((cell) => `<${index ? 'td' : 'th'}>${inline(cell.trim())}</${index ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table></div>`
  else content = `<p>${inline(block.replaceAll('\n', ' '))}</p>`
  }
  const figures = (figuresAfter.get(index) ?? []).map((visual) => `<figure class="article-figure"><img src="${escape(visual.src)}" alt="${escape(visual.alt)}" width="1536" height="1024" loading="lazy" decoding="async"><figcaption>${escape(visual.caption)}</figcaption></figure>`).join('')
  return content + figures
}).join('')
}

const render = ({ path, title, description, heading, markdown }) => {
  const url = `https://veinhealth.co${path}`
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: heading, description, mainEntityOfPage: url, publisher: { '@type': 'Organization', name: 'Vein Health' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://veinhealth.co/' },
      { '@type': 'ListItem', position: 2, name: 'Articles', item: 'https://veinhealth.co/articles/' },
      { '@type': 'ListItem', position: 3, name: heading, item: url },
    ] },
  ] }).replaceAll('<', '\\u003c')
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`)
    .replace('</head>', `<script type="application/ld+json" data-resource-schema="true">${schema}</script></head>`)
    .replace('<div id="root"></div>', `<div id="root"><main class="resources-main article-main"><nav class="resource-breadcrumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/articles/">Articles</a> / ${escape(heading)}</nav><article class="resource-article"><header class="resource-article__header"><p class="eyebrow">Vein Health articles</p><h1>${escape(heading)}</h1><p class="resource-article__lead">${escape(description)}</p><a class="resource-article__early-link" href="/waitlist">Get launch updates →</a></header><div class="resource-article__body">${body(markdown, path)}</div><a href="/waitlist">Join the waitlist</a></article></main></div>`)
  const outputDir = join(dist, path.slice(1))
  mkdirSync(outputDir, { recursive: true })
  writeFileSync(join(outputDir, 'index.html'), html)
}

for (const article of articles) render(article)
const articleDir = join(dist, 'articles')
mkdirSync(articleDir, { recursive: true })
const cards = articles.map((article, index) => `<a class="article-list-item" href="${article.path}"><span class="article-list-item__number">${String(index + 1).padStart(2, '0')}</span><span class="article-list-item__copy"><strong>${escape(article.heading)}</strong><span>${escape(article.description)}</span></span><span class="article-list-item__arrow">↗</span></a>`).join('')
writeFileSync(join(articleDir, 'index.html'), template.replace(/<title>[^<]*<\/title>/, '<title>Health Articles | Vein Health</title>').replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, '<meta name="description" content="Read practical Vein Health articles about organizing medical records, understanding lab reports, and preparing for care appointments." />').replace(/<link rel="canonical" href="[^"]*"\s*\/>/, '<link rel="canonical" href="https://veinhealth.co/articles/" />').replace('<div id="root"></div>', `<div id="root"><main class="resources-main articles-index"><header class="articles-index__header"><p class="eyebrow">Vein Health articles</p><h1>Helpful reads for a clearer health journey.</h1><p>Practical, easy to follow articles on organizing your records and preparing for conversations with your care team.</p></header><div class="articles-list">${cards}</div></main></div>`))
const legacyDir = join(dist, 'resources')
mkdirSync(legacyDir, { recursive: true })
writeFileSync(join(legacyDir, 'index.html'), '<!doctype html><html lang="en"><head><meta charset="UTF-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/articles/"><link rel="canonical" href="https://veinhealth.co/articles/"><title>Articles | Vein Health</title></head><body><a href="/articles/">Continue to articles</a></body></html>')
console.log(`Prerendered ${articles.length} articles and articles index.`)
