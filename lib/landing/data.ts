// Home page content: content/landing.json, overridden by what the admin dashboard holds.
//
// Admin → what changes on the home page
//   Home page      headings, text, prices, team costs, teams and weekly rows (supabase/add-home-content.sql)
//   Settings       booking link
//   FAQ (under Contact), once it has active entries   the whole FAQ
//   Product preview cards with an image      "Screens we ship" slider
//   Projects, "Home page" box                   its panel in "What we built" and its story
//     (same title as a panel already there replaces it; needs supabase/add-project-home.sql)
//   Testimonials whose company equals a project title   the quote on that panel
import content from "@/content/landing.json"
import { getFaqItems, getHomeOverrides, getProductPreviewCards, getProjects, getSiteSettings, getTestimonials } from "@/lib/supabase/queries"
import { mapProductPreview, mapSiteSettings } from "@/lib/cms/mappers"

// The "Home page" box of a project, as typed: one item per line.
type Lines = string | string[]
interface HomeFields {
  tag?: string
  line?: string
  systems?: Lines
  story?: Lines
  links?: Lines
  screens?: Lines
}

interface Panel {
  name: string
  tag: string
  line: string
  side: string
  used: string[]
  art: string[]
  sys: string[][]
  built: string[]
  teams: string[][]
  after: string[]
  links: string[][]
  images: string[]
  quote?: { text: string; by: string }
  // Present only for the panels in content/landing.json, which have their own story page.
  k?: string
}

// Admin text is inserted into HTML by the page script, so markup characters are dropped here.
const clean = (text?: string | null) => (text ?? "").replace(/[<>"`&]/g, "").trim()
const safeUrl = (url?: string | null) => (url && /^(https:\/\/|\/)[^"'<>`\s]+$/.test(url) ? url : "")
const key = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "")
const lines = (value?: Lines) =>
  (Array.isArray(value) ? value : (value ?? "").split("\n")).map((l) => l.trim()).filter(Boolean)

function toPanel(home: HomeFields) {
  // "AI system | what it does | the job it takes on"
  const systems = lines(home.systems)
    .map((l) => l.split("|").map(clean))
    .filter(([name]) => name)
  // Story lines starting with "- " are a team list ("- Money: collections"); the rest are paragraphs.
  const built: string[] = []
  const teams: string[][] = []
  const after: string[] = []
  for (const l of lines(home.story)) {
    if (l.startsWith("- ")) {
      const [team, ...does] = l.slice(2).split(":")
      teams.push([clean(team), clean(does.join(":"))])
    } else (teams.length ? after : built).push(clean(l))
  }
  return {
    tag: clean(home.tag),
    line: clean(home.line),
    used: systems.map(([name]) => name),
    sys: systems.map(([name, does = "", job = ""]) => [job || name, "", name, does]),
    built,
    teams,
    after,
    links: lines(home.links)
      .map((l) => l.split("|").map((part) => part.trim()))
      .map(([label, url]) => [clean(label), safeUrl(url)])
      .filter(([label, url]) => label && url),
    images: lines(home.screens).map(safeUrl).filter(Boolean),
  }
}

// What Admin > Home page saved. Anything missing or malformed keeps the value from landing.json.
interface Overrides {
  text?: Record<string, string>
  price?: Record<string, { build?: string; run?: string; costs?: number[] }>
  teams?: string[][]
  lanes?: { n: string; c: number; u: string; w: string[][] }[]
}

function fromAdmin(saved: Overrides) {
  const price = structuredClone(content.price)
  for (const cur of ["usd", "inr"] as const) {
    const next = saved.price?.[cur]
    if (!next) continue
    if (clean(next.build)) price[cur].build = clean(next.build)
    if (clean(next.run)) {
      price[cur].run = clean(next.run)
      price[cur].runN = Number(next.run!.replace(/\D/g, "")) || price[cur].runN
    }
    if (next.costs?.length === 5) price[cur].costs = next.costs.map((n) => Math.max(0, Number(n) || 0))
  }
  const teams = (saved.teams ?? []).filter((t) => t.length === 5).map((t) => t.map(clean))
  const lanes = (saved.lanes ?? [])
    .filter((l) => l.w?.length >= 2)
    .map((l) => ({ n: clean(l.n), c: Number(l.c) || 0, u: clean(l.u), w: l.w.map((pair) => pair.map(clean)) }))

  return {
    price,
    teams: teams.length ? teams : content.teams,
    lanes: lanes.length ? lanes : content.lanes,
    text: saved.text ?? {},
  }
}

export async function getHomeContent() {
  const [settings, cards, projects, testimonials, faqRows, saved] = await Promise.all([
    getSiteSettings().catch(() => null),
    getProductPreviewCards().catch(() => []),
    getProjects().catch(() => []),
    getTestimonials().catch(() => []),
    getFaqItems().catch(() => []),
    getHomeOverrides().catch(() => ({})),
  ])

  const panels: Record<string, Panel> = {}
  for (const [id, { home, ...rest }] of Object.entries(content.projects)) {
    panels[id] = { ...rest, ...toPanel(home as HomeFields) } as Panel
  }

  // A project's "Home page" box in admin replaces the matching panel, or adds a new one.
  for (const row of projects as unknown as Record<string, unknown>[]) {
    const home = row.home as HomeFields | null | undefined
    const name = clean(row.title as string)
    if (!name || !home?.systems?.length) continue
    const id = Object.keys(panels).find((k) => key(panels[k].name) === key(name)) ?? `work-${key(name)}`
    const current = panels[id]
    const next = toPanel(home)
    panels[id] = {
      ...current,
      ...next,
      name,
      tag: next.tag || "Our work",
      side: current?.side ?? (Object.keys(panels).length % 2 ? "b" : "a"),
      art: current?.art ?? [],
    }
  }

  for (const t of testimonials as unknown as Record<string, string | null>[]) {
    const panel = Object.values(panels).find((p) => key(p.name) === key(t.client_company ?? ""))
    const text = clean(t.testimonial_text)
    if (panel && text) {
      panel.quote = { text, by: [clean(t.client_name), clean(t.client_title)].filter(Boolean).join(", ") }
    }
  }

  const faq = faqRows.map((f) => [clean(f.question), clean(f.answer)]).filter(([q, a]) => q && a)

  const screens = mapProductPreview(cards)
    .map((c) => ({ name: clean(c.name), type: clean(c.type), image: safeUrl(c.image) }))
    .filter((c) => c.image)

  return {
    ...content,
    ...fromAdmin(saved as Overrides),
    projects: panels,
    screens,
    faq: faq.length ? faq : content.faq,
    bookingUrl: safeUrl(mapSiteSettings(settings).bookingUrl) || content.bookingUrl,
  }
}
