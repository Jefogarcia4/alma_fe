/**
 * PDF del comprobante de venta. Este módulo se carga solo cuando hace falta (import dinámico):
 * @react-pdf/renderer pesa más que todo el resto del panel junto y la tienda no lo usa.
 *
 * El diseño replica <InvoiceSheet />, la vista previa en pantalla, con la paleta y las
 * tipografías de la marca embebidas para que el PDF se vea igual en cualquier teléfono.
 */
import { Document, Font, Image, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer'
import fraunces400 from '@fontsource/fraunces/files/fraunces-latin-400-normal.woff?url'
import fraunces600 from '@fontsource/fraunces/files/fraunces-latin-600-normal.woff?url'
import jakarta400 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff?url'
import jakarta600 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff?url'
import jakarta700 from '@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-700-normal.woff?url'
import seal from '@/assets/alma-seal-invoice.png'
import { amountInWords } from '@/lib/amountInWords'
import { formatDateOnly, formatPrice } from '@/lib/format'
import { invoiceText, type InvoiceView } from '@/lib/invoiceContent'

Font.register({
  family: 'Fraunces',
  fonts: [
    { src: fraunces400, fontWeight: 400 },
    { src: fraunces600, fontWeight: 600 },
  ],
})

Font.register({
  family: 'Jakarta',
  fonts: [
    { src: jakarta400, fontWeight: 400 },
    { src: jakarta600, fontWeight: 600 },
    { src: jakarta700, fontWeight: 700 },
  ],
})

// Sin esto react-pdf parte las palabras con guiones a final de línea: «cos-tales».
Font.registerHyphenationCallback((word) => [word])

// Los mismos tonos que index.css: el PDF no lee variables CSS.
const C = {
  cream50: '#fffdfb',
  cream100: '#faf5f0',
  cream200: '#f3e9e0',
  cream300: '#e6d7c9',
  ink500: '#6d5b4f',
  ink600: '#52433a',
  ink700: '#3a2f28',
  ink900: '#12100e',
  blush100: '#f9e8e6',
  blush300: '#e7bfba',
  blush500: '#b8756c',
  blush600: '#9d5f57',
  blush700: '#7f4b45',
}

const PAD = 40

const s = StyleSheet.create({
  page: {
    fontFamily: 'Jakarta',
    fontSize: 10,
    color: C.ink700,
    backgroundColor: C.cream50,
    paddingBottom: 92,
  },

  // ---- cabecera a sangre
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: C.cream200,
    paddingHorizontal: PAD,
    paddingVertical: 26,
  },
  brand: { flexDirection: 'row', alignItems: 'center' },
  seal: { width: 76, height: 76, marginRight: 14 },
  storeName: { fontFamily: 'Fraunces', fontWeight: 600, fontSize: 28, color: C.ink900, lineHeight: 1 },
  tagline: { fontSize: 7, fontWeight: 700, letterSpacing: 2.2, color: C.ink500, marginTop: 4 },
  storeLine: { fontSize: 8.5, color: C.ink600, marginTop: 8 },
  contact: { fontSize: 8.5, color: C.ink600, marginTop: 2 },
  docBox: { alignItems: 'flex-end' },
  docLabel: { fontSize: 7.5, fontWeight: 700, letterSpacing: 2.2, color: C.blush600 },
  docNumber: { fontFamily: 'Fraunces', fontWeight: 600, fontSize: 19, color: C.ink900, marginTop: 5 },
  docDate: { fontSize: 9, color: C.ink600, marginTop: 4 },
  ribbon: { height: 4, backgroundColor: C.blush500 },

  body: { paddingHorizontal: PAD, paddingTop: 24 },

  // ---- cliente y resumen
  infoRow: { flexDirection: 'row', marginBottom: 22 },
  infoCard: {
    borderWidth: 1,
    borderColor: C.cream300,
    borderRadius: 8,
    padding: 14,
  },
  label: { fontSize: 7, fontWeight: 700, letterSpacing: 1.8, color: C.blush600, marginBottom: 6 },
  customerName: { fontFamily: 'Fraunces', fontWeight: 600, fontSize: 14, color: C.ink900, marginBottom: 4 },
  infoLine: { fontSize: 9, color: C.ink600, marginTop: 2 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 3 },
  summaryKey: { fontSize: 9, color: C.ink500 },
  summaryValue: { fontSize: 9, fontWeight: 600, color: C.ink900 },

  // ---- tabla de lotes
  thead: {
    flexDirection: 'row',
    backgroundColor: C.ink900,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  th: { fontSize: 7.5, fontWeight: 700, letterSpacing: 1.6, color: C.cream100 },
  tr: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: C.cream300,
  },
  trAlt: { backgroundColor: C.cream100 },
  colNum: { width: 26 },
  colDesc: { flex: 1, paddingRight: 12 },
  colAmount: { width: 110, textAlign: 'right' },
  td: { fontSize: 10, color: C.ink700, lineHeight: 1.4 },
  tdNum: { fontSize: 9, color: C.ink500, lineHeight: 1.55 },
  tdAmount: { fontSize: 10, fontWeight: 600, color: C.ink900, lineHeight: 1.4 },

  // ---- total
  totalsRow: { flexDirection: 'row', marginTop: 18, alignItems: 'stretch' },
  words: {
    flex: 1,
    marginRight: 14,
    backgroundColor: C.blush100,
    borderRadius: 8,
    padding: 14,
    justifyContent: 'center',
  },
  wordsText: { fontSize: 9.5, color: C.ink700, lineHeight: 1.45 },
  totalBox: {
    width: 200,
    backgroundColor: C.ink900,
    borderRadius: 8,
    padding: 14,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  totalLabel: { fontSize: 7.5, fontWeight: 700, letterSpacing: 1.8, color: C.blush300 },
  totalValue: { fontFamily: 'Fraunces', fontWeight: 600, fontSize: 22, color: C.cream50, marginTop: 4 },

  notes: { marginTop: 18, borderLeftWidth: 3, borderLeftColor: C.blush500, paddingLeft: 12, paddingVertical: 2 },
  notesText: { fontSize: 9.5, color: C.ink700, lineHeight: 1.45 },

  voidBox: { marginTop: 18, borderWidth: 1, borderColor: C.blush300, backgroundColor: C.blush100, borderRadius: 8, padding: 12 },
  voidText: { fontSize: 9.5, color: C.blush700 },

  watermark: {
    // A lo ancho de la página y centrada: el giro es sobre su centro, así queda en medio.
    position: 'absolute',
    top: 350,
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: 'Fraunces',
    fontWeight: 600,
    fontSize: 100,
    color: C.blush300,
    opacity: 0.4,
    transform: 'rotate(-28deg)',
  },

  // ---- pie fijo en cada página
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: PAD,
    paddingVertical: 18,
    borderTopWidth: 1,
    borderTopColor: C.cream300,
    backgroundColor: C.cream100,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  thanks: { fontFamily: 'Fraunces', fontWeight: 400, fontSize: 13, color: C.ink900 },
  footnote: { fontSize: 7.5, color: C.ink500, marginTop: 3, maxWidth: 340, lineHeight: 1.4 },
  pageNumber: { fontSize: 7.5, color: C.ink500 },
})

// Este módulo solo se carga con import() desde lib/invoiceFiles, así que el aviso de fast
// refresh por exportar algo que no es un componente no aplica.
// oxlint-disable-next-line react/only-export-components
function InvoiceDocument({ view }: { view: InvoiceView }) {
  const voided = view.status === 'Voided'
  const number = view.invoiceNumber ?? 'Borrador'

  return (
    <Document
      title={`${invoiceText.title} ${number}`}
      author={`${invoiceText.storeName} · ${invoiceText.storeTagline}`}
      subject={invoiceText.title}
      language="es-CO"
    >
      <Page size="LETTER" style={s.page}>
        {voided && (
          <Text style={s.watermark} fixed>
            {invoiceText.voided.toUpperCase()}
          </Text>
        )}

        {/* Desde la segunda página el contenido no arranca pegado al borde. */}
        <View fixed render={({ pageNumber }) => (pageNumber > 1 ? <View style={{ height: 36 }} /> : null)} />

        <View style={s.header}>
          <View style={s.brand}>
            <Image src={seal} style={s.seal} />
            <View>
              <Text style={s.storeName}>{invoiceText.storeName}</Text>
              <Text style={s.tagline}>{invoiceText.storeTagline.toUpperCase()}</Text>
              <Text style={s.storeLine}>{invoiceText.storeLine}</Text>
              <Text style={s.contact}>
                {invoiceText.whatsapp} · {invoiceText.instagram}
              </Text>
            </View>
          </View>

          <View style={s.docBox}>
            <Text style={s.docLabel}>{invoiceText.title.toUpperCase()}</Text>
            <Text style={s.docNumber}>{number}</Text>
            <Text style={s.docDate}>{formatDateOnly(view.issuedOn)}</Text>
          </View>
        </View>
        <View style={s.ribbon} />

        <View style={s.body}>
          <View style={s.infoRow}>
            <View style={[s.infoCard, { flex: 1.5, marginRight: 14 }]}>
              <Text style={s.label}>CLIENTE</Text>
              <Text style={s.customerName}>{view.customerName ?? invoiceText.anonymousCustomer}</Text>
              {view.customerDocument && <Text style={s.infoLine}>C.C. / NIT: {view.customerDocument}</Text>}
              {view.customerPhone && <Text style={s.infoLine}>Teléfono: {view.customerPhone}</Text>}
              {view.customerEmail && <Text style={s.infoLine}>Correo: {view.customerEmail}</Text>}
            </View>

            <View style={[s.infoCard, { flex: 1 }]}>
              <Text style={s.label}>RESUMEN</Text>
              <View style={s.summaryRow}>
                <Text style={s.summaryKey}>Fecha de venta</Text>
                <Text style={s.summaryValue}>{formatDateOnly(view.issuedOn)}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryKey}>Lotes</Text>
                <Text style={s.summaryValue}>{view.items.length}</Text>
              </View>
              <View style={s.summaryRow}>
                <Text style={s.summaryKey}>Estado</Text>
                <Text style={[s.summaryValue, voided ? { color: C.blush700 } : {}]}>
                  {voided ? invoiceText.voided : 'Emitido'}
                </Text>
              </View>
            </View>
          </View>

          <View style={s.thead} fixed>
            <Text style={[s.th, s.colNum]}>#</Text>
            <Text style={[s.th, s.colDesc]}>DESCRIPCIÓN DEL LOTE</Text>
            <Text style={[s.th, s.colAmount]}>VALOR</Text>
          </View>

          {view.items.map((item, index) => (
            <View key={index} style={[s.tr, index % 2 === 1 ? s.trAlt : {}]} wrap={false}>
              <Text style={[s.tdNum, s.colNum]}>{String(index + 1).padStart(2, '0')}</Text>
              <Text style={[s.td, s.colDesc]}>{item.description}</Text>
              <Text style={[s.tdAmount, s.colAmount]}>{formatPrice(item.amount)}</Text>
            </View>
          ))}

          <View style={s.totalsRow} wrap={false}>
            <View style={s.words}>
              <Text style={s.label}>SON</Text>
              <Text style={s.wordsText}>{amountInWords(view.total)}</Text>
            </View>
            <View style={s.totalBox}>
              <Text style={s.totalLabel}>TOTAL A PAGAR</Text>
              <Text style={s.totalValue}>{formatPrice(view.total)}</Text>
            </View>
          </View>

          {view.notes && (
            <View style={s.notes} wrap={false}>
              <Text style={s.label}>NOTAS</Text>
              <Text style={s.notesText}>{view.notes}</Text>
            </View>
          )}

          {voided && (
            <View style={s.voidBox} wrap={false}>
              <Text style={s.voidText}>
                {invoiceText.voidedNotice(view.voidReason)}
              </Text>
            </View>
          )}
        </View>

        <View style={s.footer} fixed>
          <View>
            <Text style={s.thanks}>{invoiceText.thanks}</Text>
            <Text style={s.footnote}>{invoiceText.footnote}</Text>
          </View>
          <Text
            style={s.pageNumber}
            render={({ pageNumber, totalPages }) => `${number} · Página ${pageNumber} de ${totalPages}`}
          />
        </View>
      </Page>
    </Document>
  )
}

export function buildInvoicePdf(view: InvoiceView): Promise<Blob> {
  return pdf(<InvoiceDocument view={view} />).toBlob()
}
