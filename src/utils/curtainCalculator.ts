import { CurtainConfiguration, CurtainPriceCalculation } from '@/types/curtain';

export function calculateCurtainPrice(
  config: CurtainConfiguration,
  baseUnitPrice: number
): CurtainPriceCalculation {
  const { curtainType, width, height } = config;
  const breakdown: CurtainPriceCalculation['breakdown'] = [];

  let calculatedM2 = 0;
  let fabricUsageMeters = 0;
  let rawPrice = 0;
  let optionsPrice = 0;

  switch (curtainType) {
    case 'tul': {
      // Pile çarpanı
      let pleatMultiplier = 2.5; // Varsayılan normal pile
      let pleatName = 'Normal Pile (1x2.5 - Tavsiye Edilen)';

      if (config.pleat === 'pilesiz') {
        pleatMultiplier = 1.0;
        pleatName = 'Pilesiz / Düz Dikim (1x1.0)';
      } else if (config.pleat === 'seyrek') {
        pleatMultiplier = 2.0;
        pleatName = 'Seyrek Pile (1x2.0)';
      } else if (config.pleat === 'normal') {
        pleatMultiplier = 2.5;
        pleatName = 'Normal Pile (1x2.5 - Tavsiye Edilen)';
      } else if (config.pleat === 'sik') {
        pleatMultiplier = 3.0;
        pleatName = 'Sık Pile (1x3.0 - Yoğun Dökümlü)';
      } else if (config.pleat === 'amerikan') {
        pleatMultiplier = 4.0;
        pleatName = 'Amerikan Pile (1x4.0 - Otel Standartı)';
      } else if (config.pleat === 's_pile') {
        pleatMultiplier = 4.0;
        pleatName = 'S Pile (1x4.0 - Dalga Döküm)';
      } else if (config.pleat === 'kruvaze') {
        pleatMultiplier = 2.8;
        pleatName = 'Kruvaze Manuel Dikim (1x2.8)';
      } else if (config.pleat === 'kruvaze_mekanizmali') {
        pleatMultiplier = 2.8;
        pleatName = 'Kruvaze Mekanizmalı (1x2.8)';
      }

      fabricUsageMeters = Number(((width / 100) * pleatMultiplier).toFixed(2));
      calculatedM2 = Number(((width * height) / 10000).toFixed(2));
      
      // Temel fiyat = En (metre) * metre tül baz fiyatı * (pile / 2.5)
      rawPrice = Math.round((width / 100) * (pleatMultiplier / 2.5) * baseUnitPrice);

      breakdown.push({
        label: 'Ölçü (En x Boy)',
        value: `${width} cm x ${height} cm`,
      });
      breakdown.push({
        label: 'Pile Modeli',
        value: `${pleatName} (${fabricUsageMeters} m kumaş)`,
      });

      if (config.pleat === 'kruvaze') {
        optionsPrice += 250;
        breakdown.push({
          label: 'Kruvaze İp & Dikiş Kiti',
          value: 'Dahil',
          extraPrice: 250,
        });
      } else if (config.pleat === 'kruvaze_mekanizmali') {
        optionsPrice += 390;
        breakdown.push({
          label: 'Kruvaze Makaralı Mekanizma Kiti',
          value: 'Dahil',
          extraPrice: 390,
        });
      }

      if (config.bottomFinish === 'islemeli') {
        const extra = Math.round((width / 100) * 85);
        optionsPrice += extra;
        breakdown.push({
          label: 'Etek İşlemesi',
          value: 'Bordürlü Nakış Etek',
          extraPrice: extra,
        });
      } else if (config.bottomFinish === 'dantelli') {
        const extra = Math.round((width / 100) * 140);
        optionsPrice += extra;
        breakdown.push({
          label: 'Etek İşlemesi',
          value: 'Fransız Dantel Etek',
          extraPrice: extra,
        });
      } else {
        breakdown.push({
          label: 'Etek Tipi',
          value: 'Orijinal Kurşunlu Etek (Ücretsiz)',
        });
      }
      break;
    }

    case 'stor':
    case 'zebra': {
      const realM2 = (width * height) / 10000;
      // Sektör standardı: Minimum 2.0 m²
      calculatedM2 = Number(Math.max(2.0, realM2).toFixed(2));
      fabricUsageMeters = Number(((width / 100) * (height / 100)).toFixed(2));
      
      rawPrice = Math.round(calculatedM2 * baseUnitPrice);

      breakdown.push({
        label: 'Ölçü (En x Boy)',
        value: `${width} cm x ${height} cm`,
      });
      breakdown.push({
        label: 'Hesaplanan Alan',
        value: realM2 < 2.0 
          ? `${realM2.toFixed(2)} m² (Min. 2.00 m² uygulanır)` 
          : `${calculatedM2} m²`,
      });
      breakdown.push({
        label: 'Mekanizma Yönü',
        value: config.mechanismSide === 'sol' ? 'Sol Zincirli' : 'Sağ Zincirli',
      });

      if (config.caseType === 'aluminyum_kapali_kaset') {
        optionsPrice += 280;
        breakdown.push({
          label: 'Kasa Tipi',
          value: 'Alüminyum Kapalı Kaset Kasa',
          extraPrice: 280,
        });
      } else {
        breakdown.push({
          label: 'Kasa Tipi',
          value: 'Standart Profil Kasa (Dahil)',
        });
      }

      if (config.bottomBar === 'dilimli') {
        optionsPrice += 95;
        breakdown.push({
          label: 'Alt Etek Kesimi',
          value: 'Dilimli Lazer Kesim Etek',
          extraPrice: 95,
        });
      } else if (config.bottomBar === 'boncuklu_sacakli') {
        optionsPrice += 160;
        breakdown.push({
          label: 'Alt Etek Kesimi',
          value: 'Kristal Boncuklu Saçak',
          extraPrice: 160,
        });
      }

      breakdown.push({
        label: 'Montaj Aparatı',
        value: 'Korniş Kolay Montaj Aparatı (Ücretsiz Hediye)',
      });
      break;
    }

    case 'fon': {
      const isPair = config.wing === 'cift_kanat';
      const wingCount = isPair ? 2 : 1;
      const wingWidth = config.wingWidth || config.width || 80;

      // Pile çarpanı
      let pleatMultiplier = 2.5;
      let pleatName = 'Normal Pile (1x2.5 - Tavsiye Edilen)';
      if (config.pleat === 'pilesiz') {
        pleatMultiplier = 1.0;
        pleatName = 'Pilesiz / Düz Dikim (1x1.0)';
      } else if (config.pleat === 'seyrek') {
        pleatMultiplier = 2.0;
        pleatName = 'Seyrek Pile (1x2.0)';
      } else if (config.pleat === 'normal') {
        pleatMultiplier = 2.5;
        pleatName = 'Normal Pile (1x2.5 - Tavsiye Edilen)';
      } else if (config.pleat === 'sik') {
        pleatMultiplier = 3.0;
        pleatName = 'Sık Pile (1x3.0 - Dolgun Pano)';
      } else if (config.pleat === 'amerikan') {
        pleatMultiplier = 4.0;
        pleatName = 'Amerikan Pile (1x4.0 - Lüks Otel Tipi)';
      } else if (config.pleat === 's_pile') {
        pleatMultiplier = 4.0;
        pleatName = 'S Pile (1x4.0 - Modern Dalga)';
      }

      fabricUsageMeters = Number(((wingWidth * wingCount * pleatMultiplier) / 100).toFixed(2));
      calculatedM2 = Number((((wingWidth * wingCount) * height) / 10000).toFixed(2));

      // Standart 80 cm kanat, 1x2.5 pile baz alınarak kanat başına hesaplanır
      const unitPerWing = Math.round(baseUnitPrice * (wingWidth / 80) * (pleatMultiplier / 2.5));
      rawPrice = unitPerWing * wingCount;

      breakdown.push({
        label: 'Kanat Seçimi',
        value: isPair 
          ? 'Çift Kanat (Sağ ve Sol - 2 Adet)' 
          : (config.wing === 'tek_sol' ? 'Tek Kanat (Sol)' : 'Tek Kanat (Sağ)'),
      });
      breakdown.push({
        label: 'Ölçü (Kanat Başı En x Boy)',
        value: `${wingWidth} cm x ${height} cm ${isPair ? '(x2 Kanat)' : ''}`,
      });
      breakdown.push({
        label: 'Pile Modeli',
        value: `${pleatName} (${fabricUsageMeters} m kumaş)`,
      });

      // Nereye Takılacak (Korniş / Rustik)
      if (config.hangingType === 'rustik_halkali') {
        const extra = 90 * wingCount;
        optionsPrice += extra;
        breakdown.push({
          label: 'Montaj Tipi',
          value: `Rustik (Halkalı - ${wingCount} Kanat)`,
          extraPrice: extra,
        });
      } else if (config.hangingType === 'rustik_borulu') {
        const extra = 60 * wingCount;
        optionsPrice += extra;
        breakdown.push({
          label: 'Montaj Tipi',
          value: `Rustik (Boruya Geçmeli / Tünelli - ${wingCount} Kanat)`,
          extraPrice: extra,
        });
      } else {
        breakdown.push({
          label: 'Montaj Tipi',
          value: 'Korniş (Ruletleri Takılı - Ücretsiz)',
        });
      }

      if (config.fonTieBack === 'halat_bracol') {
        const extra = 160 * wingCount;
        optionsPrice += extra;
        breakdown.push({
          label: 'Fon Aksesuarı',
          value: `Lüks İpek Halat Braçol (${wingCount} adet)`,
          extraPrice: extra,
        });
      } else if (config.fonTieBack === 'miknatisli_magnet') {
        const extra = 140 * wingCount;
        optionsPrice += extra;
        breakdown.push({
          label: 'Fon Aksesuarı',
          value: `Manyetik Mıknatıslı Fon Tutucu (${wingCount} adet)`,
          extraPrice: extra,
        });
      } else {
        breakdown.push({
          label: 'Fon Kuşağı',
          value: 'Kendi Kumaşından Kuşak (Dahil)',
        });
      }
      break;
    }

    case 'jaluzi': {
      const realM2 = (width * height) / 10000;
      calculatedM2 = Number(Math.max(1.5, realM2).toFixed(2));
      fabricUsageMeters = calculatedM2;
      rawPrice = Math.round(calculatedM2 * baseUnitPrice);

      breakdown.push({
        label: 'Ölçü (En x Boy)',
        value: `${width} cm x ${height} cm`,
      });
      breakdown.push({
        label: 'Hesaplanan Alan',
        value: realM2 < 1.5 
          ? `${realM2.toFixed(2)} m² (Min. 1.50 m² uygulanır)` 
          : `${calculatedM2} m²`,
      });
      breakdown.push({
        label: 'Slat Genişliği',
        value: config.slatSize || '25mm',
      });

      if (config.tapeType === 'kumaskord') {
        optionsPrice += 190;
        breakdown.push({
          label: 'Şerit Tipi',
          value: 'Dekoratif Kumaş Kord Şerit',
          extraPrice: 190,
        });
      }
      break;
    }

    case 'plise': {
      const realM2 = (width * height) / 10000;
      calculatedM2 = Number(Math.max(1.0, realM2).toFixed(2));
      fabricUsageMeters = calculatedM2;
      rawPrice = Math.round(calculatedM2 * baseUnitPrice);

      breakdown.push({
        label: 'Cam İçi Net Ölçü',
        value: `${width} cm x ${height} cm`,
      });
      breakdown.push({
        label: 'Profil Rengi',
        value: (config.profileColor || 'beyaz').toUpperCase(),
      });

      if (config.profileColor && config.profileColor !== 'beyaz') {
        optionsPrice += 95;
        breakdown.push({
          label: 'Özel Eloksal/Antrasit Profil',
          value: 'Uygulandı',
          extraPrice: 95,
        });
      }
      break;
    }
  }

  const finalPrice = Math.max(0, rawPrice + optionsPrice);

  return {
    baseUnitPrice,
    calculatedM2,
    fabricUsageMeters,
    rawPrice,
    optionsPrice,
    finalPrice,
    breakdown,
  };
}
