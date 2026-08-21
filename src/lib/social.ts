import { Camera, MessageCircle, Music2, type LucideIcon } from 'lucide-react'

/**
 * Los canales de la tienda en un solo sitio: los usan el botón flotante y el pie.
 *
 * Los iconos son equivalentes genéricos porque lucide dejó de exportar los de marca;
 * lo que identifica cada red es el nombre y el usuario, no el pictograma.
 */
export interface SocialChannel {
  id: string
  label: string
  handle: string
  href: string
  Icon: LucideIcon
}

export const socialChannels: SocialChannel[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    handle: '@alma_ropaconhistoria',
    href: 'https://www.instagram.com/alma_ropaconhistoria',
    Icon: Camera,
  },
  {
    id: 'tiktok',
    label: 'TikTok',
    handle: '@alma.ropa.con.his',
    href: 'https://www.tiktok.com/@alma.ropa.con.his',
    Icon: Music2,
  },
]

/** WhatsApp va aparte: es un canal de contacto, no una cuenta que se siga. */
export const whatsapp = {
  label: 'WhatsApp',
  /** Como se escribe para leerlo; el enlace lleva el indicativo del país. */
  display: '302 290 5655',
  href: 'https://wa.me/573022905655',
  Icon: MessageCircle,
}
