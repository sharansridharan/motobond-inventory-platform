export type SeedTapeImageKey =
  | "ds-tissue"
  | "ds-nonwoven"
  | "ds-pet"
  | "ds-acrylic"
  | "ds-highbond"
  | "ds-differential"
  | "mask-crepe"
  | "mask-hightemp"
  | "mask-fineline"
  | "mask-green"
  | "foam-acrylic"
  | "foam-pe"
  | "foam-eva"
  | "foam-epdm"
  | "spec-alufoil"
  | "spec-alufoil-scrim"
  | "spec-kapton"
  | "spec-pvc"
  | "spec-protection"
  | "spec-fleece"
  | "spec-glasscloth"
  | "spec-copper";
export type TapeCategory =
  | "Double-Sided Tapes"
  | "Masking Tapes"
  | "Foam Tapes"
  | "Specialty Tapes";

export type StockStatus = "Healthy" | "Low" | "Critical";

export interface TapeProduct {
  id: string;
  name: string;
  sku: string;
  category: TapeCategory;
  tapeType: string;
  width: string;
  thickness: string;
  brand: string;
  standardLength: string;
  purchasePrice: number;
  sellingPrice: number;
  minimumStockLevel: number;
  rolls: number;
  metres: number;
  unitValue: number;
  minimumMetres: number;
  status: StockStatus;
  imageKey: SeedTapeImageKey;
  application: string;
  adhesiveSystem: string;
  tempResistance: string;
  linerType: string;
}

export interface CategoryMeta {
  number: string;
  category: TapeCategory;
  slug: string;
  description: string;
  heroImage: SeedTapeImageKey;
  highlights: string[];
}

export const CATEGORY_LIST: CategoryMeta[] = [
  {
    number: "01",
    category: "Double-Sided Tapes",
    slug: "double-sided-tapes",
    description:
      "High-strength tissue, PET film, clear acrylic and structural mounting tapes engineered for automotive stickering, emblems, trim and sub-assembly bonding.",
    heroImage: "ds-pet",
    highlights: ["Tier-1 Emblem & Trim", "LSE Plastic Bonding", "Zero-Fogging Cabin Grades"],
  },
  {
    number: "02",
    category: "Masking Tapes",
    slug: "masking-tapes",
    description:
      "Clean-removal crepe paper, high-temperature bake-oven and razor-sharp fine-line vinyl tapes for OEM bodyshops, e-coat and two-tone paint lines.",
    heroImage: "mask-crepe",
    highlights: ["180°C–220°C Oven Cure", "Sharp Two-Tone Lines", "Zero Adhesive Residue"],
  },
  {
    number: "03",
    category: "Foam Tapes",
    slug: "foam-tapes",
    description:
      "Viscoelastic acrylic foam, closed-cell PE, shock-absorbing EVA and EPDM weatherstrip tapes for exterior cladding, NVH dampening and IP67 sealing.",
    heroImage: "foam-acrylic",
    highlights: ["OEM Badge Mounting", "BSR & NVH Dampening", "Weatherproof Sealing"],
  },
  {
    number: "04",
    category: "Specialty Tapes",
    slug: "specialty-tapes",
    description:
      "Aluminium foil heat shields, Kapton polyimide, wire-harness fleece, PVC insulation, glass cloth, copper EMI and transit surface protection films.",
    heroImage: "spec-alufoil",
    highlights: ["EV Battery & Busbar", "Harness Loom Wrapping", "EMI & Thermal Shielding"],
  },
];

type RawSeed = [
  sku: string,
  name: string,
  tapeType: string,
  width: string,
  thickness: string,
  brand: string,
  standardLength: string,
  purchasePrice: number,
  sellingPrice: number,
  rolls: number,
  minimumStockLevel: number,
  imageKey: SeedTapeImageKey,
  application: string,
  adhesiveSystem: string,
  tempResistance: string,
  linerType: string,
];

function computeStatus(metres: number, minimumMetres: number): StockStatus {
  if (metres <= Math.round(minimumMetres * 0.65)) return "Critical";
  if (metres < minimumMetres) return "Low";
  return "Healthy";
}

function parseMetres(lengthStr: string): number {
  const n = Number.parseFloat(lengthStr);
  return Number.isFinite(n) && n > 0 ? n : 50;
}

function buildCategoryProducts(category: TapeCategory, rows: RawSeed[], startIdx: number): TapeProduct[] {
  return rows.map((row, idx) => {
    const [
      sku,
      name,
      tapeType,
      width,
      thickness,
      brand,
      standardLength,
      purchasePrice,
      sellingPrice,
      rolls,
      minimumStockLevel,
      imageKey,
      application,
      adhesiveSystem,
      tempResistance,
      linerType,
    ] = row;
    const rollLength = parseMetres(standardLength);
    const metres = Math.round(rolls * rollLength);
    const minimumMetres = Math.round(minimumStockLevel * rollLength);
    const unitValue = Math.max(12, Math.round(sellingPrice / rollLength));
    return {
      id: `MB-${String(startIdx + idx).padStart(3, "0")}`,
      name,
      sku,
      category,
      tapeType,
      width,
      thickness,
      brand,
      standardLength,
      purchasePrice,
      sellingPrice,
      minimumStockLevel,
      rolls,
      metres,
      unitValue,
      minimumMetres,
      status: computeStatus(metres, minimumMetres),
      imageKey,
      application,
      adhesiveSystem,
      tempResistance,
      linerType,
    };
  });
}

// 1. DOUBLE-SIDED TAPES (60 distinct products, interleaved across Tissue, PET, Acrylic, High-Bond & Differential for visual & catalog diversity)
const doubleSidedSeeds: RawSeed[] = [
  ["MB-DS-101", "Motobond DS-101 Interior Trim Tissue Tape 12mm", "Tissue Double-Sided Tape", "12 mm", "0.12 mm", "Motobond Pro", "50 m", 118, 165, 28, 10, "ds-tissue", "Dashboard switch bezel and interior trim stickering.", "Tackified Solvent Acrylic", "-30°C to +120°C", "White Siliconized Glassine"],
  ["MB-DS-102", "tesa 4965 Red-Liner Automotive Badge PET Tape 12mm", "PET Double-Sided Tape", "12 mm", "0.205 mm", "tesa Industrial", "50 m", 295, 410, 22, 10, "ds-pet", "Exterior ABS badge, nameplate and door applique mounting.", "Tackified Acrylic", "-40°C to +200°C", "Red MOPP Film"],
  ["MB-DS-103", "3M 467MP Transfer Graphic Overlay Acrylic Tape 25mm", "Acrylic Double-Sided Tape", "25 mm", "0.06 mm", "3M Automotive", "55 m", 440, 610, 18, 8, "ds-acrylic", "Instrument cluster graphic overlay and polycarbonate dial bonding.", "200MP High-Performance Acrylic", "-40°C to +204°C", "58# Polycoated Kraft"],
  ["MB-DS-104", "Motobond HB-401 Body Side Moulding High-Bond Tape 15mm", "High-Bond Mounting Tape", "15 mm", "0.80 mm", "Motobond OEM", "33 m", 310, 435, 24, 9, "ds-highbond", "Side body protective moulding and lower door cladding fixation.", "Pure Viscoelastic Acrylic", "-40°C to +160°C", "Orange PE Release Liner"],
  ["MB-DS-105", "Motobond DF-105 Differential Silicone Splicing Tape 24mm", "Differential Double-Sided Tape", "24 mm", "0.14 mm", "Motobond Pro", "50 m", 365, 495, 16, 7, "ds-differential", "Bonding silicone gasket profiles to painted steel door frames.", "Silicone / Acrylic Differential", "-40°C to +180°C", "Sky-Blue Polycoated Paper"],
  ["MB-DS-106", "Nitto EW-514 Acoustic Foam Backing Tissue Tape 25mm", "Tissue Double-Sided Tape", "25 mm", "0.15 mm", "Nitto Denko", "50 m", 240, 335, 19, 8, "ds-nonwoven", "Laminating open-cell acoustic NVH felt inside firewall liners.", "Low-VOC Modified Acrylic", "-30°C to +110°C", "White Kraft Liner"],
  ["MB-DS-107", "Motobond PT-202 Exterior Sticker Mounting PET Tape 19mm", "PET Double-Sided Tape", "19 mm", "0.20 mm", "Motobond OEM", "50 m", 260, 365, 25, 10, "ds-pet", "OEM graphic stripe and dealer monogram mounting on clearcoat.", "High-Shear Acrylic", "-40°C to +160°C", "Red MOPP Film"],
  ["MB-DS-108", "Motobond AC-302 Clear Polycarbonate Lens Acrylic Tape 12mm", "Acrylic Double-Sided Tape", "12 mm", "0.13 mm", "Motobond Pro", "50 m", 215, 298, 20, 8, "ds-acrylic", "Clear lens perimeter sealing on rear combination tail lamps.", "Optical Pure Acrylic", "-40°C to +150°C", "Amber Glassine Paper"],
  ["MB-DS-109", "3M 5952 Heavy-Duty Wheel Arch Flare Mounting Tape 19mm", "High-Bond Mounting Tape", "19 mm", "1.10 mm", "3M Automotive", "33 m", 580, 790, 14, 6, "ds-highbond", "Bonding textured PP/EPDM wheel arch flares without primer.", "Modified Acrylic Foam Core", "-40°C to +150°C", "Red Branded PE Film"],
  ["MB-DS-110", "Avery FT-8306 Door Trim Carpet Tissue Tape 38mm", "Tissue Double-Sided Tape", "38 mm", "0.13 mm", "Avery Dennison", "50 m", 285, 395, 15, 6, "ds-tissue", "Boot carpet and lower door kick-panel felt lamination.", "High-Tack Rubber-Acrylic", "-20°C to +100°C", "White Glassine Paper"],
  ["MB-DS-111", "3M 9088 High-Clarity Decal PET Film Tape 25mm", "PET Double-Sided Tape", "25 mm", "0.21 mm", "3M Automotive", "50 m", 490, 665, 17, 7, "ds-pet", "High-visibility safety warning plates and VIN label attachment.", "Modified Acrylic", "-40°C to +150°C", "White Glassine with Logo"],
  ["MB-DS-112", "tesa 61395 Infotainment Display Frame Acrylic Tape 6mm", "Acrylic Double-Sided Tape", "6 mm", "0.20 mm", "tesa Industrial", "50 m", 230, 325, 26, 10, "ds-acrylic", "Shock-resistant bonding of automotive cockpit touchscreens.", "High-Shock Acrylic", "-40°C to +130°C", "Transparent PET Liner"],
  ["MB-DS-113", "tesa ACXplus 7074 Structural Roof Rail Tape 25mm", "High-Bond Mounting Tape", "25 mm", "1.00 mm", "tesa Industrial", "25 m", 540, 735, 12, 5, "ds-highbond", "Permanent structural attachment of exterior roof rails and fins.", "Viscoelastic Acrylic", "-40°C to +170°C", "Blue Silicone Film"],
  ["MB-DS-114", "Motobond DS-102 Dashboard Lamination Tissue Tape 19mm", "Tissue Double-Sided Tape", "19 mm", "0.12 mm", "Motobond Pro", "50 m", 165, 230, 30, 12, "ds-nonwoven", "Soft-touch leatherette wrapping onto injection-molded IP substrates.", "Modified Acrylic", "-30°C to +120°C", "White Release Paper"],
  ["MB-DS-115", "Nitto 5605 EV Battery Pack Module PET Tape 50mm", "PET Double-Sided Tape", "50 mm", "0.05 mm", "Nitto Denko", "50 m", 520, 715, 11, 5, "ds-pet", "Thin-profile dielectric cell spacer and busbar sleeve bonding.", "UL94 V-0 Flame Acrylic", "-40°C to +160°C", "Clear Polyester Liner"],
  ["MB-DS-116", "Motobond DF-116 Weatherstrip EPDM-to-Metal Differential Tape 15mm", "Differential Double-Sided Tape", "15 mm", "0.16 mm", "Motobond OEM", "50 m", 275, 385, 8, 10, "ds-differential", "Securing extruded EPDM/TPE rubber seals onto painted pillars.", "Rubber / Acrylic Hybrid", "-40°C to +140°C", "Sky-Blue Glassine"],
  ["MB-DS-117", "Avery FT-8392 UV-Stable Exterior Decal Acrylic Tape 50mm", "Acrylic Double-Sided Tape", "50 mm", "0.15 mm", "Avery Dennison", "50 m", 460, 630, 13, 6, "ds-acrylic", "Large-format commercial vehicle fleet branding and reflector mounting.", "UV-Resistant Pure Acrylic", "-40°C to +150°C", "Amber Kraft Glassine"],
  ["MB-DS-118", "Motobond HB-404 Rear Spoiler & Lip High-Bond Tape 12mm", "High-Bond Mounting Tape", "12 mm", "1.10 mm", "Motobond OEM", "33 m", 275, 380, 21, 8, "ds-highbond", "Aerodynamic tailgate lip spoiler and diffuser flange mounting.", "Pure Acrylic Viscoelastic", "-40°C to +160°C", "Orange PE Release Liner"],
  ["MB-DS-119", "tesa 4959 Headliner Bonding Tissue Tape 50mm", "Tissue Double-Sided Tape", "50 mm", "0.10 mm", "tesa Industrial", "50 m", 390, 535, 16, 7, "ds-tissue", "Headliner fabric reinforcement and sun-shade bracket lamination.", "Tackified Acrylic", "-40°C to +140°C", "White Glassine Paper"],
  ["MB-DS-120", "Avery FT-2390 LSE Bumper Fascia PET Tape 15mm", "PET Double-Sided Tape", "15 mm", "0.18 mm", "Avery Dennison", "50 m", 250, 345, 22, 8, "ds-pet", "High peel adhesion on low-surface-energy PP/TPO bumper fascias.", "LSE Modified Acrylic", "-35°C to +140°C", "Red MOPP Film"],
  ["MB-DS-121", "Motobond AC-305 Transparent Chrome Trim Acrylic Tape 19mm", "Acrylic Double-Sided Tape", "19 mm", "0.15 mm", "Motobond Pro", "50 m", 295, 410, 19, 8, "ds-acrylic", "Bonding chrome-plated ABS window beltline trims seamlessly.", "Clear Pure Acrylic", "-40°C to +155°C", "Amber Glassine Paper"],
  ["MB-DS-122", "Lohmann DuploBOND 9821 Grille Surround Mounting Tape 20mm", "High-Bond Mounting Tape", "20 mm", "0.90 mm", "Lohmann Tape", "33 m", 415, 570, 14, 6, "ds-highbond", "Front radiator grille chrome bezel and sensor housing mounting.", "High-Cohesion Acrylic", "-40°C to +165°C", "Red Silicone Liner"],
  ["MB-DS-123", "Motobond DS-106 Nameplate & Decal Tissue Tape 15mm", "Tissue Double-Sided Tape", "15 mm", "0.11 mm", "Motobond Pro", "50 m", 142, 198, 34, 12, "ds-nonwoven", "General-purpose die-cut graphic decals and interior warning tags.", "Hot-Melt / Acrylic Blend", "-20°C to +100°C", "White Kraft Liner"],
  ["MB-DS-124", "Motobond PT-206 Sill Plate & Scuff Guard PET Tape 24mm", "PET Double-Sided Tape", "24 mm", "0.21 mm", "Motobond OEM", "50 m", 320, 445, 20, 8, "ds-pet", "Brushed stainless steel door sill scuff plate permanent mounting.", "High-Shear Solvent Acrylic", "-40°C to +175°C", "Red MOPP Film"],
  ["MB-DS-125", "Nitto HJ-9150W High-Temp Underhood Label Acrylic Tape 24mm", "Acrylic Double-Sided Tape", "24 mm", "0.13 mm", "Nitto Denko", "50 m", 380, 525, 15, 6, "ds-acrylic", "Engine bay fluid specification plate and thermal shield stickering.", "High-Temp Pure Acrylic", "-40°C to +190°C", "White Glassine Paper"],
  ["MB-DS-126", "Avery AFB-6610W White Bumper Sensor Mounting Tape 18mm", "High-Bond Mounting Tape", "18 mm", "1.00 mm", "Avery Dennison", "33 m", 390, 540, 17, 7, "ds-highbond", "Ultrasonic parking sensor bracket bonding inside bumper shells.", "Viscoelastic Acrylic", "-40°C to +160°C", "Red Polyethylene Film"],
  ["MB-DS-127", "Lohmann DuploCOLL 372 Seating Upholstery Tissue Tape 48mm", "Tissue Double-Sided Tape", "48 mm", "0.14 mm", "Lohmann Tape", "50 m", 360, 495, 14, 6, "ds-tissue", "Automotive seat bolster foam-to-leather assembly pre-fixation.", "High-Initial-Tack Acrylic", "-30°C to +120°C", "White Siliconized Paper"],
  ["MB-DS-128", "Lohmann DuploCOLL 9183 Mirror Housing PET Tape 19mm", "PET Double-Sided Tape", "19 mm", "0.22 mm", "Lohmann Tape", "50 m", 305, 420, 18, 7, "ds-pet", "Wing mirror heater pad and blind-spot indicator lens bonding.", "Pure Solvent Acrylic", "-40°C to +180°C", "Red MOPP Film"],
  ["MB-DS-129", "3M 468MP Heavy Metal Nameplate Acrylic Tape 38mm", "Acrylic Double-Sided Tape", "38 mm", "0.13 mm", "3M Automotive", "55 m", 620, 850, 9, 5, "ds-acrylic", "Thick etched chassis rating plates and commercial truck badges.", "200MP High-Performance Acrylic", "-40°C to +204°C", "58# Polycoated Kraft"],
  ["MB-DS-130", "Motobond DF-130 Silicone Keypad & Seal Differential Tape 19mm", "Differential Double-Sided Tape", "19 mm", "0.15 mm", "Motobond Pro", "50 m", 335, 465, 15, 6, "ds-differential", "Silicone rubber button mats bonded to ABS steering wheel bezels.", "Silicone / Acrylic Differential", "-40°C to +185°C", "Blue Fluorosilicone Liner"],
  ["MB-DS-131", "3M 9448A Instrument Cluster Tissue Tape 20mm", "Tissue Double-Sided Tape", "20 mm", "0.15 mm", "3M Automotive", "50 m", 245, 340, 22, 9, "ds-nonwoven", "Cluster bezel dust-seal gaskets and backlit diffuser mounting.", "Medium-Firm Acrylic", "-30°C to +120°C", "Printed White Paper"],
  ["MB-DS-132", "tesa 4970 Thick White PET Trim Tape 30mm", "PET Double-Sided Tape", "30 mm", "0.225 mm", "tesa Industrial", "50 m", 435, 595, 16, 7, "ds-pet", "Gap-filling attachment of textured interior trim moldings.", "High-Tack Acrylic", "-40°C to +160°C", "White Glassine Paper"],
  ["MB-DS-133", "Motobond HB-407 Rocker Panel Cladding High-Bond Tape 24mm", "High-Bond Mounting Tape", "24 mm", "1.20 mm", "Motobond OEM", "33 m", 455, 625, 13, 6, "ds-highbond", "Lower rocker sill cladding bonding resistant to stone chip impact.", "Viscoelastic Acrylic", "-40°C to +160°C", "Orange PE Release Liner"],
  ["MB-DS-134", "Motobond AC-308 Backlit Switch Panel Acrylic Tape 15mm", "Acrylic Double-Sided Tape", "15 mm", "0.10 mm", "Motobond Pro", "50 m", 230, 320, 23, 9, "ds-acrylic", "Center console capacitive switch overlay and HVAC display bonding.", "Low-Haze Optical Acrylic", "-40°C to +145°C", "Amber Glassine Paper"],
  ["MB-DS-135", "Motobond DS-109 Sunvisor Felt Lamination Tissue Tape 30mm", "Tissue Double-Sided Tape", "30 mm", "0.12 mm", "Motobond Pro", "50 m", 215, 298, 20, 8, "ds-tissue", "Sunvisor vanity mirror bezel and fabric edge wrap lamination.", "Low-Odor Acrylic", "-30°C to +115°C", "White Glassine Paper"],
  ["MB-DS-136", "Motobond PT-209 Speedometer Dial Bezel PET Tape 9mm", "PET Double-Sided Tape", "9 mm", "0.18 mm", "Motobond OEM", "50 m", 155, 218, 29, 10, "ds-pet", "Narrow-web precision bonding of chrome instrument rings.", "High-Shear Acrylic", "-40°C to +160°C", "Red MOPP Film"],
  ["MB-DS-137", "3M 4991 Heavy Structural Stiffener Mounting Tape 38mm", "High-Bond Mounting Tape", "38 mm", "2.30 mm", "3M Automotive", "16.5 m", 780, 1060, 7, 6, "ds-highbond", "Bonding commercial bus & EV roof skin panels to frame stiffeners.", "Conformable Acrylic Foam", "-40°C to +150°C", "Red PE Film"],
  ["MB-DS-138", "Lohmann DuploFLEX 5 Clear Glazing Acrylic Tape 20mm", "Acrylic Double-Sided Tape", "20 mm", "0.15 mm", "Lohmann Tape", "50 m", 310, 430, 16, 7, "ds-acrylic", "Optical daylight opening and interior ambient light bar bonding.", "UV-Stable Pure Acrylic", "-40°C to +150°C", "Golden Glassine"],
  ["MB-DS-139", "Scapa 4401 Low-VOC Cabin Tissue Tape 24mm", "Tissue Double-Sided Tape", "24 mm", "0.13 mm", "Scapa Industrial", "50 m", 225, 310, 19, 8, "ds-nonwoven", "Low-fogging cabin acoustic foam and pillar pad lamination.", "VDA 278 Compliant Acrylic", "-35°C to +125°C", "White Kraft Liner"],
  ["MB-DS-140", "3M 9495LE Polypropylene Trim PET Tape 12mm", "PET Double-Sided Tape", "12 mm", "0.17 mm", "3M Automotive", "55 m", 285, 395, 21, 8, "ds-pet", "Bonding unpainted polypropylene and ABS interior console pockets.", "300LSE High-Strength Acrylic", "-40°C to +149°C", "58# Polycoated Kraft"],
  ["MB-DS-141", "tesa ACXplus 7065 LSE Plastic Spoiler Tape 15mm", "High-Bond Mounting Tape", "15 mm", "1.20 mm", "tesa Industrial", "25 m", 470, 645, 11, 5, "ds-highbond", "Primerless mounting on low-energy PP, EPDM and powder-coated metal.", "LSE Viscoelastic Acrylic", "-40°C to +160°C", "Blue Silicone Film"],
  ["MB-DS-142", "tesa 51977 Solvent-Resistant Seal Acrylic Tape 48mm", "Acrylic Double-Sided Tape", "48 mm", "0.14 mm", "tesa Industrial", "50 m", 495, 680, 12, 5, "ds-acrylic", "Fuel-resistant tank pad emblem and under-bonnet decal mounting.", "Solvent-Resistant Acrylic", "-40°C to +170°C", "Amber Glassine Paper"],
  ["MB-DS-143", "Nitto 5000NS Reworkable Harness Tissue Tape 19mm", "Tissue Double-Sided Tape", "19 mm", "0.16 mm", "Nitto Denko", "50 m", 265, 370, 24, 9, "ds-tissue", "High-strength non-woven tape allowing clean removal during recycling.", "Strong Reworkable Acrylic", "-30°C to +120°C", "White Siliconized Paper"],
  ["MB-DS-144", "Scapa 5370 Tailgate Applique PET Tape 38mm", "PET Double-Sided Tape", "38 mm", "0.20 mm", "Scapa Industrial", "50 m", 420, 580, 14, 6, "ds-pet", "Wide-web tailgate garnish and licence-plate plinth attachment.", "Modified Solvent Acrylic", "-40°C to +160°C", "Red MOPP Film"],
  ["MB-DS-145", "Motobond HB-410 Rain Visor & Deflector Tape 9mm", "High-Bond Mounting Tape", "9 mm", "0.80 mm", "Motobond OEM", "33 m", 195, 275, 32, 12, "ds-highbond", "Acrylic wind deflector and side window rain visor OEM kit mounting.", "Pure Acrylic Viscoelastic", "-40°C to +155°C", "Orange PE Release Liner"],
  ["MB-DS-146", "Motobond AC-311 Optical Display Bonding Acrylic Tape 10mm", "Acrylic Double-Sided Tape", "10 mm", "0.10 mm", "Motobond Pro", "50 m", 205, 285, 25, 9, "ds-acrylic", "Instrument cluster anti-glare cover glass lamination.", "Crystal-Clear Acrylic", "-40°C to +140°C", "Dual PET Liner"],
  ["MB-DS-147", "Motobond DS-112 Emblem Pre-Tack Tissue Tape 12mm", "Tissue Double-Sided Tape", "12 mm", "0.11 mm", "Motobond Pro", "50 m", 126, 175, 27, 10, "ds-nonwoven", "Temporary fixture and positioning of multi-piece plastic badges.", "High-Tack Acrylic", "-25°C to +110°C", "White Glassine Paper"],
  ["MB-DS-148", "Motobond PT-212 Fuel Flap Graphic PET Tape 48mm", "PET Double-Sided Tape", "48 mm", "0.19 mm", "Motobond OEM", "50 m", 485, 670, 10, 5, "ds-pet", "Fuel-resistant exterior graphic decal lamination and tank pads.", "Fuel-Proof Acrylic", "-40°C to +165°C", "Red MOPP Film"],
  ["MB-DS-149", "Motobond DF-149 Foam-to-PP Differential Bonding Tape 25mm", "Differential Double-Sided Tape", "25 mm", "0.15 mm", "Motobond Pro", "50 m", 345, 475, 16, 7, "ds-differential", "Laminating polyurethane acoustic foam onto molded PP door cards.", "Rubber / LSE Acrylic", "-35°C to +135°C", "Sky-Blue Polycoated Liner"],
  ["MB-DS-150", "Scapa A340B Mudflap Bracket High-Bond Tape 30mm", "High-Bond Mounting Tape", "30 mm", "1.10 mm", "Scapa Industrial", "33 m", 490, 675, 12, 5, "ds-highbond", "Heavy splash-guard trim and lower valance bracket mounting.", "Modified Acrylic", "-40°C to +150°C", "Red PE Liner"],
  ["MB-DS-151", "Avery FT-9302 Low-Fogging Cabin Acrylic Tape 30mm", "Acrylic Double-Sided Tape", "30 mm", "0.12 mm", "Avery Dennison", "50 m", 355, 490, 17, 7, "ds-acrylic", "Low-outgassing bonding near heated automotive windshields.", "Low-Fogging Pure Acrylic", "-40°C to +150°C", "Amber Glassine Paper"],
  ["MB-DS-152", "tesa 68614 High-Shear Interior Tissue Tape 25mm", "Tissue Double-Sided Tape", "25 mm", "0.14 mm", "tesa Industrial", "50 m", 245, 340, 21, 8, "ds-tissue", "Roof console felt and speaker grille cloth permanent bonding.", "High-Shear Acrylic", "-40°C to +140°C", "White Glassine Paper"],
  ["MB-DS-153", "Nitto 5610 Heat-Resistant LED Module PET Tape 15mm", "PET Double-Sided Tape", "15 mm", "0.10 mm", "Nitto Denko", "50 m", 280, 390, 19, 8, "ds-pet", "DRL LED light-strip mounting inside polycarbonate headlamp housings.", "Thermal-Stable Acrylic", "-40°C to +180°C", "Red Polyester Film"],
  ["MB-DS-154", "Motobond HB-412 Mudguard & Valance Mounting Tape 12mm", "High-Bond Mounting Tape", "12 mm", "1.00 mm", "Motobond OEM", "33 m", 255, 355, 5, 8, "ds-highbond", "Wheel-well trim and aero skirt bonding under wet road spray.", "Pure Acrylic Viscoelastic", "-40°C to +160°C", "Orange PE Release Liner"],
  ["MB-DS-155", "3M 9629PC High-Surface-Energy Metal Acrylic Tape 25mm", "Acrylic Double-Sided Tape", "25 mm", "0.10 mm", "3M Automotive", "55 m", 395, 545, 15, 6, "ds-acrylic", "Stamped stainless steel trim and aluminum scuff plate bonding.", "300MP Acrylic", "-40°C to +149°C", "58# Kraft Liner"],
  ["MB-DS-156", "Avery FT-1126 Glovebox Flocking Tissue Tape 50mm", "Tissue Double-Sided Tape", "50 mm", "0.13 mm", "Avery Dennison", "50 m", 375, 515, 14, 6, "ds-nonwoven", "Glovebox interior velvet lining and armrest padding bonding.", "Modified Acrylic", "-30°C to +120°C", "White Release Paper"],
  ["MB-DS-157", "Avery FT-7812 Blackout Pillar Film PET Tape 25mm", "PET Double-Sided Tape", "25 mm", "0.18 mm", "Avery Dennison", "50 m", 315, 435, 18, 7, "ds-pet", "B-pillar and C-pillar textured blackout trim frame attachment.", "UV-Stable Solvent Acrylic", "-40°C to +160°C", "Red MOPP Film"],
  ["MB-DS-158", "Nitto Hyperjoint H9008 Fender Trim Mounting Tape 19mm", "High-Bond Mounting Tape", "19 mm", "0.80 mm", "Nitto Denko", "33 m", 440, 610, 16, 7, "ds-highbond", "Stress-relaxing viscoelastic mounting for curved fender garnishes.", "Hyper-Flexible Acrylic", "-40°C to +150°C", "Orange Release Liner"],
  ["MB-DS-159", "Motobond AC-314 Illuminated Sill Branding Acrylic Tape 18mm", "Acrylic Double-Sided Tape", "18 mm", "0.12 mm", "Motobond Pro", "50 m", 265, 368, 22, 8, "ds-acrylic", "Translucent EL/LED backlit door sill badge lamination.", "Optical Pure Acrylic", "-40°C to +145°C", "Amber Glassine Paper"],
  ["MB-DS-160", "3M PT1100 OEM Emblem & Lettering Mounting Tape 10mm", "High-Bond Mounting Tape", "10 mm", "1.10 mm", "3M Automotive", "33 m", 395, 550, 20, 8, "ds-highbond", "Industry-standard OEM chrome trunk lettering and model badge bonding.", "Dual-Adhesive Acrylic Foam", "-40°C to +150°C", "Red Polyethylene Film"],
];

// 2. MASKING TAPES (45 distinct products, interleaved across Automotive, High-Temp, Crepe Paper, Fine Line)
const maskingSeeds: RawSeed[] = [
  ["MB-MK-201", "Motobond MK-501 OEM Paint Shop Masking Tape 18mm", "Automotive Masking Tape", "18 mm", "0.14 mm", "Motobond Pro", "45 m", 95, 138, 42, 15, "mask-crepe", "General bodyshop masking prior to clearcoat spray booths.", "Cross-Linked Natural Rubber", "Up to +110°C (60 min)", "Self-Wound (No Liner)"],
  ["MB-MK-202", "Motobond HT-601 160°C Bake Oven Masking Tape 19mm", "High-Temperature Masking Tape", "19 mm", "0.15 mm", "Motobond OEM", "50 m", 148, 208, 28, 12, "mask-hightemp", "Multi-cycle oven curing masking for painted steel body panels.", "High-Temp Natural Rubber", "Up to +160°C (45 min)", "Self-Wound (No Liner)"],
  ["MB-MK-203", "3M 471+ Blue Vinyl Fine Line Contour Tape 6mm", "Fine Line Masking Tape", "6 mm", "0.13 mm", "3M Automotive", "33 m", 265, 368, 24, 10, "mask-fineline", "Tight-radius curves and two-tone custom graphic paint masking.", "Conformable Rubber Resin", "Up to +121°C (30 min)", "Self-Wound (No Liner)"],
  ["MB-MK-204", "3M 8992 Green Polyester E-Coat Masking Tape 24mm", "High-Temperature Masking Tape", "24 mm", "0.08 mm", "3M Automotive", "66 m", 420, 585, 16, 7, "mask-green", "High-temperature powder coating and e-coat ground-point masking.", "High-Temp Silicone", "-50°C to +204°C", "Self-Wound (No Liner)"],
  ["MB-MK-205", "Motobond CP-701 Saturated Crepe Paper Masking Tape 18mm", "Crepe Paper Masking Tape", "18 mm", "0.13 mm", "Motobond Pro", "45 m", 78, 112, 48, 16, "mask-crepe", "Sub-assembly masking, primer preparation and component bundling.", "Natural Rubber Resin", "Up to +80°C", "Self-Wound (No Liner)"],
  ["MB-MK-206", "3M 233+ Performance Yellow Bodyshop Masking Tape 24mm", "Automotive Masking Tape", "24 mm", "0.17 mm", "3M Automotive", "55 m", 245, 340, 22, 10, "mask-hightemp", "Moisture-resistant collision repair masking on rubber and trim.", "Solvent-Resistant Rubber", "Up to +121°C (30 min)", "Self-Wound (No Liner)"],
  ["MB-MK-207", "tesa 4174 Flexible PVC Fine Line Masking Tape 9mm", "Fine Line Masking Tape", "9 mm", "0.11 mm", "tesa Industrial", "33 m", 240, 332, 20, 8, "mask-fineline", "Sharp lacquer edge separation on two-tone bumper fascias.", "Natural Rubber", "Up to +150°C (60 min)", "Self-Wound (No Liner)"],
  ["MB-MK-208", "tesa 50600 Green PET Powder Coating Tape 15mm", "High-Temperature Masking Tape", "15 mm", "0.08 mm", "tesa Industrial", "66 m", 295, 410, 18, 8, "mask-green", "Clean-removal masking on alloy wheels during 220°C powder cure.", "Silicone Adhesive", "Up to +220°C (30 min)", "Self-Wound (No Liner)"],
  ["MB-MK-209", "tesa 4323 General Industrial Crepe Masking Tape 24mm", "Crepe Paper Masking Tape", "24 mm", "0.125 mm", "tesa Industrial", "50 m", 110, 155, 38, 14, "mask-crepe", "Interior component masking and packaging line identification.", "Natural Rubber", "Up to +80°C", "Self-Wound (No Liner)"],
  ["MB-MK-210", "tesa 4334 Precision Edge Paint Line Masking Tape 19mm", "Automotive Masking Tape", "19 mm", "0.09 mm", "tesa Industrial", "50 m", 215, 298, 25, 10, "mask-hightemp", "Razor-flat Japanese washi backing preventing paint bleed under clearcoat.", "UV-Stable Acrylic", "Up to +120°C", "Self-Wound (No Liner)"],
  ["MB-MK-211", "Motobond FL-802 Two-Tone Pinstripe Fine Line Tape 3mm", "Fine Line Masking Tape", "3 mm", "0.12 mm", "Motobond Pro", "33 m", 155, 218, 30, 10, "mask-fineline", "Motorcycle fuel-tank pinstripe graphics and sharp fairing lines.", "Cross-Linked Rubber", "Up to +135°C", "Self-Wound (No Liner)"],
  ["MB-MK-212", "Saint-Gobain SilMask 220°C Caliper Masking Tape 38mm", "High-Temperature Masking Tape", "38 mm", "0.09 mm", "Saint-Gobain", "66 m", 540, 745, 11, 5, "mask-green", "Brake caliper piston bore masking during high-temp electrostatic coat.", "Silicone Pressure Sensitive", "Up to +220°C", "Self-Wound (No Liner)"],
  ["MB-MK-213", "Motobond MK-504 Door Jamb & Aperture Masking Tape 36mm", "Automotive Masking Tape", "36 mm", "0.15 mm", "Motobond Pro", "45 m", 155, 215, 29, 10, "mask-crepe", "Wide-web door aperture and weatherstrip protection during respray.", "Cross-Linked Rubber", "Up to +110°C", "Self-Wound (No Liner)"],
  ["MB-MK-214", "tesa 4331 High-Temp Powder Coat Masking Tape 25mm", "High-Temperature Masking Tape", "25 mm", "0.11 mm", "tesa Industrial", "50 m", 310, 425, 14, 7, "mask-hightemp", "Non-woven PET/paper composite masking for 200°C bake cycles.", "High-Temp Silicone", "Up to +200°C (30 min)", "Self-Wound (No Liner)"],
  ["MB-MK-215", "3M 218 Green Polypropylene Fine Line Tape 6mm", "Fine Line Masking Tape", "6 mm", "0.127 mm", "3M Automotive", "55 m", 285, 395, 19, 8, "mask-green", "Low-profile polypropylene masking preventing edge paint bridging.", "Natural Rubber", "Up to +121°C", "Self-Wound (No Liner)"],
  ["MB-MK-216", "3M 201+ Standard Utility Crepe Masking Tape 36mm", "Crepe Paper Masking Tape", "36 mm", "0.11 mm", "3M Automotive", "55 m", 165, 232, 34, 12, "mask-crepe", "Light-duty masking, fixture holding and kitting bag sealing.", "Rubber Resin", "Up to +93°C", "Self-Wound (No Liner)"],
  ["MB-MK-217", "Saint-Gobain Norton AquaRefinish Masking Tape 48mm", "Automotive Masking Tape", "48 mm", "0.16 mm", "Saint-Gobain", "50 m", 230, 320, 21, 8, "mask-hightemp", "Waterborne basecoat resistant masking for OEM paint booths.", "Cross-Linked Rubber", "Up to +115°C", "Self-Wound (No Liner)"],
  ["MB-MK-218", "Motobond HT-604 200°C Silicone Anodizing Masking Tape 12mm", "High-Temperature Masking Tape", "12 mm", "0.075 mm", "Motobond OEM", "66 m", 210, 295, 22, 9, "mask-green", "Masking machined aluminium EV inverter housings prior to anodizing.", "High-Temp Silicone", "Up to +205°C", "Self-Wound (No Liner)"],
  ["MB-MK-219", "Motobond FL-804 Tight-Radius Headlamp Fine Line Tape 12mm", "Fine Line Masking Tape", "12 mm", "0.12 mm", "Motobond Pro", "33 m", 195, 272, 26, 10, "mask-fineline", "Masking curved headlamp bezels and chrome accent trims.", "Thermally Stabilized Rubber", "Up to +140°C", "Self-Wound (No Liner)"],
  ["MB-MK-220", "Motobond CP-704 Heavy-Duty Bundling Crepe Tape 48mm", "Crepe Paper Masking Tape", "48 mm", "0.15 mm", "Motobond Pro", "45 m", 175, 245, 31, 10, "mask-crepe", "Heavy crepe backing for sheet-metal edge protection and bundling.", "High-Tack Rubber", "Up to +85°C", "Self-Wound (No Liner)"],
  ["MB-MK-221", "Motobond MK-506 Two-Tone Bumper Masking Tape 12mm", "Automotive Masking Tape", "12 mm", "0.14 mm", "Motobond OEM", "45 m", 82, 118, 9, 14, "mask-hightemp", "Narrow-width bumper grille slat masking in OEM paint shops.", "Solvent-Proof Rubber", "Up to +120°C", "Self-Wound (No Liner)"],
  ["MB-MK-222", "Motobond HT-606 Alloy Wheel Cure Masking Tape 48mm", "High-Temperature Masking Tape", "48 mm", "0.16 mm", "Motobond OEM", "50 m", 340, 470, 15, 6, "mask-hightemp", "Diamond-cut alloy wheel hub masking through clearcoat oven bake.", "Silicone-Free High-Temp", "Up to +180°C", "Self-Wound (No Liner)"],
  ["MB-MK-223", "Scapa 1101 Cream Lacquer Crepe Masking Tape 12mm", "Crepe Paper Masking Tape", "12 mm", "0.13 mm", "Scapa Industrial", "50 m", 68, 98, 40, 14, "mask-crepe", "Solvent lacquer masking on molded ABS interior consoles.", "Natural Rubber", "Up to +90°C", "Self-Wound (No Liner)"],
  ["MB-MK-224", "Motobond FL-806 Racing Stripe Razor-Edge Tape 19mm", "Fine Line Masking Tape", "19 mm", "0.11 mm", "Motobond Pro", "33 m", 225, 312, 18, 7, "mask-fineline", "Zero-bleed motorsport livery and hood stripe paint demarcation.", "Conformable Acrylic-Rubber", "Up to +145°C", "Self-Wound (No Liner)"],
  ["MB-MK-225", "3M 2308 Collision Repair General Masking Tape 38mm", "Automotive Masking Tape", "38 mm", "0.135 mm", "3M Automotive", "55 m", 210, 295, 24, 9, "mask-crepe", "Masking paper apron holding during Tier-2 bumper primer spraying.", "Rubber Resin", "Up to +121°C (30 min)", "Self-Wound (No Liner)"],
  ["MB-MK-226", "3M 8991 Blue Polyester High-Temp Masking Tape 50mm", "High-Temperature Masking Tape", "50 mm", "0.06 mm", "3M Automotive", "66 m", 590, 810, 10, 5, "mask-fineline", "Thin-gauge high-temp polyester masking for large metal enclosures.", "Silicone Adhesive", "Up to +204°C", "Self-Wound (No Liner)"],
  ["MB-MK-227", "Motobond CP-706 Conformable Curve Crepe Tape 15mm", "Crepe Paper Masking Tape", "15 mm", "0.14 mm", "Motobond Pro", "45 m", 86, 122, 33, 12, "mask-crepe", "High-elongation crepe paper wrapping cleanly around wheel arches.", "Natural Rubber", "Up to +95°C", "Self-Wound (No Liner)"],
  ["MB-MK-228", "tesa 4244 Soft-Edge Door Aperture Fine Line Tape 15mm", "Fine Line Masking Tape", "15 mm", "0.13 mm", "tesa Industrial", "33 m", 270, 375, 16, 7, "mask-fineline", "Eliminates hard paint edges in recessed door-sill transition zones.", "Natural Rubber", "Up to +140°C", "Self-Wound (No Liner)"],
  ["MB-MK-229", "tesa 4309 Automotive Spray Booth Masking Tape 25mm", "Automotive Masking Tape", "25 mm", "0.17 mm", "tesa Industrial", "50 m", 190, 265, 26, 10, "mask-hightemp", "Fine-crepe spray booth tape suited for IR and convection drying.", "Natural Rubber", "Up to +120°C", "Self-Wound (No Liner)"],
  ["MB-MK-230", "Motobond HT-609 Engine Block Thermal Masking Tape 30mm", "High-Temperature Masking Tape", "30 mm", "0.15 mm", "Motobond OEM", "50 m", 245, 340, 17, 7, "mask-green", "Masking machined cast-aluminium gasket surfaces prior to thermal coat.", "Silicone Adhesive", "Up to +210°C", "Self-Wound (No Liner)"],
  ["MB-MK-231", "Saint-Gobain CP-80 Primer Prep Crepe Masking Tape 25mm", "Crepe Paper Masking Tape", "25 mm", "0.13 mm", "Saint-Gobain", "50 m", 118, 165, 29, 10, "mask-crepe", "Anti-bleed primer masking for sheet metal sub-assemblies.", "Modified Rubber", "Up to +100°C", "Self-Wound (No Liner)"],
  ["MB-MK-232", "Motobond MK-509 Wheel Rim Spray Masking Tape 15mm", "Automotive Masking Tape", "15 mm", "0.14 mm", "Motobond Pro", "45 m", 92, 130, 35, 12, "mask-crepe", "Tight-curve rim flange masking resistant to clearcoat thinners.", "Cross-Linked Rubber", "Up to +115°C", "Self-Wound (No Liner)"],
  ["MB-MK-233", "Nitto N-300 Electroplating High-Temp Masking Tape 19mm", "High-Temperature Masking Tape", "19 mm", "0.08 mm", "Nitto Denko", "66 m", 335, 460, 14, 6, "mask-green", "Chemical-resistant masking for chrome-plating and anodize baths.", "Acid-Resistant Silicone", "Up to +200°C", "Self-Wound (No Liner)"],
  ["MB-MK-234", "Motobond FL-808 Matte Blackout Trim Fine Line Tape 24mm", "Fine Line Masking Tape", "24 mm", "0.12 mm", "Motobond Pro", "33 m", 245, 340, 19, 8, "mask-fineline", "Crisp satin/matte blackout masking along window frames and pillars.", "Solvent-Proof Rubber", "Up to +140°C", "Self-Wound (No Liner)"],
  ["MB-MK-235", "Motobond CP-708 Clean-Peel Interior Crepe Tape 19mm", "Crepe Paper Masking Tape", "19 mm", "0.12 mm", "Motobond Pro", "50 m", 88, 125, 36, 12, "mask-crepe", "Clean-peel holding of interior trim chrome strips during transit.", "Low-Tack Rubber", "Up to +80°C", "Self-Wound (No Liner)"],
  ["MB-MK-236", "Scapa 1317 Wet-Sanding Waterproof Masking Tape 24mm", "Automotive Masking Tape", "24 mm", "0.15 mm", "Scapa Industrial", "50 m", 160, 225, 22, 8, "mask-hightemp", "Waterproof latex-impregnated backing for wet-sanding bodyshops.", "Waterproof Rubber", "Up to +110°C", "Self-Wound (No Liner)"],
  ["MB-MK-237", "Motobond HT-611 Exhaust Bracket Cure Masking Tape 25mm", "High-Temperature Masking Tape", "25 mm", "0.16 mm", "Motobond OEM", "50 m", 225, 315, 6, 8, "mask-hightemp", "High-build silicone-free masking for chassis & exhaust bracket baking.", "Cross-Linked Rubber", "Up to +175°C", "Self-Wound (No Liner)"],
  ["MB-MK-238", "Saint-Gobain Fineline PVC Curve Tape 9mm", "Fine Line Masking Tape", "9 mm", "0.12 mm", "Saint-Gobain", "33 m", 215, 298, 21, 8, "mask-fineline", "Ultra-stretchable vinyl backing for compound 3D fender contours.", "Natural Rubber", "Up to +135°C", "Self-Wound (No Liner)"],
  ["MB-MK-239", "tesa 4316 Medium-Temp Crepe Paper Masking Tape 38mm", "Crepe Paper Masking Tape", "38 mm", "0.14 mm", "tesa Industrial", "50 m", 175, 245, 27, 10, "mask-crepe", "Workshop paint-shop masking and oven drying up to 100°C.", "Natural Rubber", "Up to +100°C", "Self-Wound (No Liner)"],
  ["MB-MK-240", "Motobond MK-511 Underbody Primer Masking Tape 50mm", "Automotive Masking Tape", "50 mm", "0.15 mm", "Motobond Pro", "45 m", 198, 275, 23, 8, "mask-crepe", "High-coverage masking for chassis underbody anti-chip coatings.", "High-Tack Rubber", "Up to +110°C", "Self-Wound (No Liner)"],
  ["MB-MK-241", "Scapa 5106UV 180°C Infrared Bake Masking Tape 36mm", "High-Temperature Masking Tape", "36 mm", "0.15 mm", "Scapa Industrial", "50 m", 285, 395, 13, 6, "mask-hightemp", "UV-outdoor & infrared bake resistant masking for commercial cabs.", "Modified Rubber", "Up to +180°C", "Self-Wound (No Liner)"],
  ["MB-MK-242", "Motobond CP-710 Wide-Web Panel Masking Crepe Tape 72mm", "Crepe Paper Masking Tape", "72 mm", "0.14 mm", "Motobond Pro", "45 m", 265, 368, 17, 6, "mask-crepe", "Wide-web panel protection and masking paper border splicing.", "Natural Rubber", "Up to +90°C", "Self-Wound (No Liner)"],
  ["MB-MK-243", "Motobond FL-810 Custom Livery Graphic Fine Line Tape 12mm", "Fine Line Masking Tape", "12 mm", "0.115 mm", "Motobond Pro", "33 m", 188, 262, 24, 9, "mask-fineline", "Crisp multi-layer clearcoat transition for custom vehicle liveries.", "Clean-Remove Rubber", "Up to +140°C", "Self-Wound (No Liner)"],
  ["MB-MK-244", "Avery Automotive Refinish Masking Tape 18mm", "Automotive Masking Tape", "18 mm", "0.145 mm", "Avery Dennison", "50 m", 108, 152, 32, 12, "mask-hightemp", "Easy-tear OEM refinish masking with zero ghosting on fresh lacquer.", "Natural Rubber", "Up to +120°C", "Self-Wound (No Liner)"],
  ["MB-MK-245", "3M 301+ Industrial Grade Crepe Masking Tape 50mm", "Crepe Paper Masking Tape", "50 mm", "0.16 mm", "3M Automotive", "55 m", 240, 335, 25, 9, "mask-crepe", "Heavy-duty industrial paint masking, holding and color coding.", "Rubber Resin", "Up to +107°C (30 min)", "Self-Wound (No Liner)"],
];

// 3. FOAM TAPES (50 distinct products, interleaved across Acrylic Foam, PE Foam, EVA Foam, EPDM Foam)
const foamSeeds: RawSeed[] = [
  ["MB-FM-301", "Motobond AF-901 Structural Emblem Acrylic Foam Tape 0.8mm", "Acrylic Foam Tape", "12 mm", "0.80 mm", "Motobond OEM", "33 m", 340, 475, 26, 10, "foam-acrylic", "OEM chrome emblem, badge and model script exterior bonding.", "Viscoelastic Pure Acrylic", "-40°C to +160°C", "Red PE Release Film"],
  ["MB-FM-302", "Motobond PF-1001 White Closed-Cell PE Foam Tape 12mm", "PE Foam Tape", "12 mm", "1.00 mm", "Motobond Pro", "50 m", 165, 232, 32, 12, "foam-pe", "Interior accessory stickering, mirror backing and wire clip mounting.", "Modified Acrylic", "-30°C to +100°C", "Blue-Green PE Liner"],
  ["MB-FM-303", "Motobond EV-1101 High-Density Black EVA Foam Tape 2.0mm", "EVA Foam Tape", "19 mm", "2.00 mm", "Motobond Pro", "20 m", 185, 258, 28, 10, "foam-eva", "Vibration dampening and cushioning under dashboard modules.", "Hot-Melt / Acrylic Blend", "-20°C to +90°C", "Yellow Siliconized Paper"],
  ["MB-FM-304", "Motobond EP-1201 Weatherproof EPDM Rubber Foam Tape 15mm", "EPDM Foam Tape", "15 mm", "3.00 mm", "Motobond OEM", "15 m", 240, 335, 24, 9, "foam-epdm", "Waterproof exterior door-sill and headlamp housing gasket sealing.", "Acrylic PSA", "-40°C to +130°C", "White Glassine Paper"],
  ["MB-FM-305", "3M 4229P Automotive Exterior Trim Acrylic Foam Tape 12mm", "Acrylic Foam Tape", "12 mm", "0.80 mm", "3M Automotive", "33 m", 520, 715, 19, 8, "foam-acrylic", "OEM body-side molding, wheel lip and door garnish permanent bonding.", "Dual-Layer Acrylic Foam", "-40°C to +150°C", "Red Branded PE Liner"],
  ["MB-FM-306", "tesa 62936 Interior Emblem PE Foam Tape 19mm", "PE Foam Tape", "19 mm", "1.60 mm", "tesa Industrial", "50 m", 295, 410, 22, 8, "foam-pe", "Conformable mounting of steering-wheel badges and console trims.", "Tackified Acrylic", "-40°C to +95°C", "Blue Film Liner"],
  ["MB-FM-307", "Scapa 3259 Shock-Absorbing EVA Foam Tape 3.0mm", "EVA Foam Tape", "25 mm", "3.00 mm", "Scapa Industrial", "15 m", 255, 355, 20, 8, "foam-eva", "Heavy impact cushioning in commercial cabin storage compartments.", "Acrylic Pressure Sensitive", "-30°C to +95°C", "Yellow Release Paper"],
  ["MB-FM-308", "Nitto EPT-686 Automotive Door Seal EPDM Foam Tape 20mm", "EPDM Foam Tape", "20 mm", "5.00 mm", "Nitto Denko", "10 m", 315, 438, 18, 7, "foam-epdm", "Ultra-soft compressible EPDM seal blocking water, dust and wind noise.", "Modified Acrylic", "-40°C to +120°C", "White Release Liner"],
  ["MB-FM-309", "tesa ACXplus 7054 Crystal Clear Acrylic Foam Tape 1.0mm", "Acrylic Foam Tape", "15 mm", "1.00 mm", "tesa Industrial", "25 m", 480, 665, 15, 6, "foam-acrylic", "Invisible bonding of illuminated acrylic sill plates and clear glass.", "Transparent Viscoelastic Acrylic", "-40°C to +160°C", "Red Silicone Film"],
  ["MB-FM-310", "3M 4462W White Double-Coated PE Foam Tape 24mm", "PE Foam Tape", "24 mm", "0.80 mm", "3M Automotive", "33 m", 310, 430, 21, 8, "foam-pe", "Bonding uneven interior trim brackets and lightweight plastic housings.", "Rubber-Adhesive PE Foam", "-30°C to +80°C", "Blue-Printed Liner"],
  ["MB-FM-311", "Motobond EV-1103 Battery Tray Cushion EVA Foam Tape 25mm", "EVA Foam Tape", "25 mm", "3.00 mm", "Motobond OEM", "15 m", 245, 342, 17, 7, "foam-eva", "Cell-to-tray vibration isolation in 48V mild-hybrid battery packs.", "High-Shear Acrylic", "-30°C to +105°C", "Yellow Siliconized Paper"],
  ["MB-FM-312", "tesa 7496NVH Anti-Rattle EPDM Foam Tape 25mm", "EPDM Foam Tape", "25 mm", "2.00 mm", "tesa Industrial", "25 m", 345, 480, 16, 6, "foam-epdm", "Buzz, squeak and rattle (BSR) prevention between IP and A-pillar.", "Low-VOC Acrylic", "-40°C to +130°C", "White Glassine Paper"],
  ["MB-FM-313", "Motobond AF-904 Cladding & Sill Acrylic Foam Tape 1.1mm", "Acrylic Foam Tape", "18 mm", "1.10 mm", "Motobond OEM", "33 m", 410, 568, 20, 8, "foam-acrylic", "Thick viscoelastic core absorbing thermal expansion on long claddings.", "Pure Viscoelastic Acrylic", "-40°C to +165°C", "Red PE Release Film"],
  ["MB-FM-314", "Motobond PF-1004 Mirror Backing PE Foam Tape 50mm", "PE Foam Tape", "50 mm", "1.00 mm", "Motobond Pro", "50 m", 445, 615, 14, 6, "foam-pe", "Shatterproof mirror glass backing and wing-mirror bracket cushioning.", "Solvent Acrylic", "-35°C to +105°C", "Teal Film Liner"],
  ["MB-FM-315", "tesa 62510 Compression Seal EVA Foam Tape 19mm", "EVA Foam Tape", "19 mm", "1.50 mm", "tesa Industrial", "25 m", 220, 308, 25, 9, "foam-eva", "Air and dust seal around HVAC cabin filter housings.", "Modified Acrylic", "-25°C to +95°C", "Yellow Paper Liner"],
  ["MB-FM-316", "Motobond EP-1204 Hood-to-Cowl Seal EPDM Foam Tape 30mm", "EPDM Foam Tape", "30 mm", "4.00 mm", "Motobond OEM", "12 m", 335, 465, 13, 6, "foam-epdm", "Engine-bay thermal & acoustic seal along hood cowl plenum.", "Heat-Resistant Acrylic", "-40°C to +135°C", "White Release Paper"],
  ["MB-FM-317", "3M GT6008 Grey Viscoelastic Acrylic Foam Tape 19mm", "Acrylic Foam Tape", "19 mm", "0.80 mm", "3M Automotive", "33 m", 545, 750, 14, 6, "foam-acrylic", "High peel and shear strength for exterior side-mouldings and emblems.", "Dual-Adhesive Acrylic", "-40°C to +150°C", "Red Branded Film"],
  ["MB-FM-318", "Scapa 5460 Black Exterior Glazing PE Foam Tape 15mm", "PE Foam Tape", "15 mm", "1.50 mm", "Scapa Industrial", "33 m", 230, 320, 19, 8, "foam-pe", "UV-resistant closed-cell PE foam for quarter-glass trim sealing.", "High-Shear Acrylic", "-40°C to +110°C", "Blue Poly Liner"],
  ["MB-FM-319", "Motobond EV-1105 HVAC Blower Gasket EVA Foam Tape 50mm", "EVA Foam Tape", "50 mm", "2.50 mm", "Motobond Pro", "15 m", 365, 505, 12, 5, "foam-eva", "Die-cuttable EVA foam gasket preventing blower housing air leaks.", "Tackified Acrylic", "-25°C to +95°C", "Yellow Release Liner"],
  ["MB-FM-320", "Scapa 3594UV Exterior Weatherstrip EPDM Foam Tape 19mm", "EPDM Foam Tape", "19 mm", "3.00 mm", "Scapa Industrial", "15 m", 285, 395, 17, 7, "foam-epdm", "UV & ozone stable EPDM seal for truck sleeper cab roof hatches.", "Pure Acrylic", "-40°C to +130°C", "White Kraft Liner"],
  ["MB-FM-321", "Motobond AF-906 Door Moulding Acrylic Foam Tape 1.2mm", "Acrylic Foam Tape", "15 mm", "1.20 mm", "Motobond OEM", "33 m", 390, 540, 22, 8, "foam-acrylic", "High-conformity viscoelastic core for contoured door rub-strips.", "Pure Viscoelastic Acrylic", "-40°C to +160°C", "Red PE Release Film"],
  ["MB-FM-322", "Motobond PF-1006 Acoustic Panel Mount PE Foam Tape 38mm", "PE Foam Tape", "38 mm", "1.00 mm", "Motobond Pro", "50 m", 355, 490, 15, 6, "foam-pe", "Mounting lightweight acoustic insulation panels inside door cavities.", "Low-VOC Acrylic", "-30°C to +100°C", "Teal Film Liner"],
  ["MB-FM-323", "Avery FT-5112 Anti-Vibration EVA Foam Tape 15mm", "EVA Foam Tape", "15 mm", "2.00 mm", "Avery Dennison", "20 m", 175, 245, 26, 9, "foam-eva", "Dampening cable-harness clips and plastic rattle contact points.", "Modified Acrylic", "-25°C to +95°C", "Yellow Paper Liner"],
  ["MB-FM-324", "Motobond EP-1206 Sunroof Frame Seal EPDM Foam Tape 12mm", "EPDM Foam Tape", "12 mm", "2.50 mm", "Motobond OEM", "20 m", 215, 298, 21, 8, "foam-epdm", "Closed-cell EPDM perimeter seal preventing sunroof wind whistle.", "Waterproof Acrylic", "-40°C to +130°C", "White Glassine Paper"],
  ["MB-FM-325", "tesa ACXplus 7046 High-Transparency Acrylic Foam Tape 15mm", "Acrylic Foam Tape", "15 mm", "1.00 mm", "tesa Industrial", "25 m", 495, 685, 6, 8, "foam-acrylic", "Optical-clarity acrylic foam for transparent exterior trim lenses.", "Crystal Acrylic Foam", "-40°C to +160°C", "Red Silicone Film"],
  ["MB-FM-326", "Lohmann DuploCOLL 5002 Trim Pad PE Foam Tape 25mm", "PE Foam Tape", "25 mm", "0.80 mm", "Lohmann Tape", "50 m", 275, 385, 18, 7, "foam-pe", "Thin closed-cell PE foam for interior chrome garnish fixation.", "High-Shear Acrylic", "-35°C to +105°C", "Blue Release Film"],
  ["MB-FM-327", "Motobond EV-1107 Door Speaker Ring EVA Foam Tape 12mm", "EVA Foam Tape", "12 mm", "3.00 mm", "Motobond Pro", "15 m", 145, 205, 31, 10, "foam-eva", "Acoustic baffle seal between door speaker flange and inner sheet metal.", "Rubber-Acrylic Blend", "-20°C to +90°C", "Yellow Release Liner"],
  ["MB-FM-328", "Saint-Gobain Norseal EPDM Gasket Foam Tape 50mm", "EPDM Foam Tape", "50 mm", "3.20 mm", "Saint-Gobain", "15 m", 520, 720, 10, 5, "foam-epdm", "Wide-web EPDM compression seal for EV battery pack enclosure lids.", "High-Performance Acrylic", "-40°C to +135°C", "White Siliconized Liner"],
  ["MB-FM-329", "Lohmann DuploTEC 1091S Emblem Acrylic Foam Tape 25mm", "Acrylic Foam Tape", "25 mm", "1.10 mm", "Lohmann Tape", "33 m", 485, 670, 14, 6, "foam-acrylic", "Permanent attachment of heavy die-cast metal SUV emblems.", "Viscoelastic Acrylic", "-40°C to +160°C", "Red PE Film"],
  ["MB-FM-330", "Motobond PF-1008 Number Plate Fixing PE Foam Tape 18mm", "PE Foam Tape", "18 mm", "1.20 mm", "Motobond Pro", "50 m", 210, 292, 29, 10, "foam-pe", "Weather-resistant closed-cell PE foam for HSRP licence plates.", "High-Tack Acrylic", "-35°C to +105°C", "Blue-Green PE Liner"],
  ["MB-FM-331", "3M 4317 Single-Coated EVA Cushion Foam Tape 38mm", "EVA Foam Tape", "38 mm", "3.20 mm", "3M Automotive", "15 m", 385, 535, 13, 6, "foam-eva", "Single-coated anti-chafe cushioning for wiring harness brackets.", "High-Strength Acrylic", "-30°C to +100°C", "Yellow Paper Liner"],
  ["MB-FM-332", "Motobond EP-1208 Tailgate Water-Barrier EPDM Foam Tape 38mm", "EPDM Foam Tape", "38 mm", "3.00 mm", "Motobond OEM", "15 m", 390, 540, 15, 6, "foam-epdm", "Water-tight sealing behind tailgate garnish and camera housings.", "Acrylic PSA", "-40°C to +130°C", "White Release Paper"],
  ["MB-FM-333", "Motobond AF-909 Roof Antenna Seal Acrylic Foam Tape 1.5mm", "Acrylic Foam Tape", "20 mm", "1.50 mm", "Motobond OEM", "25 m", 445, 615, 16, 7, "foam-acrylic", "Thick gap-filling shark-fin roof antenna base structural mount.", "Pure Viscoelastic Acrylic", "-40°C to +160°C", "Red PE Release Film"],
  ["MB-FM-334", "tesa 4957 Black Structural PE Foam Tape 30mm", "PE Foam Tape", "30 mm", "1.10 mm", "tesa Industrial", "50 m", 385, 530, 16, 7, "foam-pe", "Black-core PE foam hiding bond-lines behind dark trim moldings.", "Modified Acrylic", "-40°C to +100°C", "Blue Glassine Paper"],
  ["MB-FM-335", "Motobond EV-1109 Instrument Bezel Pad EVA Foam Tape 24mm", "EVA Foam Tape", "24 mm", "1.50 mm", "Motobond Pro", "20 m", 195, 272, 23, 8, "foam-eva", "Anti-squeak EVA spacer pad around instrument cluster mounts.", "Low-Fog Acrylic", "-25°C to +95°C", "Yellow Release Liner"],
  ["MB-FM-336", "Nitto EPT-6821 Compressor Mount EPDM Foam Tape 24mm", "EPDM Foam Tape", "24 mm", "5.00 mm", "Nitto Denko", "10 m", 360, 495, 12, 5, "foam-epdm", "High-recovery EPDM rubber seal dampening HVAC compressor vibration.", "Solvent Acrylic", "-40°C to +130°C", "White Paper Liner"],
  ["MB-FM-337", "3M 5386 Heavy Fender Flare Acrylic Foam Tape 2.0mm", "Acrylic Foam Tape", "19 mm", "2.00 mm", "3M Automotive", "16.5 m", 590, 815, 11, 5, "foam-acrylic", "Ultra-thick 2.0mm acrylic foam bridging wide stamped fender tolerances.", "Heavy-Duty Acrylic Foam", "-40°C to +150°C", "Red PE Release Liner"],
  ["MB-FM-338", "Motobond PF-1010 Cabin Duct Seal PE Foam Tape 48mm", "PE Foam Tape", "48 mm", "1.50 mm", "Motobond Pro", "33 m", 380, 525, 14, 6, "foam-pe", "Wide-web closed-cell PE foam sealing HVAC duct joints.", "Acrylic PSA", "-30°C to +100°C", "Teal Film Liner"],
  ["MB-FM-339", "Nitto EPT-Sealer EVA Dampening Foam Tape 30mm", "EVA Foam Tape", "30 mm", "3.00 mm", "Nitto Denko", "15 m", 295, 410, 17, 7, "foam-eva", "Conformable EVA dampening strip for roof cross-member anti-flutter.", "Modified Acrylic", "-30°C to +100°C", "Yellow Siliconized Paper"],
  ["MB-FM-340", "Motobond EP-1210 EV Enclosure IP67 EPDM Foam Tape 48mm", "EPDM Foam Tape", "48 mm", "3.00 mm", "Motobond OEM", "15 m", 480, 665, 5, 6, "foam-epdm", "IP67 moisture-barrier gasket for EV underfloor battery pack covers.", "High-Tack Acrylic", "-40°C to +135°C", "White Glassine Paper"],
  ["MB-FM-341", "Motobond AF-911 Tail Light Housing Acrylic Foam Tape 10mm", "Acrylic Foam Tape", "10 mm", "1.10 mm", "Motobond OEM", "33 m", 285, 395, 24, 9, "foam-acrylic", "Narrow perimeter mounting of rear LED light bar garnishes.", "Pure Acrylic Viscoelastic", "-40°C to +160°C", "Red PE Release Film"],
  ["MB-FM-342", "3M 4466B Black Conformable PE Foam Tape 12mm", "PE Foam Tape", "12 mm", "1.60 mm", "3M Automotive", "33 m", 225, 312, 23, 9, "foam-pe", "Black double-coated PE foam for interior dashboard emblem fixing.", "Rubber Adhesive", "-30°C to +80°C", "Blue-Green PE Film"],
  ["MB-FM-343", "Motobond EV-1111 Under-Seat Bracket EVA Foam Tape 48mm", "EVA Foam Tape", "48 mm", "2.00 mm", "Motobond Pro", "20 m", 340, 470, 15, 6, "foam-eva", "Protective cushioning under seat-rail brackets and floor wiring.", "High-Shear Acrylic", "-25°C to +95°C", "Yellow Release Paper"],
  ["MB-FM-344", "Scapa 3509NV Acoustic Baffle EPDM Foam Tape 18mm", "EPDM Foam Tape", "18 mm", "4.00 mm", "Scapa Industrial", "12 m", 265, 368, 18, 7, "foam-epdm", "Semi-closed EPDM foam filling pillar cavities for road-noise reduction.", "Acrylic PSA", "-40°C to +125°C", "White Release Liner"],
  ["MB-FM-345", "Avery AFB-6612G Bumper Bracket Acrylic Foam Tape 24mm", "Acrylic Foam Tape", "24 mm", "1.20 mm", "Avery Dennison", "33 m", 470, 650, 15, 6, "foam-acrylic", "Bonding radar cruise sensor mounts and bumper reinforcement plates.", "Viscoelastic Acrylic", "-40°C to +160°C", "Red Silicone Film"],
  ["MB-FM-346", "Motobond PF-1012 Badge Alignment PE Foam Tape 10mm", "PE Foam Tape", "10 mm", "0.80 mm", "Motobond Pro", "50 m", 145, 202, 30, 10, "foam-pe", "Precision thin PE foam for interior console letterings and trims.", "Modified Acrylic", "-30°C to +100°C", "Blue-Green PE Liner"],
  ["MB-FM-347", "Scapa 3507 Heavy Cushion EVA Foam Tape 5.0mm", "EVA Foam Tape", "25 mm", "5.00 mm", "Scapa Industrial", "10 m", 285, 395, 16, 6, "foam-eva", "Extra-thick 5mm EVA vibration isolator for commercial HVAC units.", "Acrylic PSA", "-25°C to +95°C", "Yellow Siliconized Liner"],
  ["MB-FM-348", "Motobond AF-913 EV Pack Thermal Cushion Acrylic Foam Tape 1.6mm", "Acrylic Foam Tape", "25 mm", "1.60 mm", "Motobond OEM", "25 m", 510, 705, 13, 5, "foam-acrylic", "Flame-retardant viscoelastic foam securing EV thermal interface pads.", "UL94 V-0 Acrylic", "-40°C to +160°C", "Red PE Release Film"],
  ["MB-FM-349", "Nitto Hyperjoint H8012 Exterior Trim Acrylic Foam Tape 20mm", "Acrylic Foam Tape", "20 mm", "1.20 mm", "Nitto Denko", "33 m", 495, 685, 17, 7, "foam-acrylic", "High tack on painted automotive clearcoats at cold assembly temperatures.", "Pure Acrylic Foam", "-40°C to +150°C", "Red PE Liner"],
  ["MB-FM-350", "Motobond AF-915 Chrome Grille Accent Acrylic Foam Tape 9mm", "Acrylic Foam Tape", "9 mm", "0.80 mm", "Motobond OEM", "33 m", 265, 368, 25, 9, "foam-acrylic", "Narrow-width structural tape for chrome radiator grille slats.", "Pure Viscoelastic Acrylic", "-40°C to +160°C", "Red PE Release Film"],
];

// 4. SPECIALTY TAPES (45 distinct products, interleaved across Aluminium Foil, Kapton, PVC Electrical, Surface Protection, Fleece/GlassCloth/Copper)
const specialtySeeds: RawSeed[] = [
  ["MB-SP-401", "Motobond AL-1301 HVAC Heat-Shield Aluminium Foil Tape 48mm", "Aluminium Foil Tape", "48 mm", "0.09 mm", "Motobond OEM", "45 m", 265, 368, 26, 10, "spec-alufoil", "Radiant heat reflection on HVAC air-boxes and firewall tunnels.", "Cold-Weather Acrylic", "-40°C to +150°C", "White Siliconized Paper"],
  ["MB-SP-402", "Motobond KP-1401 Polyimide Kapton High-Temp Tape 12mm", "Kapton Tape", "12 mm", "0.065 mm", "Motobond Pro", "33 m", 215, 298, 24, 9, "spec-kapton", "EV power electronics PCB wave-solder and thermal sensor insulation.", "High-Temp Silicone", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-403", "Motobond PV-1501 Black Flame-Retardant PVC Electrical Tape 19mm", "PVC Electrical Tape", "19 mm", "0.18 mm", "Motobond Pro", "20 m", 68, 96, 56, 20, "spec-pvc", "Primary electrical wire splicing and automotive loom insulation.", "Rubber-Resin Flame-Retardant", "-18°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-404", "Motobond SP-1601 Blue Transit Chrome Surface Protection Tape 50mm", "Surface Protection Tape", "50 mm", "0.05 mm", "Motobond OEM", "100 m", 240, 335, 22, 8, "spec-protection", "Scratch-free protection of chrome emblems and grilles during assembly.", "Low-Tack Clean-Peel Acrylic", "-10°C to +70°C", "Self-Wound (No Liner)"],
  ["MB-SP-405", "tesa 51608 PET Fleece Cabin Wire Harness Tape 19mm", "Wire Harness Fleece Tape", "19 mm", "0.28 mm", "tesa Industrial", "25 m", 145, 202, 38, 14, "spec-fleece", "OEM interior wire-harness bundling with superior NVH noise dampening.", "Solvent-Free Rubber", "-40°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-406", "3M 69 Silicone Glass Cloth 200°C Coil Tape 25mm", "Glass Cloth Tape", "25 mm", "0.18 mm", "3M Automotive", "33 m", 690, 950, 11, 5, "spec-glasscloth", "High-temperature traction motor coil wrapping and furnace harness hold.", "High-Temp Silicone", "-40°C to +200°C", "Self-Wound (No Liner)"],
  ["MB-SP-407", "3M 1181 Conductive Copper Foil EMI Shielding Tape 12mm", "Copper Foil Tape", "12 mm", "0.066 mm", "3M Automotive", "16.5 m", 540, 745, 13, 5, "spec-copper", "Grounding and EMI/RFI shielding on ADAS radar and EV inverter boxes.", "Conductive Acrylic", "-40°C to +130°C", "White Release Paper"],
  ["MB-SP-408", "3M 425 Dead-Soft Thermal Aluminium Foil Tape 25mm", "Aluminium Foil Tape", "25 mm", "0.12 mm", "3M Automotive", "55 m", 480, 665, 16, 6, "spec-alufoil-scrim", "Chemical-strip masking and conductive thermal dissipation on frames.", "Pure Acrylic", "-54°C to +149°C", "Self-Wound (No Liner)"],
  ["MB-SP-409", "3M 5413 Amber Kapton PCB Wave-Solder Tape 19mm", "Kapton Tape", "19 mm", "0.07 mm", "3M Automotive", "33 m", 445, 615, 15, 6, "spec-kapton", "Zero-residue gold-contact masking on automotive ECU circuit boards.", "Silicone Adhesive", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-410", "3M Scotch Super 33+ All-Weather PVC Harness Tape 19mm", "PVC Electrical Tape", "19 mm", "0.177 mm", "3M Automotive", "20 m", 195, 270, 34, 12, "spec-pvc", "Sub-zero cold-flexible vinyl electrical tape for chassis harnesses.", "Aggressive Rubber-Resin", "-18°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-411", "Nitto SPV-224SR Stainless Sill Surface Protection Tape 100mm", "Surface Protection Tape", "100 mm", "0.06 mm", "Nitto Denko", "100 m", 495, 685, 14, 6, "spec-protection", "Deep-draw stamping and transit protection on brushed stainless sills.", "Clean-Peel Acrylic", "-10°C to +80°C", "Self-Wound (No Liner)"],
  ["MB-SP-412", "Motobond AL-1304 Reinforced Scrim Foil Tape 72mm", "Aluminium Foil Tape", "72 mm", "0.14 mm", "Motobond OEM", "45 m", 390, 540, 15, 6, "spec-alufoil-scrim", "Tear-resistant fibreglass-scrim foil wrapping for exhaust heat ducts.", "Flame-Retardant Acrylic", "-40°C to +160°C", "White Siliconized Liner"],
  ["MB-SP-413", "tesa 51408 Silicone Polyimide Kapton Tape 25mm", "Kapton Tape", "25 mm", "0.065 mm", "tesa Industrial", "33 m", 380, 525, 14, 6, "spec-kapton", "High dielectric breakdown insulation on EV battery module tabs.", "Silicone Adhesive", "Up to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-414", "tesa 4163 UV-Resistant Soft PVC Loom Tape 25mm", "PVC Electrical Tape", "25 mm", "0.13 mm", "tesa Industrial", "33 m", 165, 230, 29, 10, "spec-pvc", "UV and weatherproof PVC insulation for exterior trailer wiring.", "Acrylic PSA", "-40°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-415", "tesa 50530 UV-Outdoor Body Panel Protection Tape 75mm", "Surface Protection Tape", "75 mm", "0.078 mm", "tesa Industrial", "100 m", 510, 705, 12, 5, "spec-protection", "6-month outdoor UV transit film protecting painted hoods and roofs.", "UV-Stable Acrylic", "-20°C to +90°C", "Self-Wound (No Liner)"],
  ["MB-SP-416", "Motobond WH-1702 Anti-Rattle Velvet Fleece Loom Tape 25mm", "Wire Harness Fleece Tape", "25 mm", "0.30 mm", "Motobond OEM", "25 m", 142, 198, 36, 12, "spec-fleece", "Soft abrasion and noise dampening sleeve for door-panel harnesses.", "Rubber-Resin", "-40°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-417", "Motobond CF-1707 EV Inverter Copper Foil EMI Tape 25mm", "Copper Foil Tape", "25 mm", "0.07 mm", "Motobond OEM", "25 m", 520, 720, 10, 5, "spec-copper", "Z-axis conductive copper foil shielding high-voltage EV cable ports.", "Nickel-Acrylic Conductive", "-40°C to +140°C", "White Release Paper"],
  ["MB-SP-418", "tesa 50565 Exhaust Tunnel Aluminium Foil Tape 50mm", "Aluminium Foil Tape", "50 mm", "0.09 mm", "tesa Industrial", "50 m", 345, 478, 18, 7, "spec-alufoil", "High-adhesion pure aluminium foil sealing underbody thermal barriers.", "High-Shear Acrylic", "-40°C to +160°C", "White Release Liner"],
  ["MB-SP-419", "Motobond KP-1404 EV Cell Busbar Kapton Tape 50mm", "Kapton Tape", "50 mm", "0.075 mm", "Motobond OEM", "33 m", 590, 815, 6, 6, "spec-kapton", "Wide-web polyimide dielectric barrier on prismatic EV battery busbars.", "High-Temp Silicone", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-420", "Motobond PV-1504 High-Voltage Orange EV PVC Tape 19mm", "PVC Electrical Tape", "19 mm", "0.18 mm", "Motobond OEM", "20 m", 84, 118, 42, 15, "spec-pvc", "High-visibility safety color-coding and wrapping of EV conduit seams.", "Flame-Retardant Rubber", "-18°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-421", "Motobond SP-1604 Piano Black Trim Surface Protection Tape 48mm", "Surface Protection Tape", "48 mm", "0.055 mm", "Motobond Pro", "100 m", 225, 312, 24, 9, "spec-protection", "Zero-imprint transit protection for high-gloss piano-black pillars.", "Ultra-Low-Tack Acrylic", "-10°C to +75°C", "Self-Wound (No Liner)"],
  ["MB-SP-422", "Motobond GC-1705 PTFE Coated Glass Cloth Tape 38mm", "Glass Cloth Tape", "38 mm", "0.15 mm", "Motobond OEM", "33 m", 615, 845, 9, 5, "spec-glasscloth", "Non-stick heat-sealing and high-temp chute liner protection.", "High-Temp Silicone", "-70°C to +260°C", "Yellow Corrugated Liner"],
  ["MB-SP-423", "Scapa T3702 Flame-Retardant Aluminium Foil Tape 38mm", "Aluminium Foil Tape", "38 mm", "0.08 mm", "Scapa Industrial", "45 m", 245, 340, 21, 8, "spec-alufoil", "UL723 Class A flame-retardant foil for bus HVAC duct sealing.", "Modified Acrylic", "-35°C to +145°C", "White Glassine Paper"],
  ["MB-SP-424", "Saint-Gobain K250 Ultra-Thin Kapton Film Tape 9mm", "Kapton Tape", "9 mm", "0.05 mm", "Saint-Gobain", "33 m", 210, 292, 22, 8, "spec-kapton", "Ultra-thin polyimide coil winding tape for miniature relay bobbins.", "Silicone Adhesive", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-425", "Scapa 2702 Lead-Free Automotive PVC Wire Tape 15mm", "PVC Electrical Tape", "15 mm", "0.15 mm", "Scapa Industrial", "25 m", 72, 102, 46, 16, "spec-pvc", "RoHS compliant harness bundling with clean unwind and high tear resist.", "Cross-Linked Rubber", "-15°C to +95°C", "Self-Wound (No Liner)"],
  ["MB-SP-426", "3M 3112C Clear Polyolefin Cluster Lens Protection Tape 60mm", "Surface Protection Tape", "60 mm", "0.05 mm", "3M Automotive", "100 m", 385, 535, 16, 6, "spec-protection", "Optical-clarity protective mask for digital instrument cluster lenses.", "Clean-Remove Acrylic", "-10°C to +70°C", "Self-Wound (No Liner)"],
  ["MB-SP-427", "Coroplast 837X Engine Compartment Cloth Harness Tape 19mm", "Wire Harness Fleece Tape", "19 mm", "0.26 mm", "Coroplast", "25 m", 215, 298, 28, 10, "spec-fleece", "150°C abrasion-resistant woven PET cloth tape for engine-bay looms.", "High-Temp Acrylic", "-40°C to +150°C", "Self-Wound (No Liner)"],
  ["MB-SP-428", "Motobond AL-1306 Underhood Radiant Barrier Foil Tape 100mm", "Aluminium Foil Tape", "100 mm", "0.11 mm", "Motobond OEM", "45 m", 545, 755, 11, 5, "spec-alufoil-scrim", "Wide-web radiant heat shield protecting fuel lines and brake hoses.", "High-Temp Acrylic", "-40°C to +165°C", "White Siliconized Paper"],
  ["MB-SP-429", "Motobond KP-1406 Traction Motor Coil Kapton Tape 24mm", "Kapton Tape", "24 mm", "0.08 mm", "Motobond OEM", "33 m", 345, 478, 15, 6, "spec-kapton", "Heavy-gauge 2-mil polyimide tape for EV stator end-turn insulation.", "Thermal-Cure Silicone", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-430", "Motobond PV-1506 Engine Bay 105°C PVC Harness Tape 24mm", "PVC Electrical Tape", "24 mm", "0.18 mm", "Motobond Pro", "25 m", 96, 136, 39, 14, "spec-pvc", "Oil and fuel splash resistant 105°C PVC tape for chassis looms.", "Modified Rubber", "-20°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-431", "Motobond SP-1606 Aluminium Trim Laser-Cut Protection Tape 100mm", "Surface Protection Tape", "100 mm", "0.07 mm", "Motobond Pro", "100 m", 410, 568, 14, 6, "spec-protection", "Heavy-duty PE film withstanding CNC laser & stamping of trim rails.", "Medium-Tack Acrylic", "-10°C to +80°C", "Self-Wound (No Liner)"],
  ["MB-SP-432", "3M 363 Glass-Cloth Laminated Aluminium Foil Tape 24mm", "Aluminium Foil Tape", "24 mm", "0.19 mm", "3M Automotive", "33 m", 580, 798, 12, 5, "spec-alufoil-scrim", "Heavy-duty thermal shield for turbocharger and exhaust manifold lines.", "High-Temp Silicone", "-54°C to +316°C", "White Release Liner"],
  ["MB-SP-433", "3M 5419 Low-Static Gold Finger Kapton Tape 15mm", "Kapton Tape", "15 mm", "0.065 mm", "3M Automotive", "33 m", 460, 635, 13, 5, "spec-kapton", "ESD-safe low-static polyimide tape protecting ADAS sensor IC chips.", "Low-Static Silicone", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-434", "3M Temflex 1700 General Wiring PVC Electrical Tape 18mm", "PVC Electrical Tape", "18 mm", "0.18 mm", "3M Automotive", "18 m", 78, 110, 48, 16, "spec-pvc", "UL510 compliant flame-retardant vinyl tape for general harness wrap.", "Rubber Resin", "0°C to +80°C", "Self-Wound (No Liner)"],
  ["MB-SP-435", "Avery SF-100 Headlamp Polycarbonate Protection Tape 50mm", "Surface Protection Tape", "50 mm", "0.06 mm", "Avery Dennison", "100 m", 285, 395, 19, 8, "spec-protection", "Clean-peel film preventing scuffs on coated polycarbonate headlamps.", "Low-Tack Acrylic", "-10°C to +75°C", "Self-Wound (No Liner)"],
  ["MB-SP-436", "Saint-Gobain PTFE Skived Film Friction-Free Tape 19mm", "Glass Cloth Tape", "19 mm", "0.13 mm", "Saint-Gobain", "33 m", 560, 775, 10, 5, "spec-glasscloth", "Ultra-low-friction PTFE squeak-elimination tape on sliding sunroof tracks.", "High-Temp Silicone", "-70°C to +260°C", "Blue Release Liner"],
  ["MB-SP-437", "Motobond AL-1308 EV Battery Thermal Vent Foil Tape 19mm", "Aluminium Foil Tape", "19 mm", "0.08 mm", "Motobond OEM", "45 m", 175, 245, 25, 9, "spec-alufoil", "Thermal conductive sealing on EV pack cooling-plate channels.", "Conductive Acrylic", "-40°C to +155°C", "White Siliconized Paper"],
  ["MB-SP-438", "Motobond KP-1408 Powder-Coat 260°C Kapton Tape 38mm", "Kapton Tape", "38 mm", "0.07 mm", "Motobond Pro", "33 m", 445, 615, 14, 6, "spec-kapton", "Wide polyimide masking for high-temperature thermal-spray coatings.", "Silicone Adhesive", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-439", "Motobond PV-1508 Phase-Coding Yellow PVC Electrical Tape 12mm", "PVC Electrical Tape", "12 mm", "0.15 mm", "Motobond Pro", "20 m", 54, 78, 52, 18, "spec-pvc", "Wire harness branch identification and phase color-coding tape.", "Rubber-Resin", "-10°C to +90°C", "Self-Wound (No Liner)"],
  ["MB-SP-440", "Motobond SP-1608 Door Threshold Assembly Protection Tape 72mm", "Surface Protection Tape", "72 mm", "0.065 mm", "Motobond Pro", "100 m", 315, 438, 17, 7, "spec-protection", "Protects painted door thresholds from assembly-line operator footwear.", "Clean-Peel Acrylic", "-10°C to +75°C", "Self-Wound (No Liner)"],
  ["MB-SP-441", "Saint-Gobain C661 Conductive Aluminium Foil Tape 12mm", "Aluminium Foil Tape", "12 mm", "0.08 mm", "Saint-Gobain", "33 m", 265, 368, 20, 8, "spec-alufoil", "Static-charge dissipation and EMI grounding in infotainment housings.", "Electrically Conductive Acrylic", "-40°C to +150°C", "White Release Liner"],
  ["MB-SP-442", "Nitto P-221 Amber Polyimide Sensor Kapton Tape 6mm", "Kapton Tape", "6 mm", "0.065 mm", "Nitto Denko", "33 m", 168, 235, 27, 10, "spec-kapton", "Precision narrow-web polyimide hold-down for thermistor leads.", "High-Temp Silicone", "-73°C to +260°C", "Self-Wound (No Liner)"],
  ["MB-SP-443", "tesa 51618 Low-Plasticizer PVC Cable Wrap Tape 30mm", "PVC Electrical Tape", "30 mm", "0.15 mm", "tesa Industrial", "33 m", 190, 265, 22, 8, "spec-pvc", "Low-fogging soft PVC wrap preventing wire-insulation embrittlement.", "Modified Acrylic", "-40°C to +105°C", "Self-Wound (No Liner)"],
  ["MB-SP-444", "Nitto SPV-KL680 Low-Tack Glass Protection Tape 80mm", "Surface Protection Tape", "80 mm", "0.05 mm", "Nitto Denko", "100 m", 390, 540, 15, 6, "spec-protection", "Residual-free protective mask for acoustic laminated windshields.", "Ultra-Clean Acrylic", "-10°C to +70°C", "Self-Wound (No Liner)"],
  ["MB-SP-445", "Motobond AL-1310 Paint-Strip Masking Aluminium Foil Tape 50mm", "Aluminium Foil Tape", "50 mm", "0.10 mm", "Motobond OEM", "45 m", 295, 410, 4, 7, "spec-alufoil", "Chemical-impervious aluminium barrier masking for stripper rework.", "Chemical-Resistant Acrylic", "-40°C to +150°C", "White Siliconized Liner"],
];

export const INITIAL_PRODUCTS: TapeProduct[] = [
  ...buildCategoryProducts("Double-Sided Tapes", doubleSidedSeeds, 1),
  ...buildCategoryProducts("Masking Tapes", maskingSeeds, 61),
  ...buildCategoryProducts("Foam Tapes", foamSeeds, 106),
  ...buildCategoryProducts("Specialty Tapes", specialtySeeds, 156),
];
