export type CurtainType =
  | 'tul'
  | 'stor'
  | 'zebra'
  | 'fon'
  | 'jaluzi'
  | 'plise';

export type PleatType =
  | 'pilesiz'             // 1 x 1.0 (Düz / Pilesiz)
  | 'seyrek'              // 1 x 2.0 (Seyrek Pile)
  | 'normal'              // 1 x 2.5 (Normal Pile - Tavsiye Edilen)
  | 'sik'                 // 1 x 3.0 (Sık Pile - Dökümlü)
  | 'amerikan'            // 1 x 4.0 (Amerikan Pile)
  | 's_pile'              // 1 x 4.0 (S Pile / Dalga Pile)
  | 'kruvaze'             // Kruvaze Dikim (1 x 2.8)
  | 'kruvaze_mekanizmali';// Kruvaze Mekanizmalı

export type HangingType = 'kornis' | 'rustik_halkali' | 'rustik_borulu';

export type MechanismSide = 'sag' | 'sol';

export type CaseType = 'standart_acik' | 'aluminyum_kapali_kaset';

export type BottomBarType = 'duz_cita' | 'dilimli' | 'boncuklu_sacakli';

export type WingType = 'tek_sag' | 'tek_sol' | 'cift_kanat';

export type InstallationType =
  | 'kornise_kolay_montaj'
  | 'tavan_l_ayak'
  | 'duvar_montaj';

export type ProfileColor =
  | 'beyaz'
  | 'antrasit'
  | 'eloksal'
  | 'kahve'
  | 'krem';

export interface CurtainConfiguration {
  curtainType: CurtainType;
  width: number;  // cm (En)
  height: number; // cm (Boy)
  
  // Tül için:
  pleat?: PleatType;
  bottomFinish?: 'kursunlu' | 'islemeli' | 'dantelli';
  
  // Stor / Zebra için:
  mechanismSide?: MechanismSide;
  caseType?: CaseType;
  bottomBar?: BottomBarType;
  installation?: InstallationType;
  
  // Fon için:
  wing?: WingType; // Tek sağ, tek sol, çift kanat
  wingWidth?: number; // Tek kanat eni (cm)
  hangingType?: HangingType; // Korniş, Rustik Halkalı, Rustik Borulu
  fonTieBack?: 'kusak' | 'halat_bracol' | 'miknatisli_magnet';
  
  // Jaluzi için:
  slatSize?: '16mm' | '25mm' | '50mm';
  slatMaterial?: 'aluminyum' | 'ahsap' | 'polywood';
  tapeType?: 'ipli' | 'kumaskord';
  
  // Plise için:
  profileColor?: ProfileColor;
  fabricType?: 'guneslik' | 'blackout_karartma';
  
  // Hesaplanan metrikler
  calculatedM2?: number; // m² (min kurallı)
  fabricUsageMeters?: number; // harcanan kumaş metresi
  customNote?: string; // Müşteri özel montaj/kesim notu
}

export interface CurtainPriceCalculation {
  baseUnitPrice: number; // Metre tül veya m² birim fiyatı
  calculatedM2: number;
  fabricUsageMeters: number;
  rawPrice: number;
  optionsPrice: number;
  finalPrice: number;
  breakdown: {
    label: string;
    value: string;
    extraPrice?: number;
  }[];
}
