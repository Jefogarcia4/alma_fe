import { useQuery } from '@tanstack/react-query'
import { Check, Copy, Download, MessageCircle, X } from 'lucide-react'
import { useState } from 'react'
import sealUrl from '@/assets/alma-seal-invoice.png'
import { Button } from '@/components/ui/Button'
import { buttonStyles } from '@/components/ui/buttonStyles'
import { InlineAlert } from '@/components/ui/Feedback'
import { downloadBlob } from '@/lib/invoiceFiles'
import { socialChannels, whatsapp } from '@/lib/social'

/** Dirección de la página de registro en el sitio donde está abierto el panel. */
const registrationUrl = () => `${window.location.origin}/registro`

const INK = '#12100e'
const CREAM = '#faf5f0'

const shareMessage = (url: string) =>
  `¡Hola! Regístrate como cliente de Alma y la próxima vez que vengas tu comprobante sale en un minuto: ${url}`

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

/**
 * Tarjeta lista para mandar por WhatsApp o imprimir en el local: logo, invitación, QR y
 * la dirección escrita por si alguien no puede escanear. 1080×1350, el formato vertical
 * que WhatsApp e Instagram muestran sin recortar.
 */
async function buildQrCard(url: string): Promise<Blob> {
  const QRCode = await import('qrcode')
  const width = 1080
  const height = 1350
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  // Las fuentes de la web: sin esperarlas, el canvas pinta con la del sistema.
  await Promise.all([
    document.fonts.load('600 72px Fraunces'),
    document.fonts.load('700 30px "Plus Jakarta Sans"'),
    document.fonts.load('500 30px "Plus Jakarta Sans"'),
  ])

  ctx.fillStyle = CREAM
  ctx.fillRect(0, 0, width, height)

  const seal = await loadImage(sealUrl)
  ctx.drawImage(seal, width / 2 - 95, 70, 190, 190)

  ctx.textAlign = 'center'
  ctx.fillStyle = '#9d5f57'
  ctx.font = '700 26px "Plus Jakarta Sans"'
  ctx.letterSpacing = '6px'
  ctx.fillText('CLIENTES ALMA', width / 2, 320)
  ctx.letterSpacing = '0px'

  ctx.fillStyle = INK
  ctx.font = '600 66px Fraunces'
  ctx.fillText('Regístrate y compra', width / 2, 400)
  ctx.fillText('más rápido', width / 2, 474)

  // Recuadro blanco del QR, con margen propio para que escanee bien sobre el crema.
  const box = 600
  const boxX = (width - box) / 2
  const boxY = 530
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.roundRect(boxX, boxY, box, box, 36)
  ctx.fill()
  ctx.strokeStyle = '#e6d7c9'
  ctx.lineWidth = 3
  ctx.stroke()

  const qr = document.createElement('canvas')
  await QRCode.toCanvas(qr, url, {
    width: box - 80,
    margin: 0,
    errorCorrectionLevel: 'M',
    color: { dark: INK, light: '#ffffff' },
  })
  ctx.drawImage(qr, boxX + 40, boxY + 40)

  ctx.fillStyle = '#3a2f28'
  ctx.font = '500 30px "Plus Jakarta Sans"'
  ctx.fillText('Escanéalo con la cámara de tu celular', width / 2, 1192)

  ctx.fillStyle = '#6d5b4f'
  ctx.font = '500 22px "Plus Jakarta Sans"'
  ctx.fillText(url.replace(/^https?:\/\//, ''), width / 2, 1236)

  const instagram = socialChannels.find((c) => c.id === 'instagram')?.handle ?? ''
  ctx.fillStyle = '#52433a'
  ctx.font = '600 24px "Plus Jakarta Sans"'
  ctx.fillText(`WhatsApp ${whatsapp.display}  ·  Instagram ${instagram}`, width / 2, 1300)

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No se pudo crear la imagen.'))), 'image/png'),
  )
}

/** QR y enlace de registro para que los clientes dejen sus datos antes de venir. */
export function RegistrationQrPanel({ onClose }: { onClose: () => void }) {
  const url = registrationUrl()
  const [copied, setCopied] = useState(false)
  const [downloadError, setDownloadError] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  // La librería del QR se carga solo aquí, no en el resto del panel.
  const qr = useQuery({
    queryKey: ['registration-qr', url],
    queryFn: async () => {
      const QRCode = await import('qrcode')
      return QRCode.toDataURL(url, { width: 480, margin: 0, errorCorrectionLevel: 'M', color: { dark: INK, light: '#ffffff' } })
    },
    staleTime: Infinity,
  })

  const copy = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const download = async () => {
    setDownloading(true)
    setDownloadError(null)
    try {
      downloadBlob(await buildQrCard(url), 'QR registro clientes Alma.png')
    } catch {
      setDownloadError('No se pudo crear la imagen. Inténtalo de nuevo.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <section
      aria-labelledby="registration-qr-title"
      className="relative grid gap-6 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-50 p-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:p-6"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Cerrar el registro con QR"
        className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-cream-200 hover:text-ink-900"
      >
        <X className="size-4" aria-hidden />
      </button>

      <div className="mx-auto w-44 rounded-2xl border border-cream-300 bg-white p-4 sm:mx-0">
        {qr.data ? (
          <img src={qr.data} alt={`Código QR que abre ${url}`} className="aspect-square w-full" />
        ) : (
          <div className="aspect-square animate-pulse rounded-lg bg-cream-200" />
        )}
      </div>

      <div className="min-w-0 space-y-4 sm:pr-8">
        <div>
          <h2 id="registration-qr-title" className="text-2xl">
            Registro de clientes
          </h2>
          <p className="mt-1 text-sm text-ink-600">
            Compártelo para que tus clientes dejen sus datos antes de venir. Cuando lleguen, ya están en esta lista y
            solo los buscas para facturar.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-[var(--radius-card)] border border-ink-800/10 bg-cream-100 py-1.5 pl-4 pr-1.5">
          <span className="min-w-0 flex-1 truncate text-sm text-ink-700">{url.replace(/^https?:\/\//, '')}</span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={copy}
            leftIcon={copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          >
            {copied ? 'Copiado' : 'Copiar'}
          </Button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={download}
            isLoading={downloading}
            leftIcon={<Download className="size-4" aria-hidden />}
          >
            Descargar imagen con QR
          </Button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareMessage(url))}`}
            target="_blank"
            rel="noreferrer"
            className={buttonStyles('secondary')}
          >
            <MessageCircle className="size-4" aria-hidden />
            Enviar por WhatsApp
          </a>
        </div>

        {downloadError && <InlineAlert>{downloadError}</InlineAlert>}
      </div>
    </section>
  )
}
