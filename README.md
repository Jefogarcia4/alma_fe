# Alma · Frontend

Tienda y panel de administración de **Alma · Ropa con Historia**.
React 19 + TypeScript, Vite, Tailwind v4, TanStack Query, React Router y Zustand.

## Puesta en marcha

```bash
npm install
npm run dev     # http://localhost:5173
```

Necesita el API corriendo en <http://localhost:5080> (ver `../alma_be`).
La URL se configura con `VITE_API_URL` en `.env.development`.

```bash
npm run build    # comprobación de tipos + build de producción
npm run preview  # sirve dist/ en el 4173
npm run lint
```

## Estructura

```text
src/
  api/          Cliente axios, tipos del contrato y funciones por endpoint.
  components/
    brand/      Logotipo y sello circular.
    cart/       Panel lateral del carrito.
    catalog/    Tarjeta de prenda y panel de filtros.
    layout/     Cabecera, pie y layouts público y de administración.
    ui/         Botón, campos de formulario, badges y estados de carga/error.
  pages/        Páginas públicas.
  pages/admin/  Panel de administración.
  stores/       Estado global: carrito y sesión (Zustand).
  lib/          Formato de precios y fechas.
```

## Rutas

| Ruta | Página |
| --- | --- |
| `/` | Portada |
| `/catalogo` | Catálogo con filtros (el estado vive en la URL) |
| `/prenda/:slug` | Ficha de la prenda con galería |
| `/checkout` | Datos de envío y confirmación |
| `/pedido` | Seguimiento del pedido |
| `/pedido/confirmado/:orderNumber` | Confirmación de compra |
| `/nosotras` | Sobre la marca |
| `/admin/login` | Acceso al panel |
| `/admin` | Resumen con métricas |
| `/admin/prendas` · `/admin/prendas/:id` | Inventario y edición con subida de fotos |
| `/admin/pedidos` | Gestión de pedidos |

## Sistema de diseño

La paleta sale directamente del logo y vive en `src/index.css` como tokens `@theme` de
Tailwind v4, así que se usan como utilidades normales (`bg-cream-100`, `text-ink-900`,
`border-blush-300`).

| Familia | Uso | Rango |
| --- | --- | --- |
| `cream` | Fondos. El crema del círculo del logo. | `#fffdfb` → `#d3bfae` |
| `ink` | Textos y superficies oscuras. El marco casi negro. | `#9a8578` → `#12100e` |
| `blush` | Color de marca. La cinta rosa empolvado. | `#fdf5f4` → `#7f4b45` |
| `sage` | Reservado para «segunda mano» y sostenibilidad. Las hojas del logo. | `#eaeee5` → `#55643f` |
| `brass` | Acento discreto en detalles. | `#f2e4cd` → `#735b32` |

Tipografía: **Fraunces** para titulares — serif variable, cálida y con carácter, sin la
fragilidad de una serif fina — y **Plus Jakarta Sans** para el texto, geométrica pero
redondeada y muy legible en cuerpo pequeño. La clase `.eyebrow` reproduce las versalitas
espaciadas de «ROPA CON HISTORIA».

### Contraste

Los tonos de texto están calculados para cumplir **WCAG AA (4.5:1)** sobre el fondo crema,
no elegidos a ojo. Todo lo que sea `ink-500` o más oscuro pasa; `ink-400` es decorativo
(bordes e iconos inactivos) y no debe usarse para texto.

| Uso | Combinación | Ratio |
| --- | --- | --- |
| Texto del cuerpo | `ink-700` sobre `cream-100` | 11.99:1 |
| Texto secundario | `ink-600` sobre `cream-100` | 8.72:1 |
| Texto atenuado / eyebrow | `ink-500` sobre `cream-100` | 5.95:1 |
| Enlaces y acentos | `blush-600` sobre `cream-100` | 4.61:1 |
| Badge «segunda mano» | `sage-700` sobre `sage-100` | 5.44:1 |

Al tocar la paleta hay que rehacer la cuenta: los tonos originales del logo daban 3.95:1
en el texto atenuado y 3.59:1 en los enlaces, por debajo del mínimo.

### Composición de clases

Los componentes usan `cn()` de [`src/lib/cn.ts`](src/lib/cn.ts), que combina `clsx` con
`tailwind-merge`. Es necesario: con `clsx` a secas, pasar `bg-cream-50` a un botón cuyo
estilo base ya trae `bg-ink-900` deja ambas clases en el HTML y gana la que el CSS
coloque después, no la que se pasó.

### Convenciones de interfaz

- **El verde es «usada», el rosa es «nueva».** Se mantiene en toda la tienda para que el
  tipo de prenda se lea sin tener que leer.
- **Los filtros viven en la URL**, así que se pueden compartir y funcionan con el botón
  atrás del navegador.
- **Las prendas vendidas siguen visibles**, atenuadas y con sello, porque en segunda mano
  el catálogo agotado también cuenta la historia de la tienda.
- **Accesibilidad**: enlace para saltar al contenido, foco visible, `aria-label` en los
  controles de icono, `role="alert"` en los errores y respeto a `prefers-reduced-motion`.

## Notas

- El carrito se guarda en `localStorage` (`alma.cart`) y sobrevive al refresco; el panel
  abierto, no.
- La sesión del panel guarda el JWT en `localStorage` y se descarta sola al caducar. Un
  401 limpia la sesión y redirige al login.
- Los precios que se muestran en el checkout son informativos: el importe definitivo lo
  calcula el servidor al confirmar el pedido.
- `react-router-dom` está en 7.18.2. `npm audit` reporta GHSA-qwww-vcr4-c8h2 (alta), que
  afecta sólo al modo RSC — este SPA no lo usa. Bajar a 7.11.0 «arregla» ese aviso pero
  reintroduce un XSS por open redirect que sí aplicaría, así que 7.18.2 es la opción
  correcta hasta que publiquen un parche.
