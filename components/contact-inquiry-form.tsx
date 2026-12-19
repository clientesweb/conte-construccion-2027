'use client'

import { useState } from 'react'
import { ArrowUpRight, MessageCircle } from 'lucide-react'
import { SITE, whatsappUrl } from '@/lib/site'

type FormStatus = 'idle' | 'invalid' | 'opened' | 'blocked'

const fieldClass =
  'mt-2 min-h-12 w-full rounded-lg border border-border bg-background px-3 py-2 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary'

export function ContactInquiryForm() {
  const [status, setStatus] = useState<FormStatus>('idle')
  const [fallbackUrl, setFallbackUrl] = useState('')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const name = String(formData.get('name') ?? '').trim()
    const phone = String(formData.get('phone') ?? '').trim()
    const message = String(formData.get('message') ?? '').trim()
    if (!name || !phone || !message) {
      setFallbackUrl('')
      setStatus('invalid')
      return
    }

    const url = whatsappUrl(
      [
        `Hola ${SITE.name}, soy ${name}.`,
        `Mi teléfono es ${phone}.`,
        `Consulta: ${message}`,
      ].join('\n'),
    )
    const whatsappWindow = window.open(url, '_blank')

    if (whatsappWindow) {
      whatsappWindow.opener = null
      setFallbackUrl('')
      setStatus('opened')
    } else {
      setFallbackUrl(url)
      setStatus('blocked')
    }
  }

  return (
    <section
      aria-labelledby="contact-form-title"
      className="rounded-xl border border-steel/10 bg-white p-5 sm:p-6"
    >
      <h2 id="contact-form-title" className="display text-2xl">
        Escribinos
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-steel/65">
        Completá estos datos y continuá la consulta por WhatsApp.
      </p>

      <form className="mt-5 grid gap-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-semibold text-steel">
          Nombre
          <input
            className={fieldClass}
            type="text"
            name="name"
            autoComplete="name"
            maxLength={100}
            required
            onChange={() => setStatus('idle')}
          />
        </label>

        <label className="block text-sm font-semibold text-steel">
          Teléfono
          <input
            className={fieldClass}
            type="tel"
            name="phone"
            autoComplete="tel"
            maxLength={40}
            required
            onChange={() => setStatus('idle')}
          />
        </label>

        <label className="block text-sm font-semibold text-steel">
          Consulta
          <textarea
            className={`${fieldClass} min-h-24 resize-y`}
            name="message"
            rows={3}
            maxLength={1000}
            required
            onChange={() => setStatus('idle')}
          />
        </label>

        <button
          type="submit"
          className="eyebrow inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-primary-foreground transition-colors hover:bg-steel hover:text-steel-foreground active:scale-[0.98]"
        >
          Continuar por WhatsApp
          <MessageCircle aria-hidden className="size-4" />
        </button>

        <div aria-live="polite" className="text-sm leading-relaxed text-steel/70">
          {status === 'opened' ? (
            <p>Se abrió WhatsApp para que revises y envíes tu consulta.</p>
          ) : status === 'invalid' ? (
            <p>Completá tu nombre, teléfono y consulta para continuar.</p>
          ) : status === 'blocked' ? (
            <p>
              No se pudo abrir WhatsApp automáticamente.{' '}
              <a
                href={fallbackUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-steel underline decoration-primary underline-offset-4"
              >
                Abrir consulta
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            </p>
          ) : null}
        </div>
      </form>
    </section>
  )
}
