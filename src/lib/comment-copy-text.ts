/**
 * What a comment's Copy button puts on the clipboard (7.21.4).
 *
 * Dragos asked for a Copy next to Edit that keeps the note's shape: a list
 * typed as
 *
 *   1. text
 *   2. text
 *   3. text
 *
 * must arrive in Slack, Notes or an e-mail as those three numbered lines.
 * Selecting the text by hand cannot promise that. Lists are DISPLAYED as real
 * `<ol>`/`<ul>` (plainTextListsToHtml, comment-lists.ts), and the numbers of
 * an `<ol>` are CSS markers, not text — most browsers leave them out of what
 * a selection copies, so "1. text" came out as "text".
 *
 * So the button copies from the stored content, not from the screen:
 *
 *  - text/plain: the note as typed. A note stored as plain text (every note
 *    written in the composer) passes through unchanged apart from entity
 *    decoding; one that carries list HTML (pasted from elsewhere, imported)
 *    has its items written back out as "1. " / "- " lines, `<br>` and `</p>`
 *    as line breaks, every other tag dropped.
 *  - text/html: the same HTML the card shows, newlines as `<br>`, so an app
 *    that takes rich text (Pages, Word, Gmail) gets a real list.
 *
 * String-based on purpose — the input is already DOMPurify'd down to
 * b/i/em/strong/a/p/br/ul/ol/li, and a pure function can be run by a node
 * script against real notes.
 */

const ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
}

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, body: string) => {
    if (body[0] === '#') {
      const code =
        body[1] === 'x' || body[1] === 'X' ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10)
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole
    }
    return ENTITIES[body.toLowerCase()] ?? whole
  })
}

/** Plain text for the clipboard; `html` is the sanitized stored content. */
export function commentCopyText(html: string): string {
  if (!html) return ''
  let s = html.replace(/\r\n?/g, '\n')

  // Lists → numbered / dashed lines. Sanitized comment HTML never nests
  // lists (the composer cannot produce it), so one non-greedy pass per list
  // is enough.
  s = s.replace(/<(ol|ul)\b([^>]*)>([\s\S]*?)<\/\1>/gi, (_m, kind: string, attrs: string, body: string) => {
    const startMatch = /\bstart\s*=\s*["']?(\d+)/i.exec(attrs)
    let n = startMatch ? Number(startMatch[1]) : 1
    const items = body.match(/<li\b[^>]*>[\s\S]*?(?=<li\b|$)/gi) ?? []
    const lines = items.map((item) => {
      const text = item
        .replace(/^<li\b[^>]*>/i, '')
        .replace(/<\/li>\s*$/i, '')
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<[^>]+>/g, '')
        .trim()
      return kind.toLowerCase() === 'ol' ? `${n++}. ${text}` : `- ${text}`
    })
    return `\n${lines.join('\n')}\n`
  })

  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>\s*/gi, '\n')
    .replace(/<p\b[^>]*>/gi, '')
    .replace(/<[^>]+>/g, '')

  return decodeEntities(s)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Rich text for the clipboard; `renderedHtml` is what the card displays. */
export function commentCopyHtml(renderedHtml: string): string {
  // Newlines outside a list are line breaks on the card (white-space rules);
  // in a pasted document they would collapse into one line.
  return renderedHtml.replace(/\r\n?/g, '\n').replace(/\n/g, '<br>')
}
