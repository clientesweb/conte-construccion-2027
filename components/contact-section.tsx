'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useId, useState } from 'react'
import { ArrowUpRight, CheckCircle2, CircleAlert } from 'lucide-react'
import { MODELS, formatPrice } from '@/lib/models'
import { SITE, whatsappUrl } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Heading } from './heading'
import { FinishColorPicker } from './finish-color-picker'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

const fieldClass =
  'h-14 w-full border border-border bg-background px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary'

type ContactFieldName = 'nombre' | 'telefono' | 'localidad'
type ContactValues = Record<ContactFieldName, string>
type SubmitStatus = 'idle' | 'opened' | 'blocked'

export function ContactSection() {
  const pathname = usePathname()
  const { model, color, setModelId, setColorId } = useSelection()
  const uid = useId()
  const [values, setValues] = useState<ContactValues>({
    nombre: '',
    telefono: '',
    localidad: '',
  })
  const [touched, setTouched] = useState<Partial<Record<ContactFieldName, boolean>>>({})
  const [submitted, setSubmitted] = useState(false)
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle')
  const [fallbackUrl, setFallbackUrl] = useState('')

  const nameError = submitted || touched.nombre ? validateName(values.nombre) : ''
  const phoneError = submitted || touched.telefono ? validatePhone(values.telefono) : ''
  const localityError = submitted || touched.localidad ? validateLocality(values.localidad) : ''
  const nameValid =
    Boolean(submitted || touched.nombre) && !nameError && Boolean(values.nombre.trim())
  const phoneValid =
    Boolean(submitted || touched.telefono) && !phoneError && Boolean(values.telefono.trim())
  const localityValid =
    Boolean(submitted || touched.localidad) && !localityError && Boolean(values.localidad.trim())

  const updateValue = (field: ContactFieldName, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setSubmitStatus('idle')
  }

  const touchField = (field: ContactFieldName) => {
    setTouched((current) => ({ ...current, [field]: true }))
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    setTouched({ nombre: true, telefono: true, localidad: true })
    setSubmitStatus('idle')

    const errors = [
      validateName(values.nombre),
      validatePhone(values.telefono),
      validateLocality(values.localidad),
    ]
    if (errors.some(Boolean)) return

    const lines = [
      `Hola ${SITE.name}, soy ${values.nombre.trim()}.`,
      `Me interesa el modelo ${model.name} (${model.area} m²) con terminación ${color.name}.`,
      ...(values.localidad.trim() ? [`Localidad: ${values.localidad.trim()}.`] : []),
      `Mi teléfono: ${values.telefono.trim()}.`,
    ]

    const url = whatsappUrl(lines.join('\n'))
    const whatsappWindow = window.open(url, '_blank')
    if (whatsappWindow) {
      whatsappWindow.opener = null
      setSubmitStatus('opened')
    } else {
      setFallbackUrl(url)
      setSubmitStatus('blocked')
    }
  }

  return (
    <section id="contacto" data-expand className="relative bg-steel py-20 text-steel-foreground md:py-28 lg:py-32">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Heading className="text-4xl sm:text-5xl lg:text-6xl">Hablemos de tu casa</Heading>
            <p data-reveal className="mt-6 max-w-sm text-lg leading-snug text-steel-muted">
              Dejanos tus datos y un asesor te contacta.
            </p>

            <div data-reveal className="mt-10 border border-steel-border">
              <div className="flex items-stretch">
                <div className="relative w-28 shrink-0 sm:w-36">
                  <Image
                    key={model.id}
                    src={model.image}
                    alt=""
                    fill
                    sizes="144px"
                    quality={60}
                    className="object-cover"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-1 p-4">
                  <p className="eyebrow text-steel-muted">Tu selección</p>
                  <p className="display text-2xl" style={{ fontStretch: '112%' }}>
                    {model.name}
                  </p>
                  <p className="text-sm text-steel-muted">
                    {model.area} m² · {model.bedrooms} dorm. · {model.bathrooms} baño{model.bathrooms > 1 ? 's' : ''}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-4 border-t border-steel-border px-4 py-3 text-sm">
                <span className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className="size-5 border border-steel-foreground/30"
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.name}
                </span>
                <span className="font-semibold">{formatPrice(model.price, model.currency)}</span>
              </div>
              <a
                href={pathname === '/' ? '#modelos' : '/#modelos'}
                className="eyebrow flex items-center justify-between border-t border-steel-border px-4 py-4 text-steel-muted transition-colors hover:text-primary"
              >
                Cambiar modelo o color
                <ArrowUpRight className="size-4" aria-hidden />
              </a>
            </div>
          </div>
        </div>

        <form
          data-reveal
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-6 bg-card p-6 text-card-foreground md:p-10 lg:col-span-7"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <Field
              id={`${uid}-nombre`}
              label="Nombre y apellido"
              error={nameError}
              valid={nameValid}
            >
              <input
                id={`${uid}-nombre`}
                name="nombre"
                type="text"
                required
                autoComplete="name"
                minLength={2}
                maxLength={80}
                value={values.nombre}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError || nameValid ? `${uid}-nombre-feedback` : undefined}
                onChange={(event) => updateValue('nombre', event.target.value)}
                onBlur={() => touchField('nombre')}
                placeholder="Ej. Martina Pérez"
                className={cn(fieldClass, validationClass(nameError, nameValid))}
              />
            </Field>
            <Field
              id={`${uid}-telefono`}
              label="Celular / WhatsApp"
              error={phoneError}
              valid={phoneValid}
            >
              <input
                id={`${uid}-telefono`}
                name="telefono"
                type="tel"
                required
                autoComplete="tel"
                inputMode="tel"
                maxLength={30}
                value={values.telefono}
                aria-invalid={Boolean(phoneError)}
                aria-describedby={phoneError || phoneValid ? `${uid}-telefono-feedback` : undefined}
                onChange={(event) => updateValue('telefono', event.target.value)}
                onBlur={() => touchField('telefono')}
                placeholder="Ej. +54 9 351 555-1234"
                className={cn(fieldClass, validationClass(phoneError, phoneValid))}
              />
            </Field>
          </div>

          <Field
            id={`${uid}-localidad`}
            label="¿Dónde querés construir? (opcional)"
            error={localityError}
            valid={localityValid}
          >
            <input
              id={`${uid}-localidad`}
              name="localidad"
              type="text"
              autoComplete="address-level2"
              maxLength={80}
              value={values.localidad}
              aria-invalid={Boolean(localityError)}
              aria-describedby={localityError || localityValid ? `${uid}-localidad-feedback` : undefined}
              onChange={(event) => updateValue('localidad', event.target.value)}
              onBlur={() => touchField('localidad')}
              placeholder="Ej. Córdoba Capital, Córdoba"
              className={cn(fieldClass, validationClass(localityError, localityValid))}
            />
          </Field>

          <Field id={`${uid}-modelo`} label="Modelo" error="" valid={false}>
            <select
              id={`${uid}-modelo`}
              value={model.id}
              onChange={(event) => setModelId(event.target.value)}
              className={cn(fieldClass, 'cursor-pointer')}
            >
              {MODELS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.area} m² · desde {formatPrice(item.price, item.currency)}
                </option>
              ))}
            </select>
          </Field>

          <fieldset>
            <legend className="eyebrow mb-3 text-muted-foreground">Terminación exterior · {color.name}</legend>
            <FinishColorPicker colorId={color.id} onSelect={setColorId} size="large" />
          </fieldset>

          <div className="flex flex-col gap-4 border-t border-border pt-6">
            <button
              type="submit"
              className="eyebrow group inline-flex min-h-14 items-center justify-between gap-6 bg-primary px-6 py-5 text-primary-foreground transition-colors hover:bg-foreground hover:text-background"
            >
              <span className="flex items-center gap-3">
                <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
                Enviar consulta por WhatsApp
              </span>
            </button>
            {submitStatus === 'opened' && (
              <p role="status" className="flex items-start gap-2 text-sm text-emerald-700">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
                WhatsApp se abrió en otra pestaña. Revisá y enviá tu mensaje desde allí.
              </p>
            )}
            {submitStatus === 'blocked' && (
              <p role="alert" className="flex flex-wrap items-center gap-2 text-sm text-red-700">
                <CircleAlert className="size-4 shrink-0" aria-hidden />
                No se pudo abrir automáticamente.
                <a
                  href={fallbackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold underline underline-offset-2"
                >
                  Abrir WhatsApp
                </a>
              </p>
            )}
          </div>
        </form>
      </div>
    </section>
  )
}

function Field({
  id,
  label,
  error,
  valid,
  children,
}: {
  id: string
  label: string
  error: string
  valid: boolean
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="eyebrow text-muted-foreground">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-feedback`} role="alert" className="flex items-start gap-1.5 text-xs text-red-700">
          <CircleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        valid && (
          <p id={`${id}-feedback`} className="flex items-center gap-1.5 text-xs text-emerald-700">
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden />
            Correcto
          </p>
        )
      )}
    </div>
  )
}

function validateName(value: string) {
  const name = value.trim()
  if (!name) return 'Ingresá tu nombre y apellido.'
  if (name.length < 2) return 'El nombre debe tener al menos 2 caracteres.'
  return ''
}

function validatePhone(value: string) {
  const phone = value.trim()
  if (!phone) return 'Ingresá un teléfono para que podamos contactarte.'
  if (!/^[0-9\s()+.-]+$/.test(phone)) return 'Usá solo números y símbolos telefónicos habituales.'
  const digits = phone.replace(/\D/g, '')
  if (digits.length < 8 || digits.length > 15) {
    return 'El teléfono debe tener entre 8 y 15 dígitos.'
  }
  return ''
}

function validateLocality(value: string) {
  const locality = value.trim()
  if (locality && locality.length < 2) return 'Ingresá al menos 2 caracteres o dejá el campo vacío.'
  return ''
}

function validationClass(error: string, valid: boolean) {
  if (error) return 'border-red-600 focus:border-red-600'
  if (valid) return 'border-emerald-600 focus:border-emerald-600'
  return ''
}
