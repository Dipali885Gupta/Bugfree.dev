// Home page content: content/landing.json, overridden by what the admin dashboard holds.
//
// Admin → what changes on the home page
//   Settings       booking link
//   FAQ (under Contact), once it has active entries   the whole FAQ
//   Product preview cards with an image      "Screens we ship" slider
//   Projects with a tag like "AI: Lead scoring"   a panel in "What we built"
//     (same title as a panel already there replaces its text, systems and screen)
//   Testimonials whose company equals a project title   the quote on that panel
import content from "@/content/landing.json"
import { getFaqItems, getProductPreviewCards, getProjects, getSiteSettings, getTestimonials } from "@/lib/supabase/queries"
import { mapProductPreview, mapSiteSettings } from "@/lib/cms/mappers"

interface Panel {
  name: string
  tag: string
  line: string
  side: string
  used: string[]
  art: string[]
  image?: string
  url?: string
  quote?: { text: string; by: string }
}

// Admin text is inserted into HTML by the page script, so markup characters are dropped here.
const clean = (text?: string | null) => (text ?? "").replace(/[<>"`&]/g, "").trim()
const safeUrl = (url?: string | null) => (url && /^(https:\/\/|\/)[^"'<>`\s]+$/.test(url) ? url : "")
const key = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, "")

export async function getHomeContent() {
  const [settings, cards, projects, testimonials, faqRows] = await Promise.all([
    getSiteSettings().catch(() => null),
    getProductPreviewCards().catch(() => []),
    getProjects().catch(() => []),
    getTestimonials().catch(() => []),
    getFaqItems().catch(() => []),
  ])

  const panels: Record<string, Panel> = structuredClone(content.projects) as unknown as Record<string, Panel>

  for (const row of projects as unknown as Record<string, unknown>[]) {
    const tags = (row.tags as string[] | null) ?? []
    const used = tags.filter((t) => /^ai:/i.test(t)).map((t) => clean(t.slice(3))).filter(Boolean)
    const name = clean(row.title as string)
    if (!used.length || !name) continue

    const id = Object.keys(panels).find((k) => key(panels[k].name) === key(name)) ?? `work-${key(name)}`
    const current = panels[id]
    const image = safeUrl(row.image_url as string)
    panels[id] = {
      ...current,
      name,
      tag: current?.tag ?? "Our work",
      line: clean(row.description as string) || current?.line || "",
      side: current?.side ?? (Object.keys(panels).length % 2 ? "b" : "a"),
      used,
      art: current?.art ?? [],
      image: image || undefined,
      // Panels without a written story link to the live project instead.
      url: current ? undefined : safeUrl(row.project_url as string) || undefined,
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
    projects: panels,
    screens,
    faq: faq.length ? faq : content.faq,
    bookingUrl: safeUrl(mapSiteSettings(settings).bookingUrl) || content.bookingUrl,
  }
}
