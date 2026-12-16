import type { FinishColor, HouseModel } from './models'

export const SITE = {
  name: 'CONTE Construcción',
  url: 'https://www.conteconstruccion.com.ar',
  whatsapp: '5493516669950',
  whatsappDisplay: '+54 9 3516 66-9950',
  year: 2026,
}

export const NAV = [
  { href: '#modelos', label: 'Modelos' },
  { href: '#incluye', label: '¿Qué incluye?' },
  { href: '#nuestro-sistema', label: 'Nuestro sistema' },
  { href: '#entrega', label: 'Entrega' },
  { href: '#nosotros', label: 'Nosotros' },
] as const

export function whatsappUrl(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`
}

export function developerInquiryUrl() {
  return `https://wa.me/5493546501537?text=${encodeURIComponent('Hola, quiero consultar por este tipo de desarrollo web.')}`
}

export function modelInquiryUrl(
  model: Pick<HouseModel, 'name' | 'area'>,
  color: Pick<FinishColor, 'name'>,
) {
  return whatsappUrl(
    `Hola ${SITE.name}, quiero consultar por el modelo ${model.name} (${model.area} m²) con terminación exterior ${color.name}.`,
  )
}
