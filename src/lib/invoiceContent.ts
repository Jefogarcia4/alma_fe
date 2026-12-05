import type { Invoice, InvoiceStatus } from '@/api/types'
import { socialChannels, whatsapp } from '@/lib/social'

/**
 * Lo que dicen la vista previa de la factura y el PDF. Vive en un solo sitio para que
 * lo que se ve en pantalla y lo que se lleva el cliente no se separen con el tiempo.
 */

/** Lo que pintan la hoja y el PDF. Sin número todavía mientras es un borrador. */
export interface InvoiceView {
  invoiceNumber: string | null
  issuedOn: string
  status: InvoiceStatus
  customerName: string | null
  customerDocument: string | null
  customerPhone: string | null
  customerEmail: string | null
  notes: string | null
  items: { description: string; amount: number }[]
  total: number
  voidReason: string | null
}

export const toInvoiceView = (invoice: Invoice): InvoiceView => ({
  invoiceNumber: invoice.invoiceNumber,
  issuedOn: invoice.issuedOn,
  status: invoice.status,
  customerName: invoice.customerName,
  customerDocument: invoice.customerDocument,
  customerPhone: invoice.customerPhone,
  customerEmail: invoice.customerEmail,
  notes: invoice.notes,
  items: invoice.items,
  total: invoice.total,
  voidReason: invoice.voidReason,
})

export const invoiceText = {
  /**
   * «Comprobante» y no «factura»: no es una factura electrónica DIAN, y llamarla así
   * daría a entender una validez tributaria que no tiene.
   */
  title: 'Comprobante de venta',
  storeName: 'Alma',
  storeTagline: 'Ropa con historia',
  storeLine: 'Estefania Salazar Avendaño',
  whatsapp: `WhatsApp ${whatsapp.display}`,
  instagram: `Instagram ${socialChannels.find((c) => c.id === 'instagram')?.handle ?? ''}`,
  /** Venta sin datos del comprador. */
  anonymousCustomer: 'Consumidor final',
  thanks: 'Gracias por tu compra',
  footnote: 'Conserva este comprobante: con su número te ayudamos a hacer seguimiento de tu pedido.',
  voided: 'Anulado',
  voidedNotice: (reason: string | null) =>
    `Comprobante anulado${reason ? `: ${reason.replace(/[.\s]+$/, '')}` : ''}. No tiene validez como soporte de la venta.`,
}

/**
 * Un correo creíble: algo@dominio.tld. El servidor valida en serio; esto es para avisar
 * mientras se escribe, sin esperar al envío.
 */
export const looksLikeEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

/** «Comprobante ALMA-F-2026-0002 - Marta Gomez.pdf», sin tildes para que no se rompa al compartir. */
export function invoiceFileName(view: InvoiceView): string {
  const customer = view.customerName
    ?.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()

  return `Comprobante ${view.invoiceNumber ?? 'borrador'}${customer ? ` - ${customer}` : ''}.pdf`
}
