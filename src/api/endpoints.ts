import { api } from './client'
import type {
  AuthResponse,
  CounterCategory,
  CounterCategoryRequest,
  CounterSale,
  CounterSaleRequest,
  CounterSaleStats,
  CreateInvoiceRequest,
  Customer,
  CustomerRegistrationReceipt,
  CustomerRegistrationRequest,
  CustomerRequest,
  Invoice,
  InvoiceEmailResult,
  InvoiceSummary,
  CatalogFacets,
  CatalogFilters,
  Category,
  CreateGarmentRequest,
  CreateOrderRequest,
  CreateSellSubmissionRequest,
  DashboardStats,
  GarmentDetail,
  GarmentSummary,
  Order,
  OrderStatus,
  PagedResult,
  SellDraftPhoto,
  SellSubmission,
  SellSubmissionReceipt,
  SellSubmissionStatus,
  SellSubmissionSummary,
  Size,
  UpdateGarmentRequest,
} from './types'

/** Convierte los filtros del front en los query params que espera el API. */
function toQueryParams(filters: CatalogFilters): Record<string, string> {
  const params: Record<string, string> = {}

  if (filters.search) params.search = filters.search
  if (filters.category) params.category = filters.category
  if (filters.sizes?.length) params.sizes = filters.sizes.join(',')
  if (filters.condition) params.condition = filters.condition
  if (filters.minPrice != null) params.minPrice = String(filters.minPrice)
  if (filters.maxPrice != null) params.maxPrice = String(filters.maxPrice)
  if (filters.onlyFeatured) params.onlyFeatured = 'true'
  if (filters.onlyAvailable) params.onlyAvailable = 'true'
  if (filters.sort) params.sort = filters.sort
  if (filters.page) params.page = String(filters.page)
  if (filters.pageSize) params.pageSize = String(filters.pageSize)

  return params
}

export const catalogApi = {
  search: (filters: CatalogFilters) =>
    api
      .get<PagedResult<GarmentSummary>>('/api/catalog/garments', { params: toQueryParams(filters) })
      .then((r) => r.data),

  getBySlug: (slug: string) =>
    api.get<GarmentDetail>(`/api/catalog/garments/${slug}`).then((r) => r.data),

  getRelated: (slug: string, take = 4) =>
    api
      .get<GarmentSummary[]>(`/api/catalog/garments/${slug}/related`, { params: { take } })
      .then((r) => r.data),

  getFeatured: (take = 8) =>
    api.get<GarmentSummary[]>('/api/catalog/featured', { params: { take } }).then((r) => r.data),

  getFacets: () => api.get<CatalogFacets>('/api/catalog/facets').then((r) => r.data),
}

export const orderApi = {
  create: (payload: CreateOrderRequest) =>
    api.post<Order>('/api/orders', payload).then((r) => r.data),

  track: (orderNumber: string, email: string) =>
    api.get<Order>('/api/orders/track', { params: { orderNumber, email } }).then((r) => r.data),
}

export const sellApi = {
  /**
   * Sube las fotos de una prenda antes de enviar el formulario. El servidor devuelve
   * identificadores, no URLs sueltas: son esos ids los que viajan en la solicitud.
   */
  uploadPhotos: (files: File[]) => {
    const form = new FormData()
    files.forEach((file) => form.append('files', file))

    return api
      .post<SellDraftPhoto[]>('/api/sell/photos', form, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  create: (payload: CreateSellSubmissionRequest) =>
    api.post<SellSubmissionReceipt>('/api/sell', payload).then((r) => r.data),
}

/** Registro de clientes desde el enlace o el QR que la tienda les comparte. */
export const customerRegistrationApi = {
  register: (payload: CustomerRegistrationRequest) =>
    api.post<CustomerRegistrationReceipt>('/api/customers/register', payload).then((r) => r.data),
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<AuthResponse>('/api/auth/login', { email, password }).then((r) => r.data),

  me: () => api.get('/api/auth/me').then((r) => r.data),
}

export const adminApi = {
  stats: () => api.get<DashboardStats>('/api/admin/orders/stats').then((r) => r.data),

  listGarments: (filters: CatalogFilters) =>
    api
      .get<PagedResult<GarmentSummary>>('/api/admin/garments', { params: toQueryParams(filters) })
      .then((r) => r.data),

  getGarment: (id: string) =>
    api.get<GarmentDetail>(`/api/admin/garments/${id}`).then((r) => r.data),

  createGarment: (payload: CreateGarmentRequest) =>
    api.post<GarmentDetail>('/api/admin/garments', payload).then((r) => r.data),

  updateGarment: (id: string, payload: UpdateGarmentRequest) =>
    api.put<GarmentDetail>(`/api/admin/garments/${id}`, payload).then((r) => r.data),

  deleteGarment: (id: string) => api.delete(`/api/admin/garments/${id}`).then((r) => r.data),

  uploadPhotos: (id: string, files: File[]) => {
    const form = new FormData()
    files.forEach((file) => form.append('files', file))

    // Content-Type se deja vacío a propósito: axios pone el boundary de multipart.
    return api
      .post<GarmentDetail>(`/api/admin/garments/${id}/photos`, form, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  deletePhoto: (id: string, photoId: string) =>
    api.delete<GarmentDetail>(`/api/admin/garments/${id}/photos/${photoId}`).then((r) => r.data),

  setPrimaryPhoto: (id: string, photoId: string) =>
    api.put<GarmentDetail>(`/api/admin/garments/${id}/photos/${photoId}/primary`).then((r) => r.data),

  listOrders: (params: { status?: OrderStatus; search?: string; page?: number }) =>
    api.get<PagedResult<Order>>('/api/admin/orders', { params }).then((r) => r.data),

  updateOrderStatus: (id: string, status: OrderStatus) =>
    api.put<Order>(`/api/admin/orders/${id}/status`, { status }).then((r) => r.data),

  listSellSubmissions: (params: { status?: SellSubmissionStatus; search?: string; page?: number }) =>
    api.get<PagedResult<SellSubmissionSummary>>('/api/admin/sell', { params }).then((r) => r.data),

  getSellSubmission: (id: string) =>
    api.get<SellSubmission>(`/api/admin/sell/${id}`).then((r) => r.data),

  updateSellSubmissionStatus: (id: string, status: SellSubmissionStatus, reviewNotes: string | null) =>
    api.put<SellSubmission>(`/api/admin/sell/${id}/status`, { status, reviewNotes }).then((r) => r.data),

  deleteSellSubmission: (id: string) => api.delete(`/api/admin/sell/${id}`).then((r) => r.data),

  listCounterSales: (params: { search?: string; from?: string; to?: string; page?: number }) =>
    api.get<PagedResult<CounterSale>>('/api/admin/counter-sales', { params }).then((r) => r.data),

  counterSaleStats: () =>
    api.get<CounterSaleStats>('/api/admin/counter-sales/stats').then((r) => r.data),

  createCounterSale: (payload: CounterSaleRequest) =>
    api.post<CounterSale>('/api/admin/counter-sales', payload).then((r) => r.data),

  updateCounterSale: (id: string, payload: CounterSaleRequest) =>
    api.put<CounterSale>(`/api/admin/counter-sales/${id}`, payload).then((r) => r.data),

  deleteCounterSale: (id: string) =>
    api.delete(`/api/admin/counter-sales/${id}`).then((r) => r.data),

  listCounterCategories: () =>
    api.get<CounterCategory[]>('/api/admin/counter-inventory').then((r) => r.data),

  createCounterCategory: (payload: CounterCategoryRequest) =>
    api.post<CounterCategory>('/api/admin/counter-inventory', payload).then((r) => r.data),

  updateCounterCategory: (id: string, payload: CounterCategoryRequest) =>
    api.put<CounterCategory>(`/api/admin/counter-inventory/${id}`, payload).then((r) => r.data),

  /** Entrada de mercancía: suma unidades a las que ya había. */
  addCounterStock: (id: string, quantity: number) =>
    api
      .post<CounterCategory>(`/api/admin/counter-inventory/${id}/stock`, { quantity })
      .then((r) => r.data),

  deleteCounterCategory: (id: string) =>
    api.delete(`/api/admin/counter-inventory/${id}`).then((r) => r.data),

  listCustomers: (params: { search?: string; page?: number; pageSize?: number }) =>
    api.get<PagedResult<Customer>>('/api/admin/customers', { params }).then((r) => r.data),

  getCustomer: (id: string) => api.get<Customer>(`/api/admin/customers/${id}`).then((r) => r.data),

  createCustomer: (payload: CustomerRequest) =>
    api.post<Customer>('/api/admin/customers', payload).then((r) => r.data),

  updateCustomer: (id: string, payload: CustomerRequest) =>
    api.put<Customer>(`/api/admin/customers/${id}`, payload).then((r) => r.data),

  /** Borra la ficha; sus facturas se conservan con la copia de los datos. */
  deleteCustomer: (id: string) => api.delete(`/api/admin/customers/${id}`).then((r) => r.data),

  listInvoices: (params: { search?: string; customerId?: string; page?: number }) =>
    api.get<PagedResult<InvoiceSummary>>('/api/admin/invoices', { params }).then((r) => r.data),

  getInvoice: (id: string) => api.get<Invoice>(`/api/admin/invoices/${id}`).then((r) => r.data),

  createInvoice: (payload: CreateInvoiceRequest) =>
    api.post<Invoice>('/api/admin/invoices', payload).then((r) => r.data),

  /** Las facturas no se borran: se anulan y quedan en el historial. */
  voidInvoice: (id: string, reason: string | null) =>
    api.post<Invoice>(`/api/admin/invoices/${id}/void`, { reason }).then((r) => r.data),

  /** Sube el PDF que generó el panel y el servidor lo manda con su correo de marca. */
  sendInvoiceEmail: (id: string, pdf: Blob, to: string | null) => {
    const form = new FormData()
    form.append('pdf', pdf, 'comprobante.pdf')
    if (to) form.append('to', to)
    // Content-Type vacío, como en las fotos: con el JSON por defecto axios aplanaría el FormData.
    return api
      .post<InvoiceEmailResult>(`/api/admin/invoices/${id}/email`, form, {
        headers: { 'Content-Type': undefined },
      })
      .then((r) => r.data)
  },

  listCategories: () =>
    api.get<Category[]>('/api/admin/taxonomy/categories').then((r) => r.data),

  listSizes: () => api.get<Size[]>('/api/admin/taxonomy/sizes').then((r) => r.data),
}
