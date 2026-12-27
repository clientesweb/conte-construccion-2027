// Fuente única: actualizá MODELS para viviendas y HOME_CONTENT para su presentación en el inicio.
export type HouseModel = {
  id: string
  name: string
  tagline: string
  marketingDescription: string
  area: number
  bedrooms: number
  bathrooms: number
  deliveryDays: number
  /** Precio de referencia en currency. */
  price: number
  currency?: 'ARS' | 'USD'
  image: string
  finishImages?: Record<string, string>
  availableColorIds?: readonly string[]
  gallery: ModelImage[]
  plans: ModelImage[]
  features: string[]
}

export type ModelImage = {
  src: string
  alt: string
}

export const DEFAULT_MODEL_ID = 'modena'

const SUPPORTED_FINISH_COLOR_IDS = [
  'paris-piedra',
  'quiger',
  'arena-india',
  'botas',
  'greige',
  'hojas-otonales',
  'kalua',
  'mosquetero',
  'mostaza-oscura',
  'negro',
  'oso-polar',
] as const

const MODENA_2_FINISH_COLOR_IDS = [
  'paris-piedra',
  'greige',
  'negro',
  'botas',
  'kalua',
  'oso-polar',
  'mosquetero',
  'quiger',
  'hojas-otonales',
  'mostaza-oscura',
] as const

const getModelFinishImages = (
  modelId: string,
  colorIds: readonly string[] = SUPPORTED_FINISH_COLOR_IDS,
): Record<string, string> =>
  Object.fromEntries(
    colorIds.map((colorId) => [
      colorId,
      `/images/model-finishes/${modelId}-${colorId}.webp`,
    ]),
  )

export const MODELS: HouseModel[] = [
  {
    id: 'modena',
    name: 'Modena',
    tagline: 'Diseño compacto · Todo lo esencial, bien resuelto.',
    marketingDescription:
      'Tu primer espacio propio, pensado para aprovechar cada metro. Sus 30 m² integran living-comedor y cocina junto a un dormitorio, en una propuesta práctica para vivir o disfrutar tus escapadas.',
    area: 30,
    bedrooms: 1,
    bathrooms: 1,
    deliveryDays: 25,
    price: 10672200,
    currency: 'ARS',
    image: '/images/models/modena-1.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena'),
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
    tagline: 'Más espacio para crecer · Dos dormitorios.',
    marketingDescription:
      'Un hogar con lugar para compartir y proyectar. En sus 60 m² combina dos dormitorios con living-comedor y cocina integrados, logrando una distribución funcional para la vida cotidiana.',
    area: 60,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 30,
    price: 19990000,
    currency: 'ARS',
    image: '/images/models/modena-2d.jpg',
    availableColorIds: MODENA_2_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-2d', MODENA_2_FINISH_COLOR_IDS),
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
    tagline: 'Amplitud para compartir · 63 m².',
    marketingDescription:
      'Una alternativa cómoda para quienes buscan más espacio sin resignar practicidad. Sus 63 m² y dos dormitorios ofrecen una base versátil para acompañar nuevas etapas y rutinas.',
    area: 63,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 30,
    price: 21950000,
    currency: 'ARS',
    image: '/images/models/modena-3.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-3'),
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-3-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 3',
      },
    ],
    features: ['63 m² de superficie', '2 dormitorios'],
  },
  {
    id: 'modena-4',
    name: 'Modena 4',
    tagline: 'Equilibrio entre amplitud y practicidad · 70 m².',
    marketingDescription:
      'Con 70 m² y dos dormitorios, Modena 4 suma espacio para organizar la vida diaria con comodidad. Una distribución funcional, diseño moderno y opciones para personalizar su terminación exterior.',
    area: 70,
    bedrooms: 2,
    bathrooms: 1,
    deliveryDays: 35,
    price: 24450000,
    currency: 'ARS',
    image: '/images/models/modena-4.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-4'),
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-4-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 4',
      },
    ],
    features: ['70 m² de superficie', '2 dormitorios'],
  },
  {
    id: 'modena-5',
    name: 'Modena 5',
    tagline: 'Tres dormitorios · Espacio para tu familia · 88 m².',
    marketingDescription:
      'Sus 88 m² y tres dormitorios crean un hogar con lugar para cada integrante. Una propuesta práctica para compartir, descansar y disfrutar de una vivienda diseñada alrededor de tu día a día.',
    area: 88,
    bedrooms: 3,
    bathrooms: 1,
    deliveryDays: 40,
    price: 27850000,
    currency: 'ARS',
    image: '/images/models/modena-5.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-5'),
    gallery: [],
    plans: [
      {
        src: '/images/models/modena-5-plan.jpg',
        alt: 'Plano de distribución de la vivienda Modena 5',
      },
    ],
    features: ['88 m² de superficie', '3 dormitorios'],
  },
  {
    id: 'modena-6',
    name: 'Modena 6',
    tagline: '100 m² para vivir con más amplitud.',
    marketingDescription:
      'Más metros para vivir a tu manera. Modena 6 reúne 100 m² y tres dormitorios en una propuesta amplia, pensada para combinar momentos compartidos y espacios propios.',
    area: 100,
    bedrooms: 3,
    bathrooms: 1,
    deliveryDays: 45,
    price: 32150000,
    currency: 'ARS',
    image: '/images/models/modena-6.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-6'),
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
    tagline: 'Tres dormitorios y dos baños · Más comodidad.',
    marketingDescription:
      'La opción más amplia de la línea: 110 m², tres dormitorios y dos baños para que la rutina tenga más comodidad. Un diseño moderno con espacio para compartir y proyectar a largo plazo.',
    area: 110,
    bedrooms: 3,
    bathrooms: 2,
    deliveryDays: 50,
    price: 35050000,
    currency: 'ARS',
    image: '/images/models/modena-7.jpg',
    availableColorIds: SUPPORTED_FINISH_COLOR_IDS,
    finishImages: getModelFinishImages('modena-7'),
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

export const HOME_CONTENT = {
  hero: {
    imageModelId: 'modena-2d',
    headline: ['Tu casa propia', 'en {days} días'],
    pricePrefix: 'Desde',
    modelsAction: 'Ver modelos',
  },
  models: {
    heading: 'Elegí tu modelo',
    featuredModelIds: ['modena-2d', 'modena-4', 'modena-7'],
    featuredHeading: 'Algunos modelos más vendidos',
  },
  about: {
    imageModelId: 'modena',
    heading: 'Construyendo el futuro con innovación',
    imageAlt: 'Vista exterior de la vivienda modelo {name}',
    badge: 'Desde 2010',
    statement: 'Una historia familiar que sigue creciendo.',
  },
  promoBanner: {
    modelId: 'modena',
    desktopImage: '/images/banners/conte-banner-desktop.gif',
    mobileImage: '/images/banners/conte-banner-mobile.gif',
  },
  videoModelId: DEFAULT_MODEL_ID,
  tourModelId: DEFAULT_MODEL_ID,
  socialImageModelId: 'modena-2d',
  ribbonItems: ['Viviendas modernas', 'Construcción en seco', 'Córdoba y toda Argentina'],
} as const

export function getModelById(modelId: string): HouseModel {
  const model = MODELS.find((item) => item.id === modelId)
  if (!model) throw new Error(`Unknown house model "${modelId}".`)
  return model
}

export function getModelImageForFinish(model: HouseModel, colorId: string) {
  return model.finishImages?.[colorId] ?? model.image
}

export const DELIVERY_DAYS_RANGE = {
  min: Math.min(...MODELS.map((model) => model.deliveryDays)),
  max: Math.max(...MODELS.map((model) => model.deliveryDays)),
}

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

export function getColorsForModel(model: Pick<HouseModel, 'availableColorIds'>) {
  if (!model.availableColorIds) return COLORS

  return model.availableColorIds.map((id) => {
    const color = COLORS.find((item) => item.id === id)
    if (!color) throw new Error(`Unknown finish color "${id}" in model configuration.`)
    return color
  })
}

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
