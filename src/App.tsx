import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AboutPage } from '@/pages/AboutPage'
import { CatalogPage } from '@/pages/CatalogPage'
import { CheckoutPage } from '@/pages/CheckoutPage'
import { GarmentDetailPage } from '@/pages/GarmentDetailPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { OrderConfirmedPage } from '@/pages/OrderConfirmedPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { SellPage } from '@/pages/SellPage'
import { TrackOrderPage } from '@/pages/TrackOrderPage'
import { AdminCounterSalesPage } from '@/pages/admin/AdminCounterSalesPage'
import { AdminCustomersPage } from '@/pages/admin/AdminCustomersPage'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminGarmentFormPage } from '@/pages/admin/AdminGarmentFormPage'
import { AdminGarmentsPage } from '@/pages/admin/AdminGarmentsPage'
import { AdminInvoiceDetailPage } from '@/pages/admin/AdminInvoiceDetailPage'
import { AdminInvoiceFormPage } from '@/pages/admin/AdminInvoiceFormPage'
import { AdminInvoicesPage } from '@/pages/admin/AdminInvoicesPage'
import { AdminLocalInventoryPage } from '@/pages/admin/AdminLocalInventoryPage'
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage'
import { AdminOrdersPage } from '@/pages/admin/AdminOrdersPage'
import { AdminSellPage } from '@/pages/admin/AdminSellPage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,

      // Un 4xx no se arregla reintentando; sólo se reintentan fallos de red o 5xx.
      retry: (failureCount, error) => {
        const status = (error as { response?: { status?: number } })?.response?.status
        if (status && status >= 400 && status < 500) return false
        return failureCount < 2
      },
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="catalogo" element={<CatalogPage />} />
            <Route path="prenda/:slug" element={<GarmentDetailPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="vende" element={<SellPage />} />
            <Route path="pedido" element={<TrackOrderPage />} />
            <Route path="pedido/confirmado/:orderNumber" element={<OrderConfirmedPage />} />
            <Route path="nosotras" element={<AboutPage />} />
            <Route path="registro" element={<RegisterPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route path="/admin/login" element={<AdminLoginPage />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="prendas" element={<AdminGarmentsPage />} />
            <Route path="prendas/nueva" element={<AdminGarmentFormPage />} />
            <Route path="prendas/:id" element={<AdminGarmentFormPage />} />
            <Route path="pedidos" element={<AdminOrdersPage />} />
            <Route path="ventas" element={<AdminSellPage />} />
            <Route path="local" element={<AdminCounterSalesPage />} />
            <Route path="local/inventario" element={<AdminLocalInventoryPage />} />
            <Route path="facturacion" element={<AdminInvoicesPage />} />
            <Route path="facturacion/nueva" element={<AdminInvoiceFormPage />} />
            <Route path="facturacion/:id" element={<AdminInvoiceDetailPage />} />
            <Route path="clientes" element={<AdminCustomersPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
