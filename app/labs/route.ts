// Home page. "/" is rewritten here in next.config.ts.
// Content comes from content/landing.json and the admin dashboard, see lib/landing/data.ts.
import { readFile } from "node:fs/promises"
import path from "node:path"
import { getHomeContent } from "@/lib/landing/data"
import { applyText } from "@/lib/landing/text"

export const dynamic = "force-dynamic"

const read = (file: string) => readFile(path.join(process.cwd(), "lib/landing", file), "utf8")

export async function GET() {
  const [css, body, script, content] = await Promise.all([
    read("landing.css"),
    read("body.html"),
    read("client.js"),
    getHomeContent(),
  ])
  const { text, ...shown } = content
  const data = JSON.stringify(shown).replace(/</g, "\\u003c")
  // Every "Book a free call" button opens the calendar in a new tab.
  const calendar = `href="${content.bookingUrl}" target="_blank" rel="noopener"`
  const page = applyText(body, text).replaceAll('href="#book"', calendar)

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GetCodeFree Labs home page</title>
<meta name="description" content="We build mobile apps and software products and maintain them, plus the AI systems your business needs.">
<link rel="icon" href="/brand/labs-mark.png">
<link rel="stylesheet" href="https://api.fontshare.com/v2/css?f[]=cabinet-grotesk@700,800&f[]=satoshi@400,500,700&display=swap">
<style>${css}</style>
</head>
<body${content.showPlaceholders ? "" : ' class="live"'}>
<div class="site">
${page}
</div>
<script src="/vendor/motion.js"></script>
<script>window.LABS=${data}</script>
<script>${script.replaceAll('href="#book"', calendar)}</script>
</body>
</html>`

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } })
}
