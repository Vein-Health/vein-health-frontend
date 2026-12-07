import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const articles = JSON.parse(readFileSync(new URL('../src/features/marketing/resources.json', import.meta.url), 'utf8'))
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const template = readFileSync(join(dist, 'index.html'), 'utf8')
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const inline = (text) => escape(text).replace(/\[([^\]]+)\]\(\/waitlist\)/g, '<a href="/waitlist">$1</a>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>').replace(/`([^`]+)`/g, '<code>$1</code>')
const body = (markdown) => markdown.replace(/([:.])\n(- )/g, '$1\n\n$2').split(/\n\s*\n/).slice(1).map((block) => {
  if (block.startsWith('## ')) return `<h2>${escape(block.slice(3))}</h2>`
  if (block.startsWith('### ')) return `<h3>${escape(block.slice(4))}</h3>`
  const lines = block.split('\n')
  if (lines.every((line) => line.startsWith('- '))) return `<ul>${lines.map((line) => `<li>${inline(line.slice(2))}</li>`).join('')}</ul>`
  if (block.startsWith('|')) return `<div class="resource-table-wrap"><table>${lines.filter((line) => !/^\|[\s:|-]+\|$/.test(line)).map((line, index) => `<tr>${line.split('|').slice(1, -1).map((cell) => `<${index ? 'td' : 'th'}>${inline(cell.trim())}</${index ? 'td' : 'th'}>`).join('')}</tr>`).join('')}</table></div>`
  return `<p>${inline(block.replaceAll('\n', ' '))}</p>`
}).join('')

const render = ({ path, title, description, heading, markdown }) => {
  const url = `https://veinhealth.co${path}`
  const schema = JSON.stringify({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: heading, description, mainEntityOfPage: url, publisher: { '@type': 'Organization', name: 'Vein Health' } },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://veinhealth.co/' },
      { '@type': 'ListItem', position: 2, name: 'Resources', item: 'https://veinhealth.co/resources/' },
      { '@type': 'ListItem', position: 3, name: heading, item: url },
    ] },
  ] }).replaceAll('<', '\\u003c')
  const html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, `<meta name="description" content="${escape(description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*"\s*\/>/, `<link rel="canonical" href="${url}" />`)
    .replace('</head>', `<script type="application/ld+json" data-resource-schema="true">${schema}</script></head>`)
    .replace('<div id="root"></div>', `<div id="root"><main class="resources-main"><nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/resources/">Resources</a> / ${escape(heading)}</nav><article class="resource-article"><header><h1>${escape(heading)}</h1><p>${escape(description)}</p><a href="/waitlist">Join the waitlist</a></header><div class="resource-article__body">${body(markdown)}</div><a href="/waitlist">Join the waitlist</a></article></main></div>`)
  const outputDir = join(dist, path.slice(1))
  mkdirSync(outputDir, { recursive: true })
  writeFileSync(join(outputDir, 'index.html'), html)
}

for (const article of articles) render(article)
const resourceDir = join(dist, 'resources')
mkdirSync(resourceDir, { recursive: true })
const cards = articles.map((article) => `<li><a href="${article.path}">${escape(article.heading)}</a></li>`).join('')
writeFileSync(join(resourceDir, 'index.html'), template.replace(/<title>[^<]*<\/title>/, '<title>Health Resources | Vein Health</title>').replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/>/, '<meta name="description" content="Browse practical Vein Health guides to organizing medical records, reading lab reports, and preparing for care appointments." />').replace(/<link rel="canonical" href="[^"]*"\s*\/>/, '<link rel="canonical" href="https://veinhealth.co/resources/" />').replace('<div id="root"></div>', `<div id="root"><main class="resources-main"><h1>Health information, made clearer.</h1><ul>${cards}</ul></main></div>`))
console.log(`Prerendered ${articles.length} articles and resources index.`)
