'use client'

import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useId, useState } from 'react'
import { ArrowUpRight, CheckCircle2, CircleAlert } from 'lucide-react'
import { MODELS, formatPrice, getModelImageForFinish } from '@/lib/models'
import { SITE, whatsappUrl } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Heading } from './heading'
import { FinishColorPicker } from './finish-color-picker'
import { useSelection } from './selection-provider'
import { WhatsAppIcon } from './whatsapp-icon'

const fieldClass =
  'h-14 w-full rounded-xl border border-border bg-background px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary'

type ContactFieldName = 'nombre' | 'telefono' | 'localidad'
type ContactValues = Record<ContactFieldName, string>
type SubmitStatus = 'idle' | 'opened' | 'blocked'

export function ContactSection() {
  const pathname = usePathname()
  const { model, color, setModelId, setColorId } = useSelection()
  const selectionImage = getModelImageForFinish(model, color.id)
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
    <section
      id="contacto"
      data-expand
      className="relative scroll-mt-16 overflow-hidden bg-steel py-16 text-steel-foreground md:scroll-mt-[80px] md:py-24 lg:py-28"
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
        <div className="blob absolute -right-36 top-12 size-80 bg-primary/15 md:size-[28rem]" />
        <div className="blob absolute -bottom-36 -left-32 size-72 bg-sun/10 md:size-96" />
      </div>
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="relative lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Heading className="text-4xl leading-[1.05] sm:text-5xl lg:text-5xl xl:text-6xl">
              Hablemos de tu casa
            </Heading>
            <p data-reveal className="mt-5 max-w-sm text-base leading-relaxed text-steel-muted sm:text-lg">
              Dejanos tus datos y un asesor te contacta.
            </p>

            <div
              data-reveal
              className="mt-8 overflow-hidden rounded-pop border border-steel-border bg-steel-foreground/[0.035] shadow-2xl shadow-black/20 sm:mt-10"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-steel">
                <Image
                  key={selectionImage}
                  src={selectionImage}
                  alt={`Render exterior del modelo ${model.name}`}
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  quality={75}
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-steel/95 via-steel/10 to-steel/20"
                />
                <span className="eyebrow absolute left-4 top-4 rounded-full border border-white/15 bg-steel/75 px-3 py-2 text-steel-foreground backdrop-blur-md sm:left-5 sm:top-5">
                  Tu selección
                </span>
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 sm:inset-x-5 sm:bottom-5">
                  <p
                    className="display min-w-0 text-3xl text-white sm:text-4xl"
                    style={{ fontStretch: '112%' }}
                  >
                    {model.name}
                  </p>
                  <p className="shrink-0 rounded-full bg-steel/75 px-3 py-2 text-right text-xs text-white backdrop-blur-md sm:px-4 sm:text-sm">
                    <span className="block text-[0.6rem] uppercase tracking-wider text-steel-muted sm:text-[0.65rem]">
                      Desde
                    </span>
                    <span className="font-bold">{formatPrice(model.price, model.currency)}</span>
                  </p>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                <dl
                  aria-label="Características del modelo seleccionado"
                  className="grid grid-cols-3 divide-x divide-steel-border overflow-hidden rounded-2xl bg-steel-foreground/[0.06]"
                >
                  <SelectionSpec value={`${model.area} m²`} label="Superficie" />
                  <SelectionSpec
                    value={String(model.bedrooms)}
                    label={model.bedrooms === 1 ? 'Dorm.' : 'Dorms.'}
                  />
                  <SelectionSpec value={String(model.bathrooms)} label={model.bathrooms === 1 ? 'Baño' : 'Baños'} />
                </dl>

                <div className="mt-4 flex min-w-0 items-center justify-between gap-3">
                  <span className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden
                      className="size-5 shrink-0 rounded-full border border-white/30 shadow-sm"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span className="truncate text-sm font-semibold">{color.name}</span>
                  </span>
                  <span className="eyebrow shrink-0 text-steel-muted">Terminación exterior</span>
                </div>

                <a
                  href={pathname === '/' ? '#modelos' : '/#modelos'}
                  className="eyebrow group mt-4 inline-flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-steel-foreground/15 px-4 py-2 text-steel-foreground transition-colors hover:border-primary hover:bg-primary/10 hover:text-primary"
                >
                  Cambiar modelo o color
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-steel-foreground/10 transition-transform duration-300 group-hover:rotate-45">
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>

        <form
          data-reveal
          onSubmit={handleSubmit}
          noValidate
          className="relative flex flex-col gap-6 rounded-pop border border-border bg-card p-5 text-card-foreground shadow-2xl shadow-black/20 sm:p-7 md:gap-7 md:p-9 lg:col-span-7 lg:p-10"
        >
          <div className="border-b border-border pb-5">
            <p className="eyebrow text-primary">Asesoramiento personalizado</p>
            <h2 className="display mt-2 text-2xl leading-tight sm:text-3xl">
              Contanos sobre tu proyecto
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Dejanos tus datos y un asesor te contacta para ayudarte a dar el próximo paso.
            </p>
          </div>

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
              aria-label="Enviar consulta por WhatsApp"
              className="eyebrow group inline-flex min-h-14 w-full items-center justify-between gap-4 rounded-lg bg-primary py-2 pl-5 pr-2 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-foreground hover:text-background active:scale-[0.98] sm:pl-6"
            >
              <span className="flex min-w-0 items-center gap-3 whitespace-nowrap text-[0.65rem] sm:text-xs">
                <WhatsAppIcon className="size-5 shrink-0 text-[#25D366]" />
                Enviar consulta
              </span>
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-background text-foreground transition-transform duration-300 group-hover:rotate-45">
                <ArrowUpRight className="size-5" aria-hidden />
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

function SelectionSpec({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-1.5 py-3 text-center sm:px-2">
      <dt className="eyebrow truncate text-[0.55rem] text-steel-muted sm:text-[0.65rem]">{label}</dt>
      <dd className="display truncate text-sm sm:text-lg">{value}</dd>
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
