import type { SiteSettings, Project } from "@/lib/supabase/types"
import {
  DEFAULT_PRODUCT_PREVIEW,
  DEFAULT_SITE,
  DEFAULT_PROJECTS,
  type ProductPreviewCard,
  type SiteConfig,
} from "./defaults"
import type { Project as LandingProject } from "@/lib/projects"

// Extended DB row shapes (columns added in cms-landing-v2.sql)
export interface ProductPreviewRow {
  name: string
  card_type: string
  accent_color: string | null
  gradient_from: string | null
  gradient_to: string | null
  image_url?: string | null
}

export interface ProjectExtended extends Project {
  slug?: string | null
  industry?: string | null
  categories?: string[] | null
  tagline?: string | null
  long_description?: string | null
  architecture?: string | null
  outcomes?: string[] | null
  metrics?: { value: string; label: string }[] | null
  testimonial_quote?: string | null
  testimonial_author?: string | null
  testimonial_role?: string | null
  featured?: boolean | null
  hero_image_url?: string | null
  gallery_images?: unknown
}

export interface SiteSettingsExtended extends SiteSettings {
  tagline?: string | null
  booking_url?: string | null
  booking_email?: string | null
  linkedin_url?: string | null
  twitter_url?: string | null
  github_url?: string | null
  logo_url?: string | null
}

export function mapSiteSettings(raw: SiteSettings | null): SiteConfig {
  if (!raw) return DEFAULT_SITE
  const s = raw as SiteSettingsExtended
  return {
    name: s.company_name || DEFAULT_SITE.name,
    tagline: s.tagline || DEFAULT_SITE.tagline,
    email: s.primary_email || DEFAULT_SITE.email,
    bookingEmail: s.booking_email || DEFAULT_SITE.bookingEmail,
    bookingUrl: s.booking_url || DEFAULT_SITE.bookingUrl,
    linkedin: s.linkedin_url || DEFAULT_SITE.linkedin,
    twitter: s.twitter_url || DEFAULT_SITE.twitter,
    github: s.github_url || DEFAULT_SITE.github,
    description: s.company_description || DEFAULT_SITE.description,
  }
}

export function mapProductPreview(rows: ProductPreviewRow[]): ProductPreviewCard[] {
  if (!rows.length) return DEFAULT_PRODUCT_PREVIEW
  return rows.map((r) => ({
    name: r.name,
    type: r.card_type,
    accent: r.accent_color || "#19d3c5",
    gradientFrom: r.gradient_from || "#0d3d3a",
    gradientTo: r.gradient_to || "#10161c",
    image: r.image_url || undefined,
  }))
}

export function mapDbProjectToLanding(p: ProjectExtended): LandingProject | null {
  if (!p.slug) return null

  const gallery = normalizeStringArray(p.gallery_images)
  const heroImage = p.hero_image_url || p.image_url || gallery[0] || undefined
  const galleryImages =
    gallery.length > 0
      ? gallery
      : heroImage
        ? [heroImage]
        : undefined
  const featureImage = gallery[1] || gallery[0] || heroImage || undefined

  return {
    slug: p.slug,
    name: p.title,
    tagline: p.tagline || "",
    status: p.status || "Live",
    industry: p.industry || "",
    description: p.description || "",
    longDescription: p.long_description || p.description || "",
    image: p.image_url || heroImage || "",
    stack: p.tags || [],
    metrics: normalizeMetrics(p.metrics),
    architecture: (p.architecture || "").replace(/\\n/g, "\n"),
    outcomes: normalizeStringArray(p.outcomes),
    categories: p.categories || ["all"],
    featured: Boolean(p.featured),
    order: p.display_order,
    heroImage,
    galleryImages,
    featureImage,
    videoUrl: p.video_url || undefined,
    projectUrl: p.project_url || undefined,
    testimonial: p.testimonial_quote
      ? {
          quote: p.testimonial_quote,
          author: p.testimonial_author || "Client",
          role: p.testimonial_role || "",
        }
      : undefined,
  }
}

function normalizeStringArray(value: unknown): string[] {
  if (!value) return []
  if (Array.isArray(value)) {
    return value.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
  }
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value)
      if (Array.isArray(parsed)) {
        return parsed.filter((v): v is string => typeof v === "string" && v.trim().length > 0)
      }
    } catch {
      return value.trim() ? [value.trim()] : []
    }
  }
  return []
}

function normalizeMetrics(value: unknown): { value: string; label: string }[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((m): m is { value: string; label: string } => Boolean(m && typeof m === "object" && "value" in m && "label" in m))
    .map((m) => ({ value: String(m.value), label: String(m.label) }))
}

export function mapProjects(dbProjects: Project[]): LandingProject[] {
  const mapped = (dbProjects as ProjectExtended[])
    .map(mapDbProjectToLanding)
    .filter(Boolean) as LandingProject[]
  return mapped.length ? mapped : DEFAULT_PROJECTS
}
