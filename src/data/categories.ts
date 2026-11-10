import { Category } from '@/types';

export const CATEGORIES: Category[] = [
  {
    id: 'tul-perdeler',
    slug: 'tul-perdeler',
    curtainType: 'tul',
    name: {
      tr: 'Tül Perdeler',
      en: 'Sheer Curtains',
    },
    description: {
      tr: 'Ütü istemeyen örme tüller, dökümlü keten dokular ve Fransız dantel işçiliği.',
      en: 'Non-iron knitted shears, draping linen textures, and fine lace work.',
    },
    badge: 'En Çok Satan',
    image: '/images/perde/tul-1.jpg',
    isActive: true,
  },
  {
    id: 'stor-perdeler',
    slug: 'stor-perdeler',
    curtainType: 'stor',
    name: {
      tr: 'Stor Perdeler',
      en: 'Roller Blinds',
    },
    description: {
      tr: 'Işık geçirmeyen blackout karartma, screen güneş kırıcı ve lazer kesim modeller.',
      en: 'Blackout light blocking, screen sun-filtering and laser-cut styles.',
    },
    badge: 'Modern Çizgi',
    image: '/images/perde/stor-1.jpg',
    isActive: true,
  },
  {
    id: 'zebra-perdeler',
    slug: 'zebra-perdeler',
    curtainType: 'zebra',
    name: {
      tr: 'Zebra Perdeler',
      en: 'Zebra Blinds',
    },
    description: {
      tr: 'Çift katmanlı ışık kontrolü, doğal bambu dokular ve lüks kapalı kaset kasa.',
      en: 'Dual-layer light control, natural bamboo weaves and luxury cassette frames.',
    },
    badge: 'Pratik Kullanım',
    image: '/images/perde/zebra-1.jpg',
    isActive: true,
  },
  {
    id: 'fon-perdeler',
    slug: 'fon-perdeler',
    curtainType: 'fon',
    name: {
      tr: 'Fon Perdeler',
      en: 'Drapery & Panels',
    },
    description: {
      tr: 'Pano dökümlü Amerikan pile fonlar, lüks jakar ve kadife kumaş koleksiyonu.',
      en: 'American pleat drapery, luxury jacquard and velvet collections.',
    },
    badge: 'Özel Dikim',
    image: '/images/perde/fon-1.jpg',
    isActive: true,
  },
  {
    id: 'jaluzi-perdeler',
    slug: 'jaluzi-perdeler',
    curtainType: 'jaluzi',
    name: {
      tr: 'Jaluzi Modelleri',
      en: 'Venetian Blinds',
    },
    description: {
      tr: 'Doğal ahşap ve fırınlanmış alüminyum slatler ile minimalist mimari şıklık.',
      en: 'Natural wood and oven-cured aluminum slats for minimalist design.',
    },
    badge: 'Mimari Seri',
    image: 'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=800&q=80',
    isActive: true,
  },
  {
    id: 'plise-perdeler',
    slug: 'plise-perdeler',
    curtainType: 'plise',
    name: {
      tr: 'Plise Perdeler (Cam Balkon)',
      en: 'Pleated Blinds',
    },
    description: {
      tr: 'Cam balkonlar ve dar kasalı pencereler için çift yönlü aşağı-yukarı açılır sistem.',
      en: 'Dual-directional top-down bottom-up system for glass balconies and slim windows.',
    },
    badge: 'Cam Balkon Uyumlu',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
    isActive: true,
  },
];

export const initialCategories = CATEGORIES;
