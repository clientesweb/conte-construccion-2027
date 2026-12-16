import type { MetadataRoute } from 'next'
import { SITE } from '@/lib/site'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: 'CONTE',
    description: 'Viviendas modernas y minimalistas de CONTE Construcción.',
    start_url: '/',
    display: 'standalone',
    background_color: '#16191c',
    theme_color: '#fc5801',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  }
}
