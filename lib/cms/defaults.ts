import { SITE, NAV_LINKS } from "@/lib/site"
import { getAllProjects } from "@/lib/projects"

export interface MetricItem {
  iconName: string
  value: string
  label: string
  description: string
}

export interface ProductPreviewCard {
  name: string
  type: string
  accent: string
  gradientFrom: string
  gradientTo: string
  image?: string
}

export const DEFAULT_NAV = NAV_LINKS.map((l, i) => ({
  name: l.name,
  href: l.href,
  display_order: i + 1,
}))

export interface SiteConfig {
  name: string
  tagline: string
  email: string
  bookingEmail: string
  bookingUrl: string
  linkedin: string
  twitter: string
  github: string
  description: string
}

export const DEFAULT_SITE: SiteConfig = {
  name: SITE.name,
  tagline: SITE.tagline,
  email: SITE.email,
  bookingEmail: SITE.bookingEmail,
  bookingUrl: SITE.bookingUrl,
  linkedin: SITE.social.linkedin,
  twitter: SITE.social.twitter,
  github: SITE.social.github,
  description:
    "AI-native product engineering studio. We ship mobile apps, web platforms, and AI automations — fast.",
}

export const DEFAULT_PRODUCT_PREVIEW: ProductPreviewCard[] = [
  { name: "KPI Dashboard", type: "App UI", accent: "#19d3c5", gradientFrom: "#0d3d3a", gradientTo: "#10161c" },
  { name: "Mobile Onboarding", type: "App UI", accent: "#6f8cff", gradientFrom: "#1a2240", gradientTo: "#10161c" },
  { name: "Analytics Platform", type: "Dashboard", accent: "#19d3c5", gradientFrom: "#0f2d30", gradientTo: "#10161c" },
  { name: "Control Panel", type: "Dashboard", accent: "#ffb44c", gradientFrom: "#2d2010", gradientTo: "#10161c" },
  { name: "Transaction Feed", type: "Dashboard", accent: "#a78bfa", gradientFrom: "#1e1535", gradientTo: "#10161c" },
  { name: "CRM Overview", type: "Dashboard", accent: "#19d3c5", gradientFrom: "#0d3d3a", gradientTo: "#10161c" },
  { name: "Chat Interface", type: "App UI", accent: "#6f8cff", gradientFrom: "#1a2240", gradientTo: "#10161c" },
  { name: "Settings Panel", type: "Dashboard", accent: "#34d399", gradientFrom: "#0f2d20", gradientTo: "#10161c" },
]

export const DEFAULT_FOOTER_SERVICES = [
  { label: "MVP Sprint", href: "/#systems" },
  { label: "Production Upgrade", href: "/#systems" },
  { label: "AI Automation", href: "/#systems" },
]

export const DEFAULT_FOOTER_COMPANY = [
  { label: "About", href: "/#who" },
  { label: "Projects", href: "/projects" },
  { label: "Partners", href: "/partners" },
  { label: "Process", href: "/#how" },
  { label: "Contact", href: "/#book" },
]

export const DEFAULT_PROJECTS = getAllProjects()
