import { createClient } from './server'
import type { SiteSettings, Project, FaqItem, Testimonial } from './types'
import type { ProductPreviewRow } from '@/lib/cms/mappers'

async function safeQuery<T>(
  fn: () => PromiseLike<{ data: T | null; error: unknown }>,
  fallback: T
): Promise<T> {
  try {
    const { data, error } = await fn()
    if (error) return fallback
    return data ?? fallback
  } catch {
    return fallback
  }
}

export async function getSiteSettings(): Promise<SiteSettings | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('site_settings').select('*').single()
  if (error) return null
  return data
}

export async function getProjects(): Promise<Project[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  if (error) return []
  return data || []
}

export async function getAllProjectsDB() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('display_order')
  if (error) return []
  return data || []
}

export async function getProjectBySlugDB(slug: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .single()
  if (error) return null
  return data
}

export async function getFaqItems(): Promise<FaqItem[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('faq_items')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  if (error) return []
  return data || []
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('testimonials')
    .select('*')
    .eq('is_active', true)
    .order('display_order')
  if (error) return []
  return data || []
}

export async function getProductPreviewCards(): Promise<ProductPreviewRow[]> {
  const supabase = await createClient()
  return safeQuery(
    () =>
      (supabase
        .from('product_preview_cards') as any)
        .select('name, card_type, accent_color, gradient_from, gradient_to, image_url')
        .eq('is_active', true)
        .order('display_order'),
    [] as ProductPreviewRow[]
  )
}

// Admin > Home page. Empty until supabase/add-home-content.sql is run and something is saved.
export async function getHomeOverrides(): Promise<Record<string, unknown>> {
  const supabase = await createClient()
  return safeQuery(
    async () => {
      const { data, error } = await (supabase as any).from('home_content').select('content').maybeSingle()
      return { data: data?.content ?? null, error }
    },
    {} as Record<string, unknown>
  )
}
