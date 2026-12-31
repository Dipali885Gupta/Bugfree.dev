'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Save, Eye } from 'lucide-react'
import { toast } from 'sonner'

// Sections of the home page, keyed by the start of each data-t key in lib/landing/body.html.
const SECTIONS: [string, string][] = [
  ['top', 'Top of the page'],
  ['systems', 'Teams and costs'],
  ['work', 'What we built'],
  ['screens', 'Screens we ship'],
  ['how', 'Check, build, run'],
  ['pricing', 'Start where you are'],
  ['pre-audit', 'Pre-audit form'],
  ['header', 'Pre-audit sample report'],
  ['who', 'Who’s behind this'],
  ['faq', 'FAQ heading'],
  ['book', 'Book a call'],
  ['footer', 'Footer'],
]
const COSTS = ['Development', 'Growth and content', 'GTM and sales', 'Partnerships', 'Client success and PM']
const CURRENCIES = ['usd', 'inr'] as const

type Price = { build: string; run: string; costs: number[] }
type Lane = { n: string; c: number; u: string; w: string[][] }

const lines = (text: string) => text.split('\n').map((l) => l.trim()).filter(Boolean)
const cells = (line: string) => line.split('|').map((c) => c.trim())

export default function HomePageAdmin() {
  const supabase = useMemo(() => createClient() as any, [])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [original, setOriginal] = useState<Record<string, string>>({})
  const [text, setText] = useState<Record<string, string>>({})
  const [price, setPrice] = useState<Record<string, Price>>({})
  const [teams, setTeams] = useState('')
  const [lanes, setLanes] = useState('')

  // Start from what the home page shows right now.
  const load = async () => {
    setLoading(true)
    try {
      const html = await (await fetch('/', { cache: 'no-store' })).text()
      const page = new DOMParser().parseFromString(html, 'text/html')
      const shown: Record<string, string> = {}
      page.querySelectorAll('[data-t]').forEach((el) => {
        shown[el.getAttribute('data-t')!] = el.textContent ?? ''
      })
      const script = [...page.scripts].find((s) => s.textContent?.startsWith('window.LABS='))!
      const data = JSON.parse(script.textContent!.slice('window.LABS='.length))
      setOriginal(shown)
      setText(shown)
      setPrice(data.price)
      setTeams((data.teams as string[][]).map((t) => t.join(' | ')).join('\n'))
      setLanes(
        (data.lanes as Lane[])
          .map((l) => [l.n, l.c, l.u, ...l.w.map((pair) => pair.join(' > '))].join(' | '))
          .join('\n')
      )
    } catch (error) {
      console.error(error)
      toast.error('Could not read the home page')
    }
    setLoading(false)
  }

  useEffect(() => {
    load()
  }, [])

  const save = async () => {
    const teamRows = lines(teams).map(cells)
    if (teamRows.some((t) => t.length !== 5)) {
      return toast.error('Each team line needs 5 parts separated by |')
    }
    const laneRows = lines(lanes).map(cells).map(([n, c, u, ...pairs]) => ({
      n,
      c: Number(c) || 0,
      u,
      w: pairs.map((p) => p.split('>').map((side) => side.trim())),
    }))
    if (laneRows.some((l) => l.w.length < 2 || l.w.some((pair) => pair.length !== 2))) {
      return toast.error('Each weekly row needs at least two "before > after" parts')
    }

    setSaving(true)
    const { data: row, error: readError } = await supabase.from('home_content').select('content').maybeSingle()
    if (readError) {
      setSaving(false)
      return toast.error('Run supabase/add-home-content.sql in Supabase first')
    }
    // Only text that was edited is stored; clearing a box goes back to the original.
    const savedText: Record<string, string> = { ...(row?.content?.text ?? {}) }
    for (const [key, value] of Object.entries(text)) {
      if (value === original[key]) continue
      if (value.trim()) savedText[key] = value.trim()
      else delete savedText[key]
    }
    const { error } = await supabase.from('home_content').upsert({
      id: 1,
      content: { text: savedText, price, teams: teamRows, lanes: laneRows },
      updated_at: new Date().toISOString(),
    })
    setSaving(false)
    if (error) return toast.error(`Save failed: ${error.message}`)
    toast.success('Home page saved')
    load()
  }

  const setCurrency = (cur: string, patch: Partial<Price>) =>
    setPrice({ ...price, [cur]: { ...price[cur], ...patch } })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  const card = 'bg-card border border-border rounded-xl p-6 space-y-4'
  const label = 'text-sm font-medium text-foreground'

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Home page</h1>
          <p className="text-muted-foreground mt-1">
            Saving changes the site straight away. Clear a text box to get the original back.
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" asChild>
            <a href="/" target="_blank">
              <Eye className="w-4 h-4 mr-2" />
              Preview
            </a>
          </Button>
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
            Save
          </Button>
        </div>
      </div>

      <div className={card}>
        <h2 className="text-lg font-semibold text-foreground">Prices and team costs</h2>
        {CURRENCIES.map((cur) => price[cur] && (
          <div key={cur} className="space-y-3">
            <h3 className={label}>{cur.toUpperCase()}</h3>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-muted-foreground">
                Build price, from
                <Input value={price[cur].build} onChange={(e) => setCurrency(cur, { build: e.target.value })} />
              </label>
              <label className="text-xs text-muted-foreground">
                AI systems per month, from
                <Input value={price[cur].run} onChange={(e) => setCurrency(cur, { run: e.target.value })} />
              </label>
              {COSTS.map((name, i) => (
                <label key={name} className="text-xs text-muted-foreground">
                  {name} team, per month
                  <Input
                    type="number"
                    min="0"
                    value={price[cur].costs[i]}
                    onChange={(e) =>
                      setCurrency(cur, {
                        costs: price[cur].costs.map((c, n) => (n === i ? Number(e.target.value) : c)),
                      })
                    }
                  />
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className={card}>
        <div>
          <label htmlFor="teams" className={label}>Teams table (one team per line)</label>
          <p className="text-xs text-muted-foreground">
            Team | small note | what the team does | AI system | what the system does
          </p>
        </div>
        <Textarea id="teams" rows={8} value={teams} onChange={(e) => setTeams(e.target.value)} />
        <div>
          <label htmlFor="lanes" className={label}>“Your AI systems this week” (one row per line)</label>
          <p className="text-xs text-muted-foreground">
            Name | count | unit | work in &gt; work done | work in &gt; work done | work in &gt; work done
          </p>
        </div>
        <Textarea id="lanes" rows={8} value={lanes} onChange={(e) => setLanes(e.target.value)} />
      </div>

      {SECTIONS.map(([section, title]) => {
        const keys = Object.keys(text).filter((k) => k.replace(/-\d+$/, '') === section)
        if (!keys.length) return null
        return (
          <details key={section} className="bg-card border border-border rounded-xl p-6">
            <summary className="cursor-pointer text-lg font-semibold text-foreground">{title}</summary>
            <div className="space-y-3 mt-4">
              {keys.map((key) => {
                const props = {
                  value: text[key],
                  'aria-label': original[key],
                  onChange: (e: { target: { value: string } }) => setText({ ...text, [key]: e.target.value }),
                }
                return original[key].length > 60
                  ? <Textarea key={key} rows={3} {...props} />
                  : <Input key={key} {...props} />
              })}
            </div>
          </details>
        )
      })}

      <Button onClick={save} disabled={saving}>
        {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
        Save
      </Button>
    </div>
  )
}
