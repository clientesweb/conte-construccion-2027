export type HouseModel = {
  id: string
  name: string
  tagline: string
  area: number
  bedrooms: number
  bathrooms: number
  deliveryDays: number
  /** Precio de referencia en currency. */
  price: number
  currency?: 'ARS' | 'USD'
  image: string
  gallery: ModelImage[]
  plans: ModelImage[]
  features: string[]
}

export type ModelImage = {
  src: string
  alt: string
}

export const DEFAULT_MODEL_ID = 'modena'

export const MODELS: HouseModel[] = [
  {
    id: 'modena',
    name: 'Modena',
    tagline: 'Compacta, eficiente y lista para habitar.',
    area: 30,
    bedrooms: 1,
    bathrooms: 1,
    deliveryDays: 25,
    price: 10672200,
    currency: 'ARS',
    image: '/images/models/modena-1.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena',
      },
    ],
    features: ['Living-comedor y cocina integrados', 'Ingreso cubierto', 'Ideal primera vivienda o casa de fin de semana'],
  },
  {
    id: 'modena-2d',
    name: 'Modena 2',
    tagline: 'Dos dormitorios y 60 m², con entrega en 30 días.',
    area: 60,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 30,
    price: 16372125,
    currency: 'ARS',
    image: '/images/models/modena-2d.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-2d-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 2',
      },
    ],
    features: ['Living-comedor y cocina integrados', 'Ingreso cubierto', 'Ideal primera vivienda o casa de fin de semana'],
  },
  {
    id: 'modena-3',
    name: 'Modena 3',
    tagline: '64 m², 2 dormitorios y entrega estimada en 30 días.',
    area: 64,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 30,
    price: 17380440,
    currency: 'ARS',
    image: '/images/models/modena-3.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-3-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 3',
      },
    ],
    features: ['64 m² de superficie', '2 dormitorios'],
  },
  {
    id: 'modena-4',
    name: 'Modena 4',
    tagline: '71 m², 2 dormitorios y entrega estimada en 35 días.',
    area: 71,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 35,
    price: 19367618,
    currency: 'ARS',
    image: '/images/models/modena-4.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-4-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 4',
      },
    ],
    features: ['71 m² de superficie', '2 dormitorios'],
  },
  {
    id: 'modena-5',
    name: 'Modena 5',
    tagline: '85 m², 3 dormitorios y entrega estimada en 40 días.',
    area: 85,
    bedrooms: 3,
    bathrooms: 1,
    deliveryDays: 40,
    price: 23030123,
    currency: 'ARS',
    image: '/images/models/modena-5.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-5-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 5',
      },
    ],
    features: ['85 m² de superficie', '3 dormitorios'],
  },
  {
    id: 'modena-6',
    name: 'Modena 6',
    tagline: '100 m², 3 dormitorios y entrega estimada en 45 días.',
    area: 100,
    bedrooms: 3,
    bathrooms: 1,
    deliveryDays: 45,
    price: 27286875,
    currency: 'ARS',
    image: '/images/models/modena-6.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-6-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 6',
      },
    ],
    features: ['100 m² de superficie', '3 dormitorios'],
  },
  {
    id: 'modena-7',
    name: 'Modena 7',
    tagline: '110 m², 3 dormitorios y entrega estimada en 50 días.',
    area: 110,
    bedrooms: 3,
    bathrooms: 2,
    deliveryDays: 50,
    price: 30015563,
    currency: 'ARS',
    image: '/images/models/modena-7.jpg',
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-7-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 7',
      },
    ],
    features: ['110 m² de superficie', '3 dormitorios', '2 baños'],
  },
]

export type FinishColor = { id: string; name: string; hex: string }

export const DEFAULT_FINISH_COLOR_ID = 'silueta'

export const COLORS: FinishColor[] = [
  { id: 'mostaza-oscura', name: 'Mostaza oscura', hex: '#D6BA71' },
  { id: 'hojas-otonales', name: 'Hojas otoñales', hex: '#C1766D' },
  { id: 'quiger', name: 'Quiger', hex: '#C25C66' },
  { id: 'espaguetti', name: 'Espaguetti', hex: '#DED2B8' },
  { id: 'desierto', name: 'Desierto', hex: '#C2B69C' },
  { id: 'mosquetero', name: 'Mosquetero', hex: '#6E6465' },
  { id: 'nube-oscura', name: 'Nube oscura', hex: '#B0A5A9' },
  { id: 'rastrojo', name: 'Rastrojo', hex: '#878277' },
  { id: 'humo-blanco', name: 'Humo blanco', hex: '#DCDFD8' },
  { id: 'silueta', name: 'Silueta', hex: '#C6CBCF' },
  { id: 'fantasma', name: 'Fantasma', hex: '#9CA4A8' },
  { id: 'movidas-nocturnas', name: 'Movidas nocturnas', hex: '#828C8E' },
  { id: 'oso-polar', name: 'Oso polar', hex: '#DFE5E6' },
  { id: 'kalua', name: 'Kalua', hex: '#BCAF95' },
  { id: 'botas', name: 'Botas', hex: '#978980' },
  { id: 'negro', name: 'Negro', hex: '#414850' },
  { id: 'greige', name: 'Greige', hex: '#C2BBB1' },
  { id: 'paris-piedra', name: 'Paris piedra', hex: '#C0C1BC' },
  { id: 'arena-india', name: 'Arena india', hex: '#D4D4CC' },
]

export function formatUSD(value: number) {
  return `USD ${value.toLocaleString('es-AR')}`
}

export function formatPrice(value: number, currency: 'ARS' | 'USD' = 'USD') {
  if (currency === 'ARS') {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(value)
  }

  return formatUSD(value)
}
