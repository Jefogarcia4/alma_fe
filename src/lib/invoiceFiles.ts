import type { InvoiceView } from '@/lib/invoiceContent'

/**
 * Arma el PDF cargando el generador bajo demanda. Todo el peso de @react-pdf/renderer
 * entra aquí, en el primer PDF que se pide, y no en la carga de la tienda.
 */
export async function generateInvoicePdf(view: InvoiceView): Promise<Blob> {
  const { buildInvoicePdf } = await import('@/components/admin/invoice/invoicePdf')
  return buildInvoicePdf(view)
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = fileName
  document.body.append(link)
  link.click()
  link.remove()

  // Se suelta después: algunos navegadores todavía están leyendo el blob tras el clic.
  setTimeout(() => URL.revokeObjectURL(url), 30_000)
}

/**
 * ¿Puede este navegador compartir un archivo con otra app (WhatsApp, correo)? En el
 * teléfono casi siempre; en el escritorio casi nunca, y ahí basta con descargar.
 */
export function canShareFiles(): boolean {
  if (typeof navigator === 'undefined' || !navigator.canShare) {
    return false
  }

  const probe = new File([''], 'factura.pdf', { type: 'application/pdf' })
  return navigator.canShare({ files: [probe] })
}

/**
 * Abre el menú de compartir del teléfono con el PDF adjunto. Hay que llamarlo dentro del
 * clic y con el PDF ya generado: si se genera dentro, el navegador puede dar por perdido
 * el gesto del usuario y negarse a abrir el menú.
 */
export async function shareInvoicePdf(blob: Blob, fileName: string, text: string): Promise<void> {
  const file = new File([blob], fileName, { type: 'application/pdf' })

  try {
    await navigator.share({ files: [file], title: fileName, text })
  } catch (error) {
    // Cerrar el menú sin elegir app no es un error que haya que mostrar.
    if (error instanceof DOMException && error.name === 'AbortError') {
      return
    }

    throw error
  }
}
