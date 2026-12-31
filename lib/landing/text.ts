// Text on the home page that admin can change. Elements in body.html carry data-t="<key>"
// and hold plain text only, so a saved value simply replaces what is between the tags.
const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function applyText(body: string, text: Record<string, string>) {
  return body.replace(
    /<(\w+)( data-t="([\w-]+)"[^>]*)>([^<]*)<\//g,
    (whole, tag, attrs, key, current) => {
      const next = text[key]?.trim()
      if (!next || next === current) return whole
      // The founder numbers count up to data-count, so it follows the text.
      const counted = attrs.replace(/data-count="\d+"/, `data-count="${parseInt(next, 10) || 0}"`)
      return `<${tag}${counted}>${escape(next)}</`
    }
  )
}
