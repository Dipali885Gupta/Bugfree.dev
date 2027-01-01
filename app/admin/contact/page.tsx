'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Loader2, Eye, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { FaqItem } from '@/lib/supabase/types'

export default function FaqPage() {
  const [faqs, setFaqs] = useState<FaqItem[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)

    const { data, error } = await supabase.from('faq_items').select('*').order('display_order')
    if (error) toast.error('Failed to load FAQs')
    setFaqs(data || [])
    setIsLoading(false)
  }

  const handleAddFaq = async () => {
    const { data, error } = await supabase
      .from('faq_items')
      .insert({
        question: 'New Question?',
        answer: 'Answer here...',
        display_order: faqs.length + 1,
      })
      .select()
      .single()

    if (error) {
      toast.error('Failed to add FAQ')
      return
    }

    if (data) {
      setFaqs([...faqs, data])
      toast.success('FAQ added')
    }
  }

  const handleUpdateFaq = async (id: string, updates: Partial<FaqItem>) => {
    const { error } = await supabase
      .from('faq_items')
      .update(updates)
      .eq('id', id)

    if (error) {
      toast.error('Failed to update FAQ')
      return
    }

    setFaqs(faqs.map(f => f.id === id ? { ...f, ...updates } : f))
  }

  const handleDeleteFaq = async (id: string) => {
    const { error } = await supabase
      .from('faq_items')
      .delete()
      .eq('id', id)

    if (error) {
      toast.error('Failed to delete FAQ')
      return
    }

    setFaqs(faqs.filter(f => f.id !== id))
    toast.success('FAQ deleted')
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">FAQ</h1>
          <p className="text-muted-foreground mt-1">
            Once there is at least one active question, these replace the home page FAQ
          </p>
        </div>
        <Button variant="outline" asChild>
          <a href="/#faq" target="_blank">
            <Eye className="w-4 h-4 mr-2" />
            Preview
          </a>
        </Button>
      </div>

        <div className="space-y-4">
          <div className="flex items-center justify-end">
            <Button onClick={handleAddFaq}>
              <Plus className="w-4 h-4 mr-2" />
              Add FAQ
            </Button>
          </div>

          {faqs.map((faq) => (
            <div key={faq.id} className="bg-card border border-border rounded-xl p-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Question</label>
                    <Input
                      value={faq.question}
                      onChange={(e) => handleUpdateFaq(faq.id, { question: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">Answer</label>
                    <Textarea
                      value={faq.answer}
                      onChange={(e) => handleUpdateFaq(faq.id, { answer: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleDeleteFaq(faq.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}

          {faqs.length === 0 && (
            <div className="text-center py-12 text-muted-foreground bg-card border border-border rounded-xl">
              No FAQs yet. Click &quot;Add FAQ&quot; to create your first one.
            </div>
          )}
        </div>
    </div>
  )
}
