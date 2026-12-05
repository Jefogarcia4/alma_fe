import { useMutation } from '@tanstack/react-query'
import { CheckCircle2, FileText, Mail, Zap } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getErrorMessage } from '@/api/client'
import { customerRegistrationApi } from '@/api/endpoints'
import type { CustomerRegistrationReceipt } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { Input } from '@/components/ui/Field'
import { InlineAlert } from '@/components/ui/Feedback'
import { looksLikeEmail } from '@/lib/invoiceContent'
import { whatsapp } from '@/lib/social'

interface RegisterForm {
  name: string
  documentNumber: string
  phone: string
  email: string
  accepts: boolean
  /** Campo trampa: invisible para las personas, los bots lo llenan. */
  website: string
}

type FormErrors = Partial<Record<'name' | 'phone' | 'email' | 'accepts', string>>

const emptyForm: RegisterForm = { name: '', documentNumber: '', phone: '', email: '', accepts: false, website: '' }

const benefits = [
  {
    Icon: Zap,
    title: 'Compras más ágiles',
    body: 'Cuando vengas, solo dinos tu nombre o tu cédula: tus datos ya están.',
  },
  {
    Icon: Mail,
    title: 'Tu comprobante al correo',
    body: 'Cada compra te llega en PDF para que lleves la cuenta de lo que llevas.',
  },
  {
    Icon: FileText,
    title: 'Seguimiento de tus pedidos',
    body: 'Con el número de tu comprobante te ayudamos con cualquier pedido.',
  },
]

/**
 * Registro de clientes al que se llega por el enlace o el QR que comparte la tienda.
 * Así, cuando la persona llega a comprar, su ficha ya existe y facturar es buscarla.
 */
export function RegisterPage() {
  const [form, setForm] = useState<RegisterForm>(emptyForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [receipt, setReceipt] = useState<CustomerRegistrationReceipt | null>(null)

  const mutation = useMutation({
    mutationFn: customerRegistrationApi.register,
    onSuccess: (result) => {
      setReceipt(result)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
  })

  function setField<K extends keyof RegisterForm>(key: K, value: RegisterForm[K]) {
    setForm((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => ({ ...previous, [key]: undefined }))
  }

  /** Responde al instante; el servidor lo vuelve a validar todo. */
  function validate(): boolean {
    const next: FormErrors = {}

    if (!form.name.trim()) next.name = 'Escribe tu nombre o el de tu negocio.'
    if (!form.phone.trim()) next.phone = 'Déjanos tu WhatsApp para poder escribirte.'
    else if (form.phone.replace(/\D/g, '').length < 7) next.phone = 'Revisa el número: le faltan dígitos.'
    if (form.email.trim() && !looksLikeEmail(form.email)) next.email = 'Ese correo no parece válido.'
    if (!form.accepts) next.accepts = 'Para registrarte necesitamos tu autorización.'

    setErrors(next)
    return Object.keys(next).length === 0
  }

  function submit(event: FormEvent) {
    event.preventDefault()

    if (!validate()) {
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    mutation.mutate({
      name: form.name.trim(),
      documentNumber: form.documentNumber.trim() || null,
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      acceptsDataPolicy: form.accepts,
      website: form.website || null,
    })
  }

  if (receipt) {
    return <RegisterDone name={receipt.name} />
  }

  return (
    <>
      {/* Banda a sangre: la página arranca en color, sin espacio muerto bajo la cabecera. */}
      <section className="bg-ink-900 text-cream-100">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-10 lg:py-16">
          <p className="eyebrow mb-4 text-blush-200">Clientes Alma</p>
          <h1 className="max-w-2xl text-4xl text-cream-50 sm:text-5xl">
            Regístrate una vez y <span className="italic text-blush-200">compra más rápido</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-300">
            Déjanos tus datos ahora y, cuando vengas por tus productos, tu comprobante sale en un minuto.
          </p>

          <dl className="mt-10 grid gap-7 sm:grid-cols-3">
            {benefits.map(({ Icon, title, body }) => (
              <div key={title}>
                <dt className="flex items-center gap-2.5 text-cream-50">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-cream-50/10 text-blush-200">
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="font-semibold">{title}</span>
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-cream-400">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <form
          onSubmit={submit}
          noValidate
          className="space-y-5 rounded-[1.5rem] border border-ink-800/10 bg-cream-50 p-6 sm:p-8"
        >
          <div>
            <h2 className="text-2xl">Tus datos</h2>
            <p className="mt-1 text-sm text-ink-500">Solo los usamos para tus compras. No se publican en ningún sitio.</p>
          </div>

          {mutation.isError && (
            <InlineAlert>{getErrorMessage(mutation.error, 'No pudimos registrarte. Inténtalo de nuevo.')}</InlineAlert>
          )}

          <Input
            label="Nombre o negocio"
            value={form.name}
            onChange={(e) => setField('name', e.target.value)}
            error={errors.name}
            autoComplete="name"
            maxLength={120}
            required
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Input
              label="WhatsApp"
              type="tel"
              value={form.phone}
              onChange={(e) => setField('phone', e.target.value)}
              error={errors.phone}
              placeholder="300 123 4567"
              autoComplete="tel"
              maxLength={30}
              required
            />
            <Input
              label="Cédula o NIT (opcional)"
              value={form.documentNumber}
              onChange={(e) => setField('documentNumber', e.target.value)}
              inputMode="numeric"
              autoComplete="off"
              maxLength={20}
              hint="Con o sin puntos."
            />
          </div>

          <Input
            label="Correo (opcional)"
            type="email"
            inputMode="email"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            error={errors.email}
            placeholder="tucorreo@gmail.com"
            autoComplete="email"
            maxLength={200}
            hint="Ahí te llegan tus comprobantes."
          />

          {/* Trampa para bots: fuera de la vista y del orden de tabulación. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
            <label>
              Sitio web
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setField('website', e.target.value)}
              />
            </label>
          </div>

          <div>
            <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink-700">
              <input
                type="checkbox"
                checked={form.accepts}
                onChange={(e) => setField('accepts', e.target.checked)}
                aria-invalid={errors.accepts ? true : undefined}
                className="mt-1 size-4 shrink-0 accent-ink-900"
              />
              <span>
                Autorizo a Alma Ropa con Historia a guardar mis datos para registrar mis compras, enviarme mis
                comprobantes y contactarme sobre mis pedidos. Puedo pedir que los corrijan o los borren cuando quiera
                escribiendo al WhatsApp {whatsapp.display}.
              </span>
            </label>
            {errors.accepts && (
              <p className="mt-1.5 pl-7 text-xs text-blush-700" role="alert">
                {errors.accepts}
              </p>
            )}
          </div>

          <Button type="submit" size="lg" className="w-full" isLoading={mutation.isPending}>
            Registrarme
          </Button>
        </form>
      </div>
    </>
  )
}

/** Pantalla de gracias. Reemplaza al formulario para que no se envíe dos veces. */
function RegisterDone({ name }: { name: string }) {
  const firstName = name.split(/\s+/)[0]

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-[1.5rem] border border-sage-300 bg-sage-100 px-7 py-12 text-center sm:px-12">
        <div className="mx-auto mb-6 flex size-14 items-center justify-center rounded-full bg-sage-500 text-cream-50">
          <CheckCircle2 className="size-7" aria-hidden />
        </div>

        <p className="eyebrow mb-3 text-sage-700">Registro listo</p>
        <h1 className="text-4xl">¡Gracias, {firstName}!</h1>

        <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-ink-600">
          Tus datos quedaron guardados. Cuando vengas a comprar, dinos tu nombre o tu cédula y tu comprobante sale en
          un minuto.
        </p>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/catalogo" className={buttonStyles('primary', 'md')}>
            Ver el catálogo
          </Link>
          <a href={whatsapp.href} target="_blank" rel="noreferrer" className={buttonStyles('secondary', 'md')}>
            Escríbenos por WhatsApp
          </a>
        </div>
      </div>
    </div>
  )
}
