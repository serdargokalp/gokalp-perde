import { Product } from '@/types';

export const PRODUCTS: Product[] = [
  {
    id: 'prod-tul-01',
    slug: 'keten-dokulu-duz-tul-perde-utu-istemez',
    name: {
      tr: 'Yeni Sezon Örme Tül Perde (Ütü İstemez)',
      en: 'Knitted Sheer Curtain (Non-Iron)',
    },
    subtitle: {
      tr: 'Yumuşak dökümlü keten doku, gün ışığını süzen zarif görünüm',
      en: 'Soft draped linen touch, delicate daylight filtering',
    },
    category: 'tul-perdeler',
    curtainType: 'tul',
    price: 185, // Metre tül birim fiyatı
    originalPrice: 280,
    currency: 'TL',
    colors: ['Kırık Beyaz', 'Kar Beyazı', 'Vizon Krem', 'Açık Gri'],
    images: [
      '/images/perde/tul-1.jpg',
      '/images/perde/tul-2.jpg',
      '/images/perde/tul-3.jpg',
    ],
    material: {
      tr: '%100 Birinci Sınıf İthal Keten Dokulu İplik',
      en: '100% Premium Imported Linen-Textured Yarn',
    },
    careInstructions: {
      tr: '30°C hassas yıkama, 400 devir sıkma. Nemli şekilde kornişe asıldığında ütü istemez.',
      en: 'Gentle wash at 30°C, 400 RPM spin. Hang damp on curtain rail for crease-free look.',
    },
    lightTransmission: {
      tr: '%65 Işık Geçirgen (Yumuşak Doğal Işık Yayılımı)',
      en: '65% Light Permeable (Soft Natural Light Glow)',
    },
    description: {
      tr: 'Gökalp Perde atölyesinde özel ölçü dikilen bu tül perde, yüksek gramajlı keten ipliğiyle zengin bir döküme sahiptir. Etek kısmında orijinal ağırlık kurşunu yerleştirilmiş olup dalgalı dökümünü uzun yıllar korur.',
      en: 'Adding freshness and contemporary minimalism to your home, this sheer curtain boasts dense linen yarn for rich drapery. Fitted with lead weights at the hem.',
    },
    features: {
      tr: [
        'Yıkandıktan sonra kesinlikle çekme yapmaz',
        'Nemli asıldığında kırışıklıklar kendiliğinden düzelir',
        'İstenilen pile sıklığında (1x2, 1x2.5, 1x3) milimetrik özel dikim',
        'Korniş ruletleri ve montaj stoperleri pakete dahil ve takılıdır',
      ],
      en: [
        'Pre-shrunk fabric guaranteed not to warp',
        'Crease recovery when hung damp',
        'Custom tailored in custom fullness (1x2, 1x2.5, 1x3)',
        'Includes pre-attached rail gliders and stops',
      ],
    },
    defaultConfig: {
      curtainType: 'tul',
      width: 250,
      height: 260,
      pleat: 'normal',
      bottomFinish: 'kursunlu',
    },
    inStock: true,
    isBestSeller: true,
    isNew: false,
    sizes: [1],
    rating: 4.9,
    reviewCount: 148,
  },
  {
    id: 'prod-tul-02',
    slug: 'bambu-zemin-orme-salon-tulu',
    name: {
      tr: 'Bambu Zemin Yeni Sezon Örme Salon Tülü',
      en: 'Bamboo Weave Knitted Salon Sheer Curtain',
    },
    subtitle: {
      tr: 'İpeksi yumuşaklıkta bambu lifleri, yatay fırça çizgi deseni',
      en: 'Silk-like soft bamboo fibers, horizontal subtle brush lines',
    },
    category: 'tul-perdeler',
    curtainType: 'tul',
    price: 220,
    originalPrice: 340,
    currency: 'TL',
    colors: ['Kırık Beyaz', 'Ekru Şampanya'],
    images: [
      '/images/perde/tul-2.jpg',
      '/images/perde/tul-1.jpg',
    ],
    material: {
      tr: 'Doğal Bambu ve Mikro Polyester Karışımı',
      en: 'Natural Bamboo & Micro-Polyester Blend',
    },
    careInstructions: {
      tr: '30°C makinede yıkanabilir. Düşük devirde sıkınız.',
      en: 'Machine washable at 30°C. Low spin recommended.',
    },
    lightTransmission: {
      tr: '%55 Işık Geçirgen',
      en: '55% Light Transmission',
    },
    description: {
      tr: 'Doğal bambu dokusunun verdiği ağırlık ve döküm sayesinde salonlarınıza ferahlık kazandırır. Dışarıdan içerisinin görünmesini engellerken gün ışığından azami derecede faydalanmanızı sağlar.',
      en: 'Provides a luxury feel with its natural weight and hang. Blocks outside view while illuminating the room.',
    },
    features: {
      tr: [
        'Güneş ışınlarına karşı sararmaz ve solmaz',
        'Bambu lifleri sayesinde antialerjik ve toza dayanıklı',
        'Standart kurşunlu etek dikimi',
      ],
      en: [
        'UV-resistant fibers do not yellow',
        'Naturally hypoallergenic and anti-dust',
        'Factory weighted hemline',
      ],
    },
    defaultConfig: {
      curtainType: 'tul',
      width: 300,
      height: 260,
      pleat: 'sik',
      bottomFinish: 'kursunlu',
    },
    inStock: true,
    isBestSeller: true,
    isNew: true,
    sizes: [1],
    rating: 5.0,
    reviewCount: 92,
  },
  {
    id: 'prod-stor-01',
    slug: 'blackout-karartma-termal-stor-perde',
    name: {
      tr: 'Blackout Karartma Termal Stor Perde (%100 Işık Kesici)',
      en: '100% Blackout Thermal Roller Blind',
    },
    subtitle: {
      tr: 'Oda karartma, ısı ve ses yalıtımı sağlayan 3 katmanlı kumaş',
      en: 'Total room darkening, thermal & noise insulation with 3-ply fabric',
    },
    category: 'stor-perdeler',
    curtainType: 'stor',
    price: 320, // m² birim fiyatı
    originalPrice: 480,
    currency: 'TL',
    colors: ['Antrasit Gri', 'Fildişi Beyaz', 'Koyu Lacivert', 'Taş Grisi'],
    images: [
      '/images/perde/stor-1.jpg',
      '/images/perde/tul-1.jpg',
    ],
    material: {
      tr: '3 Katmanlı Termal Arkalıklı Akrilik Kaplama Kumaş',
      en: 'Triple-layer Acrylic Thermal Coated Fabric',
    },
    careInstructions: {
      tr: 'Nemli bir bez veya sünger yardımıyla kolayca silinebilir.',
      en: 'Easily wipe-clean with a damp sponge or cloth.',
    },
    lightTransmission: {
      tr: '%100 Işık Kesici (Tamamen Karanlık Ortam)',
      en: '100% Total Blackout',
    },
    description: {
      tr: 'Yatak odaları, bebek odaları ve ev sinema salonları için ideal çözüm. Yazın güneş ısısını dışarıda tutarak odayı serin, kışın ise sıcak tutarak enerji tasarrufu sağlar. Kornişe kolay montaj mandalları kutuda ücretsiz gönderilir.',
      en: 'Ultimate blackout for bedrooms and media rooms. Reflects summer heat and insulates against winter cold.',
    },
    features: {
      tr: [
        '%100 Işık geçirmezliği test edilmiştir',
        'Paslanmaz alüminyum üst boru ve çelik bilyeli sessiz mekanizma',
        'Kornişe deliksiz takılan kolay montaj aparatı hediye',
        'Kumaş eni kasa eninden 3.5 cm daha dardır',
      ],
      en: [
        'Certified 100% total room blackout',
        'Rust-proof aluminum roller tube & silent mechanism',
        'Toolless snap-on clips for ceiling rails included',
        'Fabric is 3.5 cm narrower than overall casing',
      ],
    },
    defaultConfig: {
      curtainType: 'stor',
      width: 140,
      height: 200,
      mechanismSide: 'sag',
      caseType: 'standart_acik',
      bottomBar: 'duz_cita',
    },
    inStock: true,
    isBestSeller: true,
    isNew: false,
    sizes: [1],
    rating: 4.8,
    reviewCount: 210,
  },
  {
    id: 'prod-zebra-01',
    slug: 'bambu-dokulu-luks-zebra-perde',
    name: {
      tr: 'Bambu Dokulu Kasetli Zebra Perde',
      en: 'Bamboo Weave Cassette Zebra Blind',
    },
    subtitle: {
      tr: 'Gündüz tül, gece stor perde konforu sunan çift katmanlı sistem',
      en: 'Double layer system: sheer daytime views and evening privacy',
    },
    category: 'zebra-perdeler',
    curtainType: 'zebra',
    price: 360, // m² birim fiyatı
    originalPrice: 520,
    currency: 'TL',
    colors: ['Kırık Beyaz', 'Krem Vizon', 'Açık Gri', 'Cappuccino'],
    images: [
      '/images/perde/zebra-1.jpg',
      '/images/perde/stor-1.jpg',
    ],
    material: {
      tr: 'Bambu ve Polyester Sık Dokuma Şeritler',
      en: 'Bamboo and Polyester Alternating Stripes',
    },
    careInstructions: {
      tr: 'Mikrofiber toz alma püskülü veya nemli sabunlu bezle temizlenir.',
      en: 'Wipe with damp cloth or feather duster.',
    },
    lightTransmission: {
      tr: 'Kademeli Işık Kontrolü (%0 - %80)',
      en: 'Gradual Light Regulation (0% - 80%)',
    },
    description: {
      tr: 'Gökalp Perde atölyesinde birinci sınıf mekanizma ile üretilen bu zebra perde, hem tül hem de güneşlik ihtiyacınızı tek bir mekanizmada birleştirir. Şık alüminyum kaset kasa seçeneği kumaş rulosunu tozdan korur.',
      en: 'Combining sheer and solar filtering in one mechanism. Optional cassette box keeps dust off the roll.',
    },
    features: {
      tr: [
        'Kalın ve sık dokuma kumaş şeritleri',
        'Solmaya karşı 5 yıl kumaş garantisi',
        'Kornişe tek tıkla montaj aparatı kutu içerisindedir',
        'Minimum 2 m² sipariş kuralı uygulanır',
      ],
      en: [
        'Dense stripe fabric prevents light leakage',
        '5-year fade resistance guarantee',
        'Tool-free ceiling clip attachments included',
        'Industry-standard 2.0 m² minimum billing applies',
      ],
    },
    defaultConfig: {
      curtainType: 'zebra',
      width: 160,
      height: 200,
      mechanismSide: 'sag',
      caseType: 'aluminyum_kapali_kaset',
      bottomBar: 'duz_cita',
    },
    inStock: true,
    isBestSeller: true,
    isNew: false,
    sizes: [1],
    rating: 4.9,
    reviewCount: 318,
  },
  {
    id: 'prod-fon-01',
    slug: 'jakarli-luks-pano-fon-perde',
    name: {
      tr: 'İtalyan Jakarlı Pano Fon Perde (Amerikan Pile)',
      en: 'Italian Jacquard Luxury Drapery Panel',
    },
    subtitle: {
      tr: 'Ağır dökümlü geometrik jakar deseni, salonunuza zenginlik katar',
      en: 'Substantial drape geometric jacquard pattern, tailored American pleats',
    },
    category: 'fon-perdeler',
    curtainType: 'fon',
    price: 490, // Tek kanat başlangıç fiyatı
    originalPrice: 750,
    currency: 'TL',
    colors: ['Antrasit Gümüş', 'Zümrüt Yeşili', 'Sıcak Vizon', 'Gece Mavisi'],
    images: [
      '/images/perde/fon-1.jpg',
      '/images/perde/tul-1.jpg',
    ],
    material: {
      tr: 'Yüksek Gramajlı Jakar Dokuma Kumaş (380 gr/m²)',
      en: 'Heavyweight Jacquard Fabric (380 gsm)',
    },
    careInstructions: {
      tr: 'Kuru temizleme önerilir veya 30°C narin yıkama.',
      en: 'Dry clean recommended or gentle 30°C wash.',
    },
    lightTransmission: {
      tr: '%85 Işık Kesici Fon Kumaşı',
      en: '85% Light Blocking Drapery',
    },
    description: {
      tr: 'Salon ve oturma odaları için usta ellerde dikilen pano fon perde. Amerikan pile formu bozulmaz ve her zaman kusursuz dalga boyunu muhafaza eder. Çift kanat veya tek kanat seçeneğiyle sipariş verebilirsiniz.',
      en: 'Hand-tailored statement drapes with structured pleats that hold their waveform indefinitely.',
    },
    features: {
      tr: [
        'Tek kanat veya çift kanat (sağ + sol) sipariş imkanı',
        'Kendi kumaşından dikilmiş kuşak hediye',
        'İsteğe bağlı örgülü lüks braçol veya manyetik mıknatıs opsiyonu',
        'Özel dökümlü ekstrafor astar desteği',
      ],
      en: [
        'Single panel or matching pair options',
        'Complimentary fabric tie-backs included',
        'Optional corded tassel or magnetic ties',
        'Reinforced heading tape for neat drape folds',
      ],
    },
    defaultConfig: {
      curtainType: 'fon',
      wing: 'cift_kanat',
      wingWidth: 80,
      height: 260,
      fonTieBack: 'kusak',
    },
    inStock: true,
    isBestSeller: true,
    isNew: true,
    sizes: [1],
    rating: 4.95,
    reviewCount: 76,
  },
  {
    id: 'prod-jaluzi-01',
    slug: 'dogal-mese-ahsap-jaluzi-50mm',
    name: {
      tr: 'Doğal Masif Ahşap Jaluzi (50 mm Geniş Slat)',
      en: 'Natural Solid Wood Venetian Blind (50mm)',
    },
    subtitle: {
      tr: 'Fırınlanmış ıhlamur ve meşe ağacı, geniş kumaş şeritli tasarım',
      en: 'Kiln-dried natural basswood, premium fabric ladder tapes',
    },
    category: 'jaluzi-perdeler',
    curtainType: 'jaluzi',
    price: 680, // m² birim fiyatı
    originalPrice: 950,
    currency: 'TL',
    colors: ['Doğal Meşe', 'Ceviz Kahve', 'Koyu Abanoz', 'Mat Beyaz'],
    images: [
      'https://images.unsplash.com/photo-1507089947368-19c1da9775ae?auto=format&fit=crop&w=1200&q=80',
      '/images/perde/stor-1.jpg',
    ],
    material: {
      tr: 'Fırınlanmış Doğal Masif Ihlamur Ağacı',
      en: 'Kiln-Dried Natural Solid Basswood',
    },
    careInstructions: {
      tr: 'Ahşap temizleyici veya kuru mikrofiber bez ile siliniz.',
      en: 'Wipe with dry microfiber cloth or specialized wood cleaner.',
    },
    lightTransmission: {
      tr: 'Tam Açık / Kademeli Işık / Tam Gizlilik',
      en: 'Full Open / Slanted Tilt / Total Privacy',
    },
    description: {
      tr: 'İskandinav ve modern iç mimarinin vazgeçilmezi olan masif ahşap jaluzi, mekanınıza sıcaklık ve prestij kazandırır. 50 mm geniş slatleri gün ışığını dilediğiniz açıyla içeri alırken geniş kumaş kord şeritleri lüks bir dokunuş sunar.',
      en: 'The definitive architectural treatment in Scandinavian interiors. 50mm solid wood slats with decorative ladder tapes.',
    },
    features: {
      tr: [
        'Eğilme ve neme karşı fırınlanmış masif ahşap gövde',
        'Çocuk emniyetli ip kilit mekanizması',
        'Dekoratif ahşap alınlık (taç) pakete dahildir',
        'Minimum 1.50 m² hesaplama kuralı',
      ],
      en: [
        'Anti-warping kiln-dried wood slats',
        'Child safety cord cleat included',
        'Matching solid wood decorative valance included',
        '1.50 m² minimum surface billing',
      ],
    },
    defaultConfig: {
      curtainType: 'jaluzi',
      width: 120,
      height: 180,
      slatSize: '50mm',
      tapeType: 'kumaskord',
    },
    inStock: true,
    isBestSeller: false,
    isNew: true,
    sizes: [1],
    rating: 4.88,
    reviewCount: 45,
  },
  {
    id: 'prod-plise-01',
    slug: 'cift-yonlu-cam-balkon-plise-perde',
    name: {
      tr: 'Çift Yönlü Cam Balkon & Pimapen Plise Perde',
      en: 'Top-Down Bottom-Up Pleated Blind for Balcony',
    },
    subtitle: {
      tr: 'Cam çıtasına vidalı veya yapıştırmalı, aşağı-yukarı bağımsız hareket',
      en: 'Direct glass-bead screw or tape mount, top-down bottom-up movement',
    },
    category: 'plise-perdeler',
    curtainType: 'plise',
    price: 290, // m² birim fiyatı
    originalPrice: 420,
    currency: 'TL',
    colors: ['Antrasit Gri', 'Kırık Beyaz', 'Açık Bej', 'Güneş Kırıcı Gümüş'],
    images: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
      '/images/perde/stor-1.jpg',
    ],
    material: {
      tr: 'Plise Katlamalı Petek Kumaş ve Ekstrüzyon Alüminyum Profil',
      en: 'Honeycomb Pleated Fabric & Extruded Aluminum Profiles',
    },
    careInstructions: {
      tr: 'Kovada ılık sabunlu suya batırılarak yıkanabilir ve durulanıp asılır.',
      en: 'Washable by dipping into lukewarm soapy water.',
    },
    lightTransmission: {
      tr: '%70 Işık Kırma & UV Filtresi',
      en: '70% Sun Filtration & UV Barrier',
    },
    description: {
      tr: 'Cam balkon kanatlarının katlanmasına engel olmayan ultra ince profil yapısıyla pencerelerinize mükemmel uyum sağlar. Aşağıdan yukarı ve yukarıdan aşağıya istenilen seviyede sabitlenerek alt kattan bakışları engellerken gökyüzünü izlemenize olanak tanır.',
      en: 'Ultra-slim profile lets folding balcony glass panels slide without obstruction. Stop anywhere top or bottom.',
    },
    features: {
      tr: [
        'Katlanır cam balkon sistemleriyle %100 uyumludur',
        'Vidasız yapıştırmalı veya çıtaya vidalı kolay montaj kiti',
        'Güneşe dayanıklı kırılmaz çelik ipli mekanizma',
        'Antrasit ve eloksal alüminyum profil renk seçenekleri',
      ],
      en: [
        '100% compatible with folding glass balconies',
        'Tape adhesive or screw-bead mounting hardware',
        'Steel-core durable tension cords',
        'Anthracite and anodized aluminum profile colors',
      ],
    },
    defaultConfig: {
      curtainType: 'plise',
      width: 60,
      height: 140,
      profileColor: 'antrasit',
      fabricType: 'guneslik',
    },
    inStock: true,
    isBestSeller: true,
    isNew: false,
    sizes: [1],
    rating: 4.92,
    reviewCount: 164,
  },
  {
    id: 'prod-tul-03',
    slug: 'fransiz-dantelli-kruvaze-tul-perde',
    name: {
      tr: 'Kruvaze Mekanizmalı Salon Tül Perde',
      en: 'French Lace Swag Curtains',
    },
    subtitle: {
      tr: 'Sağ ve soldan çekme ipli kruvaze mekanizması, asil saray dökümü',
      en: 'Dual-pull crossover swag mechanism, royal lace detailing',
    },
    category: 'tul-perdeler',
    curtainType: 'tul',
    price: 260,
    originalPrice: 380,
    currency: 'TL',
    colors: ['Kırık Beyaz', 'İnci Beyazı'],
    images: [
      '/images/perde/tul-3.jpg',
      '/images/perde/tul-1.jpg',
    ],
    material: {
      tr: 'Mikro Tül Zemin Üzeri Fransız Kordone Dantel',
      en: 'Micro-Mesh Tulle with French Corded Lace',
    },
    careInstructions: {
      tr: '30°C narin yıkama torbasında yıkanmalıdır.',
      en: 'Wash at 30°C in a gentle laundry net.',
    },
    lightTransmission: {
      tr: '%60 Işık Geçirgen',
      en: '60% Light Permeable',
    },
    description: {
      tr: 'Kruvaze kesimi sayesinde mekanizması çekildiğinde sağ ve sola hilal şeklinde zarifçe toplanır. Eteğindeki el işçiliği güpür dantel salonunuza görkemli bir hava katar.',
      en: 'Crossover swag drapes draw back smoothly to create crescent arches.',
    },
    features: {
      tr: [
        'Kruvaze montaj mekanizması ve ipleri hazır takılı gönderilir',
        'Kornişe tek hamlede takılan rulet sistemi',
        'Özel Fransız kordone dantel bordür',
      ],
      en: [
        'Pre-strung crossover pull cords & mechanism included',
        'Instant ceiling track gliders attached',
        'Hand-finished French corded lace border',
      ],
    },
    defaultConfig: {
      curtainType: 'tul',
      width: 320,
      height: 260,
      pleat: 'kruvaze',
      bottomFinish: 'dantelli',
    },
    inStock: true,
    isBestSeller: false,
    isNew: true,
    sizes: [1],
    rating: 4.97,
    reviewCount: 38,
  },
];

export const initialProducts = PRODUCTS;
