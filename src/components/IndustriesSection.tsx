import { useState } from "react";
import {
  ArrowRight,
  Building2,
  CarFront,
  CheckCircle2,
  Cpu,
  Layers,
  Package,
  ShieldCheck,
  ThermometerSnowflake,
  Wrench,
} from "lucide-react";
import type { TapeCategory } from "../data/inventoryDb";
import automotiveImg from "../assets/industries/automotive.jpg";
import electronicsImg from "../assets/industries/electronics.jpg";
import constructionImg from "../assets/industries/construction.jpg";
import packagingImg from "../assets/industries/packaging.jpg";
import hvacImg from "../assets/industries/hvac.jpg";
import metalsImg from "../assets/industries/metals.jpg";

export interface IndustryProfile {
  id: string;
  number: string;
  name: string;
  tagline: string;
  overview: string;
  image: string;
  imageAlt: string;
  applications: string[];
  tapeSolutions: {
    label: string;
    category: TapeCategory;
  }[];
  benefits: {
    title: string;
    detail: string;
  }[];
  useCases: string[];
  icon: React.ReactNode;
}

const INDUSTRY_PROFILES: IndustryProfile[] = [
  {
    id: "automotive",
    number: "01",
    name: "Automotive & Mobility",
    tagline: "OEM Body, Trim & Paint-Shop Bonding",
    overview:
      "High-shear structural acrylic foam, exterior trim mounting, and high-temperature paint masking tapes engineered for Tier-1 & Tier-2 OEM assembly lines.",
    image: automotiveImg,
    imageAlt:
      "3D illustration of automotive vehicle body assembly and exterior trim bonding",
    applications: [
      "Exterior emblem, body-side moulding & rocker panel attachment",
      "OEM bake-oven two-tone paint masking & fine-line striping",
      "NVH rattle damping, door seal & wire harness fleece wrapping",
    ],
    tapeSolutions: [
      { label: "Acrylic VHB Foam Tapes", category: "Foam Tapes" },
      { label: "High-Temp Automotive Masking", category: "Masking Tapes" },
      { label: "PET Double-Sided Bonding", category: "Double-Sided Tapes" },
      { label: "Wire Harness Fleece Tape", category: "Specialty Tapes" },
    ],
    benefits: [
      { title: "Clean Bake Release", detail: "Zero residue up to 150 °C curing cycles" },
      { title: "Vibration Resistance", detail: "Viscoelastic foam absorbs road shock & flex" },
    ],
    useCases: [
      "Bumper spoiler & cladding mounting",
      "EV battery pack thermal insulation",
      "Dashboard bezel & headliner assembly",
    ],
    icon: <CarFront size={19} />,
  },
  {
    id: "electronics",
    number: "02",
    name: "Electronics & Appliances",
    tagline: "Cleanroom Mounting, EMI Shielding & Insulation",
    overview:
      "Thin-profile precision transfer, polyimide high-heat masking, and conductive foil tapes built for tight-tolerance PCB, display, and white-goods assembly.",
    image: electronicsImg,
    imageAlt:
      "3D illustration of electronics circuit board and display bezel manufacturing",
    applications: [
      "Touch panel, LCD bezel & display lens lamination",
      "Reflow wave-solder masking on PCBs & gold contacts",
      "Conductive copper EMI/RFI shielding & appliance cable routing",
    ],
    tapeSolutions: [
      { label: "Clear PET Double-Sided", category: "Double-Sided Tapes" },
      { label: "Kapton Polyimide & Copper Foil", category: "Specialty Tapes" },
      { label: "EVA Cushion & Seal Foam", category: "Foam Tapes" },
    ],
    benefits: [
      { title: "Dielectric Reliability", detail: "High insulation breakdown strength" },
      { title: "Low-Outgassing", detail: "Optically clear & cleanroom-ready carriers" },
    ],
    useCases: [
      "Refrigerator & washer fascia bonding",
      "SMT gold-finger solder masking",
      "Speaker grille & gasket sealing",
    ],
    icon: <Cpu size={19} />,
  },
  {
    id: "construction",
    number: "03",
    name: "Construction & Housing",
    tagline: "Structural Glazing, Cladding & Weathersealing",
    overview:
      "UV-stable acrylic foam glazing, closed-cell weatherseal, and heavy-duty perimeter masking solutions engineered for exterior facades and interior fit-outs.",
    image: constructionImg,
    imageAlt:
      "3D illustration of architectural glass curtain wall, aluminum mullion and sealing layers",
    applications: [
      "Aluminum composite panel (ACP) & curtain-wall spacer bonding",
      "Window perimeter UV weathersealing & acoustic door buffering",
      "Mirror mounting, partition extrusion & exterior stucco masking",
    ],
    tapeSolutions: [
      { label: "EPDM & PE Glazing Foam", category: "Foam Tapes" },
      { label: "High-Bond Double-Sided", category: "Double-Sided Tapes" },
      { label: "UV-Resistant Masking", category: "Masking Tapes" },
    ],
    benefits: [
      { title: "Weather & UV Durability", detail: "Long-term outdoor bond retention" },
      { title: "Thermal Expansion Flex", detail: "Absorbs glass-to-aluminum movement" },
    ],
    useCases: [
      "Curtain-wall transom glazing",
      "Modular partition wall panels",
      "Architectural trim & signage mounting",
    ],
    icon: <Building2 size={19} />,
  },
  {
    id: "packaging",
    number: "04",
    name: "Packaging & Print",
    tagline: "High-Speed Splicing, Carton Sealing & Flexo Plate Mounting",
    overview:
      "High-tack tissue, nonwoven repulpable splicing, and differential-adhesion mounting tapes engineered for automated converting, carton sealing, and pressrooms.",
    image: packagingImg,
    imageAlt:
      "3D illustration of automated carton sealing conveyor and flexographic printing rollers",
    applications: [
      "High-speed corrugated carton sealing & heavy-duty strapping",
      "Web butt-splicing on paper, film & foil converting reels",
      "Flexographic plate cylinder mounting & point-of-sale display trim",
    ],
    tapeSolutions: [
      { label: "Double-Sided Tissue & Differential", category: "Double-Sided Tapes" },
      { label: "Compressible PE Cushion Foam", category: "Foam Tapes" },
      { label: "Industrial Paper Masking", category: "Masking Tapes" },
    ],
    benefits: [
      { title: "Instant Quick-Stick", detail: "Immediate fiber tear on recycled kraft" },
      { title: "Consistent Unwind", detail: "Zero edge-lift on high-speed presses" },
    ],
    useCases: [
      "E-commerce automated box sealing",
      "Continuous roll flying-splice joins",
      "Rigid luxury box & POS display assembly",
    ],
    icon: <Package size={19} />,
  },
  {
    id: "hvac",
    number: "05",
    name: "HVAC & Insulation",
    tagline: "Air-Tight Duct Sealing, Vapor Barrier & Thermal Lagging",
    overview:
      "Dead-soft aluminium foil, reinforced FSK scrim, and closed-cell insulation tapes designed to seal spiral duct joints, chillers, and cleanroom air handlers.",
    image: hvacImg,
    imageAlt:
      "3D illustration of galvanized HVAC spiral ductwork with silver foil seam tape and foam insulation",
    applications: [
      "Galvanized duct seam sealing & FSK foil insulation lagging",
      "Cold-pipe condensation barrier & vapour-tight joint wrapping",
      "Compressor acoustic enclosure & chiller cabinet gasketing",
    ],
    tapeSolutions: [
      { label: "Aluminium Foil & Scrim Tapes", category: "Specialty Tapes" },
      { label: "Closed-Cell EPDM & EVA Foam", category: "Foam Tapes" },
      { label: "Cold-Weather Acrylic Bonding", category: "Double-Sided Tapes" },
    ],
    benefits: [
      { title: "Moisture & Vapor Seal", detail: "Zero air leakage across flange seams" },
      { title: "Wide Thermal Span", detail: "Stable adhesion from -30 °C to +120 °C" },
    ],
    useCases: [
      "Spiral & rectangular duct joints",
      "Chilled-water pipe insulation wraps",
      "AHU cabinet vibration isolation",
    ],
    icon: <ThermometerSnowflake size={19} />,
  },
  {
    id: "metals",
    number: "06",
    name: "Precision Metals & Equipment",
    tagline: "Powder-Coat Masking, Surface Protection & Fabrication",
    overview:
      "Green polyester powder-coat masking, low-tack stainless surface protection films, and structural bonding tapes for sheet-metal shops and machinery builders.",
    image: metalsImg,
    imageAlt:
      "3D illustration of CNC-machined metal brackets, sheet metal housing and surface protection film",
    applications: [
      "Clean powder-coat, e-coat & anodizing masking up to 220 °C",
      "Anti-scratch protection film for brushed steel & anodized sheets",
      "Control cabinet stiffener bonding, nameplates & gasket sealing",
    ],
    tapeSolutions: [
      { label: "Green Powder-Coat Masking", category: "Masking Tapes" },
      { label: "Surface Protection & Glass Cloth", category: "Specialty Tapes" },
      { label: "High-Shear Double-Sided", category: "Double-Sided Tapes" },
      { label: "Industrial Seal Foam", category: "Foam Tapes" },
    ],
    benefits: [
      { title: "Sharp Paint Lines", detail: "Zero bleed-through during oven bake" },
      { title: "Scratch-Free Transit", detail: "Clean peel after laser cutting & bending" },
    ],
    useCases: [
      "Electrical enclosure powder coating",
      "Laser-cut stainless steel fabrication",
      "Heavy machinery nameplate mounting",
    ],
    icon: <Wrench size={19} />,
  },
];

interface IndustriesSectionProps {
  onDiscussApplication: () => void;
  onSelectCategory?: (category: TapeCategory) => void;
}

export function IndustriesSection({
  onDiscussApplication,
  onSelectCategory,
}: IndustriesSectionProps) {
  const [activeId, setActiveId] = useState<string>(INDUSTRY_PROFILES[0].id);

  const activeIndustry =
    INDUSTRY_PROFILES.find((item) => item.id === activeId) ?? INDUSTRY_PROFILES[0];

  return (
    <section className="industries section" id="industries">
      <div className="industries-ambient" aria-hidden="true" />
      <div className="industries-grid-shell">
        <div className="industries-left">
          <div className="industries-copy">
            <span className="eyebrow eyebrow--industry-light">
              <span /> Industries served
            </span>
            <h2>Where precision matters, we perform.</h2>
            <p>
              Our tapes are trusted across high-output industries where consistency, traceability
              and dependable performance are non-negotiable.
            </p>
          </div>

          <div
            className="industry-selector-list"
            role="tablist"
            aria-label="Industries served by Motobond Industries"
          >
            {INDUSTRY_PROFILES.map((industry) => {
              const isSelected = industry.id === activeIndustry.id;
              return (
                <button
                  key={industry.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`industry-tab-item ${isSelected ? "is-active" : ""}`}
                  onClick={() => setActiveId(industry.id)}
                >
                  <span className="industry-tab-num">{industry.number}</span>
                  <span className="industry-tab-icon">{industry.icon}</span>
                  <span className="industry-tab-label">
                    <strong>{industry.name}</strong>
                    <small>{industry.tagline}</small>
                  </span>
                  <ArrowRight className="industry-tab-arrow" size={17} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="industries-right" role="tabpanel" aria-label={activeIndustry.name}>
          <article className="industry-spotlight-card" key={activeIndustry.id}>
            <div className="industry-visual-stage">
              <img src={activeIndustry.image} alt={activeIndustry.imageAlt} />
              <div className="industry-visual-overlay" />
              <div className="industry-visual-badge">
                <span>Sector {activeIndustry.number}</span>
                <strong>{activeIndustry.name}</strong>
              </div>
            </div>

            <div className="industry-spotlight-body">
              <div className="industry-spotlight-head">
                <div className="industry-title-group">
                  <span className="industry-tagline-pill">{activeIndustry.tagline}</span>
                  <h3>{activeIndustry.name}</h3>
                </div>
              </div>

              <p className="industry-overview-text">{activeIndustry.overview}</p>

              <div className="industry-detail-columns">
                <div className="industry-detail-block">
                  <h4>
                    <Layers size={15} /> Key Tape Applications
                  </h4>
                  <ul className="industry-bullet-list">
                    {activeIndustry.applications.map((app) => (
                      <li key={app}>
                        <CheckCircle2 size={14} />
                        <span>{app}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="industry-detail-block">
                  <h4>
                    <ShieldCheck size={15} /> Industry Benefits &amp; Use Cases
                  </h4>
                  <div className="industry-benefits-grid">
                    {activeIndustry.benefits.map((benefit) => (
                      <div className="industry-benefit-chip" key={benefit.title}>
                        <strong>{benefit.title}</strong>
                        <span>{benefit.detail}</span>
                      </div>
                    ))}
                  </div>
                  <div className="industry-usecase-pills">
                    {activeIndustry.useCases.map((useCase) => (
                      <span key={useCase}>{useCase}</span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="industry-solutions-bar">
                <span className="industry-solutions-label">Suitable Tape Solutions</span>
                <div className="industry-solution-chips">
                  {activeIndustry.tapeSolutions.map((sol) =>
                    onSelectCategory ? (
                      <button
                        key={sol.label}
                        type="button"
                        className="industry-solution-btn"
                        onClick={() => onSelectCategory(sol.category)}
                      >
                        <span>{sol.label}</span>
                        <ArrowRight size={13} />
                      </button>
                    ) : (
                      <span className="industry-solution-btn" key={sol.label}>
                        {sol.label}
                      </span>
                    )
                  )}
                </div>
              </div>

              <div className="industry-cta-row">
                <button
                  type="button"
                  className="btn-primary industry-cta-btn"
                  onClick={onDiscussApplication}
                >
                  Discuss your application <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

export default IndustriesSection;
