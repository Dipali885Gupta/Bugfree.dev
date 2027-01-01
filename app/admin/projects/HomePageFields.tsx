'use client'

import content from '@/content/landing.json'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

export type HomeValue = Partial<Record<(typeof FIELDS)[number]['name'], string>>

const FIELDS = [
  { name: 'tag', label: 'Label above the name', rows: 0, hint: 'Our own product' },
  { name: 'line', label: 'Headline', rows: 2, hint: 'One sentence about the project' },
  { name: 'systems', label: 'AI systems used (one per line)', rows: 4, hint: 'AI system | what it does | the job it takes on' },
  { name: 'story', label: 'Story: what we built', rows: 8, hint: 'Paragraphs. Lines starting with "- Team: what it does" become the team list.' },
  { name: 'links', label: 'Links (one per line)', rows: 2, hint: 'Google Play | https://play.google.com/...' },
  { name: 'screens', label: 'Screenshot URLs (one per line, up to 3)', rows: 3, hint: 'https://... (upload under Gallery Images, then paste the URL here)' },
] as const

const key = (text: string) => text.toLowerCase().replace(/[^a-z0-9]/g, '')

// What the home page shows today for this title, so editing starts from the live text.
function current(title: string): HomeValue {
  const project = Object.values(content.projects).find((p) => key(p.name) === key(title))
  if (!project) return {}
  return Object.fromEntries(
    Object.entries(project.home).map(([k, v]) => [k, Array.isArray(v) ? v.join('\n') : v])
  )
}

export function HomePageFields({
  title,
  value,
  onChange,
}: {
  title: string
  value: HomeValue | null | undefined
  onChange: (value: HomeValue) => void
}) {
  const shown = value ?? current(title)

  return (
    <div className="space-y-3 rounded-lg border border-border p-4 bg-muted/10">
      <div>
        <label className="text-sm font-medium text-foreground">Home page</label>
        <p className="text-xs text-muted-foreground">
          The panel under &quot;What we built&quot;. A project appears there once it lists at least one AI system.
        </p>
      </div>
      {FIELDS.map((field) => {
        const props = {
          id: `home-${field.name}`,
          value: shown[field.name] ?? '',
          placeholder: field.hint,
          onChange: (e: { target: { value: string } }) => onChange({ ...shown, [field.name]: e.target.value }),
        }
        return (
          <div key={field.name} className="space-y-1">
            <label htmlFor={props.id} className="text-xs text-muted-foreground">{field.label}</label>
            {field.rows ? <Textarea rows={field.rows} {...props} /> : <Input {...props} />}
          </div>
        )
      })}
    </div>
  )
}
