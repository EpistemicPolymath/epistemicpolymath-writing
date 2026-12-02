import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import matter from 'gray-matter'
import siteMetadata from '../data/siteMetadata.js'

const root = process.cwd()
const writingsDirectory = path.join(root, 'data/writings')
const authorsDirectory = path.join(root, 'data/authors')
const stateFilePath = path.join(root, 'scripts/sent-writings.json')
const apiKey = process.env.BUTTONDOWN_API_KEY
const isSeedMode = process.argv.includes('--seed')

// Load or Save state (Ledger JSON file)
function loadState() {
  if (!fs.existsSync(stateFilePath)) {
    return { posts: {} }
  }
  return JSON.parse(fs.readFileSync(stateFilePath, 'utf8'))
}

function saveState(state) {
  fs.writeFileSync(stateFilePath, JSON.stringify(state, null, 2) + '\n', 'utf8')
}

// Resolve author slugs (e.g., ['default', 'katiequill']) to display names
function getAuthorMap() {
  const map = {}
  if (!fs.existsSync(authorsDirectory)) return map

  for (const file of fs.readdirSync(authorsDirectory)) {
    if (file.startsWith('.') || (!file.endsWith('.mdx') && !file.endsWith('.md'))) continue
    const slug = file.replace(/\.mdx?$/, '')
    const raw = fs.readFileSync(path.join(authorsDirectory, file), 'utf8')
    const { data } = matter(raw)
    if (data.name) map[slug] = data.name
  }
  return map
}

// Read all writings from data/writings
function getWritings() {
  return fs
    .readdirSync(writingsDirectory)
    .filter((file) => !file.startsWith('.') && (file.endsWith('.mdx') || file.endsWith('.md')))
    .map((file) => {
      const raw = fs.readFileSync(path.join(writingsDirectory, file), 'utf8')
      const { data } = matter(raw)
      const slug = file.replace(/\.mdx?$/, '')

      return { slug, file, frontmatter: data }
    })
}

// Send email vis Buttondown API
async function sendToButtondown({ subject, body, canonicalUrl, metadata }) {
  const response = await fetch('https://api.buttondown.com/v1/emails', {
    method: 'POST',
    headers: {
      Authorization: `Token ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      subject,
      body,
      canonical_url: canonicalUrl,
      metadata,
      status: 'about_to_send', // Change to 'draft' for your first test, then change to 'about_to_send' to send the email
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Buttondown API error ${response.status}: ${errorText}`)
  }

  return response.json()
}

// Build clean Markdown email body with metadata & link
function formatEmailBody({ title, summary, authorsText, tags, url, isResend }) {
  const lines = []

  // Check if this is a resend of an existing post and add a note to the email body
  if (isResend) {
    lines.push('> **Update:** This is an updated version of an existing writing.\n')
  }

  // We will always want to have a title and authors in the email body, so we can add them directly
  lines.push(`# ${title}\n`)
  lines.push(`**Written By:** ${authorsText}\n`)

  // Check if there are tags and add them to the email body
  if (Array.isArray(tags) && tags.length > 0) {
    lines.push(`**Tags:** ${tags.join(', ')}`)
  }

  if (summary) {
    lines.push(`\n${summary}`)
  }

  // Push url to the end of the email body, so readers can click through to read the full writing on the website
  lines.push(`\n[Read the full writing on ${siteMetadata.title} →](${url})`)

  // Join the lines with newlines and return the final email body
  return lines.join('\n')
}

// Reset the `resend` flag in the frontmatter of a writing file after it has been sent
function resetResendFlag(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8')
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!match) return

  const updatedFrontmatter = match[1].replace(/^(\s*resend\s*:\s*)true\s*$/m, '$1false')
  if (updatedFrontmatter === match[1]) return

  const updatedRaw = raw.replace(match[0], `---\n${updatedFrontmatter}\n---`)
  fs.writeFileSync(filePath, updatedRaw, 'utf8')
}

async function run() {
  if (!isSeedMode && !apiKey) {
    throw new Error('BUTTONDOWN_API_KEY is not set in the environment variables.')
  }

  // Gather everything we need to send the email, including the state of sent writings, author map, and all writings
  const state = loadState()
  const authorMap = getAuthorMap()
  const writings = getWritings()

  // Build quick lookup by slug -> { id, record }
  const entryBySlug = new Map()
  for (const [id, record] of Object.entries(state.posts)) {
    entryBySlug.set(record.slug, { id, record })
  }

  if (isSeedMode) {
    let seededCount = 0
    const now = new Date().toISOString()

    for (const post of writings) {
      const { draft } = post.frontmatter
      // Skip drafts completely
      if (draft === true) continue

      // Skip if the post is already in the state
      if (entryBySlug.has(post.slug)) continue

      const id = crypto.randomUUID()
      state.posts[id] = {
        slug: post.slug,
        sent: true,
        seeded: true,
        firstSentAt: now,
        lastSentAt: now,
      }
      seededCount++
    }
    saveState(state)
    console.log(`Seeding sent-writings.json with all writings... (${seededCount})`)
    return
  }

  let sentCount = 0

  for (const post of writings) {
    const { title, draft, resend, summary, tags, authors } = post.frontmatter

    // Skip drafts completely
    if (draft === true) continue

    const existing = entryBySlug.get(post.slug)
    const isNew = !existing
    const isResend = Boolean(existing && resend === true)

    // If it is not new and not a resend, we skip sending it again
    if (!isNew && !isResend) continue

    const authorSlugs = Array.isArray(authors) && authors.length > 0 ? authors : ['default']
    const authorsText = authorSlugs.map((slug) => authorMap[slug] || slug).join(', ')
    const url = `${siteMetadata.siteUrl}/writings/${post.slug}`
    const id = existing ? existing.id : crypto.randomUUID()
    const now = new Date().toISOString()

    const subject = isResend ? `[Update] ${title}` : title
    const body = formatEmailBody({ title, summary, authorsText, tags, url, isResend })

    console.log(`${isResend ? 'Resending' : 'Sending'}: ${subject} (${url})`)

    await sendToButtondown({
      subject,
      body,
      canonicalUrl: url,
      metadata: { writing_id: id, slug: post.slug, is_resend: String(isResend) },
    })

    state.posts[id] = {
      slug: post.slug,
      sent: true,
      firstSentAt: existing ? existing.record.firstSentAt : now,
      lastSentAt: now,
    }

    if (isResend) {
      resetResendFlag(path.join(writingsDirectory, post.file))
    }

    // Save after every successful send to avoid duplicates
    saveState(state)
    sentCount++
  }

  console.log(
    sentCount === 0 ? 'No new or opted-in writings to send.' : `Done. Sent ${sentCount} email(s).`
  )
}

run().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
