/** Contratos del API. Reflejan los DTOs de Alma.Application.Contracts. */

export type GarmentCondition = 'New' | 'Used'

export type GarmentStatus = 'Draft' | 'Available' | 'Reserved' | 'Sold' | 'Archived'

export type OrderStatus = 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled'

export type SizeGroup = 'Clothing' | 'Footwear' | 'OneSize'

export type CatalogSort = 'Newest' | 'PriceAscending' | 'PriceDescending' | 'NameAscending'

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  displayOrder: number
  garmentCount: number
}

export interface Size {
  id: string
  name: string
  slug: string
  group: SizeGroup
  displayOrder: number
}

export interface GarmentPhoto {
  id: string
  url: string
  altText: string | null
  displayOrder: number
  isPrimary: boolean
}

export interface GarmentSummary {
  id: string
  name: string
  slug: string
  price: number
  compareAtPrice: number | null
  condition: GarmentCondition
  status: GarmentStatus
  stockQuantity: number
  categoryName: string
  categorySlug: string
  sizeName: string
  brand: string | null
  color: string | null
  isFeatured: boolean
  primaryPhotoUrl: string | null
}

export interface GarmentDetail {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  compareAtPrice: number | null
  condition: GarmentCondition
  conditionNotes: string | null
  status: GarmentStatus
  stockQuantity: number
  categoryId: string
  categoryName: string
  categorySlug: string
  sizeId: string
  sizeName: string
  brand: string | null
  color: string | null
  material: string | null
  isFeatured: boolean
  publishedAtUtc: string | null
  photos: GarmentPhoto[]
}

export interface CatalogFacets {
  categories: Category[]
  sizes: Size[]
  minPrice: number
  maxPrice: number
}

export interface PagedResult<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPrevious: boolean
  hasNext: boolean
}

export interface CatalogFilters {
  search?: string
  category?: string
  sizes?: string[]
  condition?: GarmentCondition
  minPrice?: number
  maxPrice?: number
  onlyFeatured?: boolean
  onlyAvailable?: boolean
  sort?: CatalogSort
  page?: number
  pageSize?: number
}

export interface ShippingAddress {
  line1: string | null
  line2: string | null
  city: string | null
  state: string | null
  postalCode: string | null
  country: string | null
}

export interface OrderItem {
  id: string
  garmentId: string | null
  garmentName: string
  garmentSize: string | null
  photoUrl: string | null
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: ShippingAddress
  subtotal: number
  shippingCost: number
  total: number
  status: OrderStatus
  notes: string | null
  createdAtUtc: string
  items: OrderItem[]
}

export interface CreateOrderRequest {
  customerName: string
  customerEmail: string
  customerPhone: string
  shippingAddress: ShippingAddress
  items: { garmentId: string; quantity: number }[]
  notes: string | null
}

export interface AuthResponse {
  accessToken: string
  expiresAtUtc: string
  email: string
  displayName: string
  role: string
}

export interface DashboardStats {
  totalGarments: number
  availableGarments: number
  soldGarments: number
  draftGarments: number
  pendingOrders: number
  revenueThisMonth: number
  inventoryValue: number
  pendingSellSubmissions: number
  /** Lo cobrado en el local este mes, aparte de los pedidos de la tienda. */
  counterSalesThisMonth: number
  counterGarmentsThisMonth: number
}

// ------------------------------------------------------- ventas en el local

/**
 * Venta hecha en el mostrador, de ropa que nunca pasó por el catálogo. `soldOn` es un
 * día suelto (AAAA-MM-DD), no un instante: ojo con pasarlo por `new Date()` a secas,
 * que lo interpreta en UTC y lo corre un día. Para pintarlo está `formatDateOnly`.
 */
export interface CounterSale {
  id: string
  saleNumber: string
  counterCategoryId: string
  categoryName: string
  description: string | null
  quantity: number
  unitPrice: number
  total: number
  soldOn: string
  notes: string | null
  createdAtUtc: string
}

export interface CounterSaleRequest {
  counterCategoryId: string
  description: string | null
  quantity: number
  unitPrice: number
  soldOn: string
  notes: string | null
}

/**
 * Fila del inventario del local: un montón de prendas del mismo tipo. Solo cantidad —
 * el precio lo pone cada venta. No tiene nada que ver con las categorías del catálogo
 * web, que viven en `Category`.
 */
export interface CounterCategory {
  id: string
  name: string
  quantity: number
  /** Ventas que ya cuelgan de ella; con alguna, la categoría no se puede borrar. */
  saleCount: number
}

export interface CounterCategoryRequest {
  name: string
  quantity: number
}

export interface CounterSaleDailyPoint {
  date: string
  revenue: number
  garments: number
}

export interface CounterSaleStats {
  revenueToday: number
  garmentsToday: number
  salesToday: number
  revenueThisMonth: number
  garmentsThisMonth: number
  salesThisMonth: number
  averagePricePerGarment: number
  revenuePreviousMonth: number
  /** Los últimos catorce días, con los días sin ventas ya rellenos en cero. */
  dailySeries: CounterSaleDailyPoint[]
}

// -------------------------------------------------------- vender saldos (lotes)

export type SellLotCondition = 'LikeNew' | 'Good' | 'Fair' | 'Mixed'

export type SellLotAudience = 'Women' | 'Men' | 'Kids' | 'Mixed'

export type SellSubmissionStatus = 'Pending' | 'InReview' | 'Accepted' | 'Rejected' | 'Closed'

/** Foto ya subida al servidor pero todavía no enviada con el formulario. */
export interface SellDraftPhoto {
  id: string
  url: string
}

export interface SellPhoto {
  id: string
  url: string
  displayOrder: number
}

export interface SellLotRequest {
  title: string
  description: string | null
  quantity: number
  audience: SellLotAudience
  sizeRange: string | null
  condition: SellLotCondition
  /** Precio por el lote completo, no por prenda. */
  askingPrice: number
  photoIds: string[]
}

export interface CreateSellSubmissionRequest {
  sellerName: string
  sellerEmail: string
  sellerPhone: string
  city: string
  notes: string | null
  lots: SellLotRequest[]
}

export interface SellSubmissionReceipt {
  referenceCode: string
  lotCount: number
  totalGarments: number
  totalAskingPrice: number
  createdAtUtc: string
}

export interface SellLot {
  id: string
  title: string
  description: string | null
  quantity: number
  audience: SellLotAudience
  sizeRange: string | null
  condition: SellLotCondition
  askingPrice: number
  pricePerGarment: number
  photos: SellPhoto[]
}

export interface SellSubmission {
  id: string
  referenceCode: string
  sellerName: string
  sellerEmail: string
  sellerPhone: string
  city: string
  notes: string | null
  status: SellSubmissionStatus
  reviewNotes: string | null
  reviewedAtUtc: string | null
  createdAtUtc: string
  totalGarments: number
  totalAskingPrice: number
  lots: SellLot[]
}

export interface SellSubmissionSummary {
  id: string
  referenceCode: string
  sellerName: string
  sellerEmail: string
  city: string
  status: SellSubmissionStatus
  lotCount: number
  totalGarments: number
  totalAskingPrice: number
  coverPhotoUrl: string | null
  createdAtUtc: string
}

export interface CreateGarmentRequest {
  name: string
  description: string | null
  price: number
  compareAtPrice: number | null
  categoryId: string
  sizeId: string
  condition: GarmentCondition
  conditionNotes: string | null
  brand: string | null
  color: string | null
  material: string | null
  stockQuantity: number
  isFeatured: boolean
}

export interface UpdateGarmentRequest extends CreateGarmentRequest {
  status: GarmentStatus
}

// -------------------------------------------------------- facturación al por mayor

/** Cliente mayorista guardado. Solo el nombre es obligatorio. */
export interface Customer {
  id: string
  name: string
  /** Cédula o NIT ya normalizado por el servidor: sin puntos ni espacios. */
  documentNumber: string | null
  phone: string | null
  /** En minúscula: el servidor lo normaliza para buscarlo igual. */
  email: string | null
  notes: string | null
  /** Facturas vigentes; las anuladas no cuentan. */
  invoiceCount: number
  totalBilled: number
  lastInvoiceOn: string | null
  createdAtUtc: string
  /** `SelfRegistered`: llegó por el enlace o el QR de registro. */
  source: CustomerSource
}

export type CustomerSource = 'Admin' | 'SelfRegistered'

/** Registro público. `website` es el campo trampa: la página nunca lo llena. */
export interface CustomerRegistrationRequest {
  name: string
  documentNumber: string | null
  phone: string
  email: string | null
  acceptsDataPolicy: boolean
  website: string | null
}

/** Igual si ya estaba registrado: el formulario no revela quién es cliente. */
export interface CustomerRegistrationReceipt {
  name: string
}

export interface CustomerRequest {
  name: string
  documentNumber: string | null
  phone: string | null
  email: string | null
  notes: string | null
}

export type InvoiceStatus = 'Issued' | 'Voided'

/** Un lote de la factura: descripción y valor cerrado, sin cantidad × precio. */
export interface InvoiceItem {
  id: string
  description: string
  amount: number
}

/**
 * Factura completa. Los datos del cliente son una copia tomada al emitirla: no cambian
 * aunque luego se edite la ficha. `issuedOn` es un día suelto (AAAA-MM-DD).
 */
export interface Invoice {
  id: string
  invoiceNumber: string
  issuedOn: string
  status: InvoiceStatus
  customerId: string | null
  customerName: string | null
  customerDocument: string | null
  customerPhone: string | null
  customerEmail: string | null
  notes: string | null
  total: number
  items: InvoiceItem[]
  /** Último envío por correo; nulos si nunca se envió. */
  emailedTo: string | null
  emailedAtUtc: string | null
  voidedAtUtc: string | null
  voidReason: string | null
  createdAtUtc: string
}

export interface InvoiceSummary {
  id: string
  invoiceNumber: string
  issuedOn: string
  status: InvoiceStatus
  customerId: string | null
  customerName: string | null
  firstItemDescription: string | null
  itemCount: number
  total: number
}

/**
 * Emisión. Con `customerId` los datos salen de la ficha y los sueltos se ignoran; sin él
 * se imprimen los que vengan y `saveCustomer` crea además la ficha.
 */
export interface CreateInvoiceRequest {
  customerId: string | null
  customerName: string | null
  customerDocument: string | null
  customerPhone: string | null
  customerEmail: string | null
  saveCustomer: boolean
  issuedOn: string
  notes: string | null
  items: { description: string; amount: number }[]
}

/** Respuesta del envío por correo: a quién salió y cuándo. */
export interface InvoiceEmailResult {
  emailedTo: string
  emailedAtUtc: string
}
