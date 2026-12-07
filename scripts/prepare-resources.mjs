import { readFileSync, writeFileSync } from 'node:fs'

const input = process.argv[2]
if (!input) throw new Error('Supply the editorial Markdown source path.')

const source = readFileSync(input, 'utf8').replace(/\r\n/g, '\n')
const paths = [
  '/organize-medical-records',
  '/scan-medical-documents',
  '/medical-records-for-doctor-appointment',
  '/how-to-read-blood-test-results',
  '/track-blood-test-results',
  '/how-to-keep-a-medication-list',
  '/how-to-get-medical-records',
]

const articles = paths.map((path) => {
  const escaped = path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const marker = new RegExp(`(?:\\*\\*URL:\\*\\* \\x60${escaped}\\x60|\\*URL(?: slug)?:\\* ${escaped})`)
  const match = marker.exec(source)
  if (!match) throw new Error(`Missing article: ${path}`)
  const remaining = source.slice(match.index)
  const title = /(?:\*\*SEO title:\*\*|\*SEO title:\*) ([^\n]+)/.exec(remaining)?.[1]
  const description = /(?:\*\*Meta description:\*\*|\*Meta description:\*) ([^\n]+)/.exec(remaining)?.[1]
  const articleStart = /(?:^|\n)(?:###|##) Article\n\n/m.exec(remaining)
  if (!title || !description || !articleStart) throw new Error(`Incomplete metadata: ${path}`)
  const bodyStart = articleStart.index + articleStart[0].length
  const rest = remaining.slice(bodyStart)
  const end = /\n---\n/.exec(rest)
  if (!end) throw new Error(`Incomplete article: ${path}`)
  const markdown = rest.slice(0, end.index).trim()
    .replace(/\*\*\[Join the Vein Health Waitlist\]\*\*/g, '[Join the Vein Health Waitlist](/waitlist)')
    .replace(/\[JOIN THE WAITLIST — INSERT VERIFIED (?:WAITLIST )?LINK\]/g, '[Join the waitlist](/waitlist)')
  if (!markdown.startsWith('# ')) throw new Error(`Missing H1: ${path}`)
  return { path, title, description, heading: markdown.split('\n')[0].slice(2), markdown }
})

writeFileSync(new URL('../src/features/marketing/resources.json', import.meta.url), `${JSON.stringify(articles, null, 2)}\n`)
console.log(`Prepared ${articles.length} complete resources.`)
