import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BadgePercent,
  Boxes,
  Building2,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  Disc,
  Download,
  FileText,
  Gauge,
  Hash,
  History,
  Layers,
  LayoutDashboard,
  Loader2,
  MinusCircle,
  PackageCheck,
  PackagePlus,
  PlusCircle,
  Ruler,
  ScanBarcode,
  ScanLine,
  Scissors,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  User,
  UserCheck,
  Warehouse,
} from "lucide-react";
import adminWarehouse from "./assets/admin-warehouse.png";
import employeeOperations from "./assets/employee-operations.png";
import factoryImage from "./assets/motobond-factory.png";
import {
  CategoryListingPage,
  ProductDetailsPage,
  ProductsOverviewSection,
} from "./components/ProductsCatalog";
import IndustriesSection from "./components/IndustriesSection";
import EmployeeInventoryStage from "./components/EmployeeInventoryStage";
import AdminInventoryStage from "./components/AdminInventoryStage";
import VendorsManagement from "./components/VendorsManagement";
import PurchaseHistoryView from "./components/PurchaseHistoryView";
import StockMovementsView from "./components/StockMovementsView";
import LowStockAlertsView from "./components/LowStockAlertsView";
import ProductCatalogManager from "./components/ProductCatalogManager";
import HeroScrollTapeAnimation from "./components/HeroScrollTapeAnimation";
import PortalLoginModal from "./components/PortalLoginModal";
import {
  CATEGORY_LIST,
  loadInventoryDatabase,
  TapeCategory,
  TapeProduct,
} from "./data/inventoryDb";
import {
  loadVendorDatabase,
  type VendorRecord,
} from "./data/vendorDb";
import { tapeImages, TapeImageKey } from "./data/tapeImages";
import {
  authApi,
  clearAuthSession,
  cutsApi,
  enquiriesApi,
  getAuthToken,
  getStoredAuthUser,
  inventoryApi,
  movementsApi,
  productsApi,
  purchasesApi,
  setUnauthorizedHandler,
  vendorsApi,
  type ApiPurchaseReceipt,
  type ApiRoll,
  type ApiStockMovement,
  type AuthUser,
} from "./services/api";

type Portal = "website" | "employee" | "admin";
type IconName =
  | "arrow"
  | "box"
  | "chart"
  | "check"
  | "chevron"
  | "clock"
  | "close"
  | "cut"
  | "dashboard"
  | "filter"
  | "history"
  | "layers"
  | "menu"
  | "package"
  | "plus"
  | "search"
  | "shield"
  | "truck"
  | "users"
  | "warning";

const iconPaths: Record<IconName, React.ReactNode> = {
  arrow: (
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>
  ),
  box: (
    <>
      <path d="m21 8-9-5-9 5 9 5 9-5Z" />
      <path d="m3 8 9 5 9-5" />
      <path d="M3 8v8l9 5 9-5V8" />
      <path d="M12 13v8" />
    </>
  ),
  chart: (
    <>
      <path d="M4 19V9" />
      <path d="M10 19V5" />
      <path d="M16 19v-7" />
      <path d="M22 19H2" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  close: (
    <>
      <path d="m6 6 12 12" />
      <path d="M18 6 6 18" />
    </>
  ),
  cut: (
    <>
      <circle cx="6" cy="7" r="3" />
      <circle cx="6" cy="17" r="3" />
      <path d="m8.6 8.5 12 6.5" />
      <path d="m8.6 15.5 12-6.5" />
    </>
  ),
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  filter: (
    <>
      <path d="M4 6h16" />
      <path d="M7 12h10" />
      <path d="M10 18h4" />
    </>
  ),
  history: (
    <>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  layers: (
    <>
      <path d="m12 2 9 5-9 5-9-5 9-5Z" />
      <path d="m3 12 9 5 9-5" />
      <path d="m3 17 9 5 9-5" />
    </>
  ),
  menu: (
    <>
      <path d="M4 6h16" />
      <path d="M4 12h16" />
      <path d="M4 18h16" />
    </>
  ),
  package: (
    <>
      <path d="M16.5 9.4 7.6 4.3" />
      <path d="M21 16V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
      <path d="M3.3 7 12 12l8.7-5" />
      <path d="M12 22V12" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  shield: (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
  truck: (
    <>
      <path d="M10 17h4V5H2v12h3" />
      <path d="M14 9h4l4 4v4h-3" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="16.5" cy="17.5" r="2.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.9" />
      <path d="M16 3.1a4 4 0 0 1 0 7.8" />
    </>
  ),
  warning: (
    <>
      <path d="m12 3 10 18H2L12 3Z" />
      <path d="M12 9v5" />
      <path d="M12 18h.01" />
    </>
  ),
};

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  );
}

function Logo({ light = false, onClick }: { light?: boolean; onClick?: () => void }) {
  return (
    <button
      className={`logo ${light ? "logo--light" : ""}`}
      onClick={() => {
        onClick?.();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }}
    >
      <span className="logo-mark">
        <span />
      </span>
      <span className="logo-text">
        MOTOBOND<small>INDUSTRIES</small>
      </span>
    </button>
  );
}

const Button = ({
  children,
  secondary = false,
  onClick,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  secondary?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) => (
  <button
    type={type}
    disabled={disabled}
    className={`button ${secondary ? "button--secondary" : ""}`}
    onClick={onClick}
  >
    {children}
  </button>
);

type CatalogView =
  | { mode: "overview" }
  | { mode: "category"; category: TapeCategory }
  | { mode: "product"; sku: string };

function Landing({
  openPortal,
  products,
}: {
  openPortal: (portal: "employee" | "admin") => void;
  products: TapeProduct[];
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [catalogView, setCatalogView] = useState<CatalogView>({ mode: "overview" });
  const [enquiryName, setEnquiryName] = useState("");
  const [enquiryCompany, setEnquiryCompany] = useState("");
  const [enquiryEmail, setEnquiryEmail] = useState("");
  const [enquiryPhone, setEnquiryPhone] = useState("");
  const [enquiryDetails, setEnquiryDetails] = useState("");
  const [enquiryTopic, setEnquiryTopic] = useState("Product enquiry");
  const [enquirySending, setEnquirySending] = useState(false);
  const [enquiryError, setEnquiryError] = useState("");

  const scroll = (id: string) => {
    setMobileOpen(false);
    if (catalogView.mode !== "overview") {
      setCatalogView({ mode: "overview" });
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        });
      });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const openCategory = (category: TapeCategory) => {
    setCatalogView({ mode: "category", category });
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openProduct = (sku: string) => {
    setCatalogView({ mode: "product", sku });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const backToOverviewProducts = () => {
    setCatalogView({ mode: "overview" });
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
      });
    });
  };

  const handleRequestQuote = (product: TapeProduct) => {
    setSent(false);
    setEnquiryTopic("Request a quote");
    setEnquiryDetails(
      `Quote & sample request for ${product.name} (${product.sku}) — ${product.width} × ${product.thickness}, ${product.standardLength} standard roll.`,
    );
    scroll("contact");
  };

  const selectedProduct =
    catalogView.mode === "product"
      ? products.find((p) => p.sku === catalogView.sku) ?? products[0]
      : null;

  return (
    <div className="landing">
      <header className="site-header">
        <Logo onClick={() => setCatalogView({ mode: "overview" })} />
        <nav className={mobileOpen ? "open" : ""}>
          {["about", "products", "industries", "capabilities", "contact"].map((item) => (
            <button key={item} onClick={() => scroll(item)}>
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </nav>
        <div className="header-actions">
          <button className="portal-link" onClick={() => openPortal("employee")}>
            Employee Portal
          </button>
          <button className="portal-link portal-link--filled" onClick={() => openPortal("admin")}>
            Admin Portal <Icon name="arrow" size={16} />
          </button>
        </div>
        <button
          className="mobile-menu"
          aria-label="Toggle navigation"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <Icon name={mobileOpen ? "close" : "menu"} size={22} />
        </button>
      </header>

      {catalogView.mode === "category" ? (
        <main>
          <CategoryListingPage
            category={catalogView.category}
            products={products}
            onSelectCategory={openCategory}
            onSelectProduct={openProduct}
            onBackToOverview={backToOverviewProducts}
          />
        </main>
      ) : catalogView.mode === "product" && selectedProduct ? (
        <main>
          <ProductDetailsPage
            product={selectedProduct}
            allProducts={products}
            onBackToCategory={openCategory}
            onBackToOverview={backToOverviewProducts}
            onSelectProduct={openProduct}
            onRequestQuote={handleRequestQuote}
          />
        </main>
      ) : (
        <main>
          <section className="hero">
            <HeroScrollTapeAnimation
              imageSrc={factoryImage}
              alt="Precision industrial tape manufacturing line"
            />
            <div className="hero-overlay" />
            <div className="hero-content">
              <span className="eyebrow eyebrow--light">
                <span /> Precision. Performance. Partnership.
              </span>
              <h1>
                Industrial tapes.
                <br />
                <em>Engineered to hold.</em>
              </h1>
              <p>
                High-performance adhesive solutions manufactured for demanding industries, exact
                specifications, and dependable supply chains.
              </p>
              <div className="hero-buttons">
                <Button onClick={() => scroll("products")}>
                  Explore our products <Icon name="arrow" />
                </Button>
                <button className="text-button" onClick={() => scroll("contact")}>
                  Request a quote <Icon name="arrow" />
                </button>
              </div>
              <div className="hero-stats">
                <div>
                  <strong>20+</strong>
                  <span>Years of expertise</span>
                </div>
                <div>
                  <strong>48h</strong>
                  <span>Fast dispatch</span>
                </div>
                <div>
                  <strong>99.4%</strong>
                  <span>Quality acceptance</span>
                </div>
              </div>
            </div>
          </section>

          <section className="intro section" id="about">
            <div>
              <span className="eyebrow">
                <span /> Built for industry
              </span>
              <h2>Bonding performance to business reliability.</h2>
            </div>
            <div className="intro-copy">
              <p>
                Motobond Industries manufactures and supplies technically advanced adhesive tapes
                for critical industrial applications. From material selection to precision
                converting, every roll is built around your process.
              </p>
              <a onClick={() => scroll("capabilities")}>
                Discover our capabilities <Icon name="arrow" size={16} />
              </a>
            </div>
          </section>

          <ProductsOverviewSection products={products} onSelectCategory={openCategory} />

          <IndustriesSection
            onDiscussApplication={() => scroll("contact")}
            onSelectCategory={openCategory}
          />

          <section className="capabilities section" id="capabilities">
            <div className="section-heading">
              <div>
                <span className="eyebrow">
                  <span /> Manufacturing excellence
                </span>
                <h2>Controlled from raw material to final roll.</h2>
              </div>
              <p>
                Disciplined processes, modern converting equipment and stringent quality checks
                deliver consistency at every scale.
              </p>
            </div>
            <div className="capability-grid">
              {[
                [
                  "cut",
                  "Precision converting",
                  "Slitting, rewinding and die-cutting to exact dimensional tolerances.",
                ],
                [
                  "shield",
                  "Verified quality",
                  "Batch-level inspection and complete roll traceability at every stage.",
                ],
                [
                  "layers",
                  "Material expertise",
                  "The right adhesive, carrier and liner combination for your application.",
                ],
                [
                  "truck",
                  "Reliable fulfilment",
                  "Responsive planning and dependable delivery across your supply network.",
                ],
              ].map(([icon, title, copy]) => (
                <article key={title}>
                  <span className="icon-box">
                    <Icon name={icon as IconName} size={22} />
                  </span>
                  <h3>{title}</h3>
                  <p>{copy}</p>
                </article>
              ))}
            </div>
            <div className="standards">
              <span>QUALITY STANDARDS</span>
              <strong>ISO 9001:2015</strong>
              <i />
              <strong>RoHS COMPLIANT</strong>
              <i />
              <strong>REACH READY</strong>
              <i />
              <strong>LOT TRACEABLE</strong>
            </div>
          </section>

          <section className="contact section" id="contact">
            <div className="contact-copy">
              <span className="eyebrow eyebrow--light">
                <span /> Start a conversation
              </span>
              <h2>Let’s engineer a better bond.</h2>
              <p>
                Tell us about your application, dimensions and operating conditions. Our team will
                help identify the right tape solution.
              </p>
              <div className="contact-detail">
                <span>01</span>
                <div>
                  <small>EMAIL</small>
                  <strong>sales@motobondindustries.com</strong>
                </div>
              </div>
              <div className="contact-detail contact-detail--support">
                <span>02</span>
                <div>
                  <small>ENQUIRY SUPPORT</small>
                  <strong>Dedicated Support for Every Enquiry</strong>
                </div>
              </div>
            </div>
            <form
              className="contact-form"
              onSubmit={async (e) => {
                e.preventDefault();
                setEnquiryError("");
                setEnquirySending(true);
                try {
                  await enquiriesApi.submit({
                    fullName: enquiryName,
                    company: enquiryCompany,
                    workEmail: enquiryEmail,
                    phone: enquiryPhone,
                    topic: enquiryTopic,
                    message: enquiryDetails,
                  });
                  setSent(true);
                  setEnquiryName("");
                  setEnquiryCompany("");
                  setEnquiryEmail("");
                  setEnquiryPhone("");
                  setEnquiryDetails("");
                } catch (err) {
                  setEnquiryError(
                    err instanceof Error
                      ? err.message
                      : "Could not submit enquiry. Please try again.",
                  );
                } finally {
                  setEnquirySending(false);
                }
              }}
            >
              {sent ? (
                <div className="form-success">
                  <span>
                    <Icon name="check" size={28} />
                  </span>
                  <h3>Enquiry received</h3>
                  <p>Thank you. Our dedicated support team will connect with you shortly.</p>
                  <Button secondary onClick={() => setSent(false)}>
                    Send another enquiry
                  </Button>
                </div>
              ) : (
                <>
                  <div className="field-row">
                    <label>
                      Full name
                      <input
                        required
                        value={enquiryName}
                        onChange={(e) => setEnquiryName(e.target.value)}
                        placeholder="Your name"
                      />
                    </label>
                    <label>
                      Company
                      <input
                        required
                        value={enquiryCompany}
                        onChange={(e) => setEnquiryCompany(e.target.value)}
                        placeholder="Company name"
                      />
                    </label>
                  </div>
                  <div className="field-row">
                    <label>
                      Work email
                      <input
                        required
                        type="email"
                        value={enquiryEmail}
                        onChange={(e) => setEnquiryEmail(e.target.value)}
                        placeholder="name@company.com"
                      />
                    </label>
                    <label>
                      Phone
                      <input
                        value={enquiryPhone}
                        onChange={(e) => setEnquiryPhone(e.target.value)}
                        placeholder="+91 00000 00000"
                      />
                    </label>
                  </div>
                  <label>
                    What can we help with?
                    <select
                      value={enquiryTopic}
                      onChange={(e) => setEnquiryTopic(e.target.value)}
                    >
                      <option>Product enquiry</option>
                      <option>Custom converting</option>
                      <option>Request a quote</option>
                      <option>Vendor enquiry</option>
                    </select>
                  </label>
                  <label>
                    Application details
                    <textarea
                      required
                      rows={4}
                      value={enquiryDetails}
                      onChange={(e) => setEnquiryDetails(e.target.value)}
                      placeholder="Tell us about your tape requirement..."
                    />
                  </label>
                  {enquiryError && (
                    <p
                      role="alert"
                      style={{
                        color: "#b91c1c",
                        background: "#fef2f2",
                        border: "1px solid #fecaca",
                        borderRadius: 6,
                        padding: "8px 10px",
                        fontSize: 12,
                        marginBottom: 12,
                      }}
                    >
                      {enquiryError}
                    </p>
                  )}
                  <Button type="submit" disabled={enquirySending}>
                    {enquirySending ? "Submitting..." : "Submit enquiry"} <Icon name="arrow" />
                  </Button>
                </>
              )}
            </form>
          </section>
        </main>
      )}

      <footer>
        <div className="footer-main">
          <div>
            <Logo light onClick={() => setCatalogView({ mode: "overview" })} />
            <p>Industrial adhesive tape solutions engineered for reliable performance.</p>
          </div>
          <div>
            <small>COMPANY</small>
            <button onClick={() => scroll("about")}>About us</button>
            <button onClick={() => scroll("capabilities")}>Capabilities</button>
            <button onClick={() => scroll("industries")}>Industries</button>
          </div>
          <div>
            <small>PRODUCTS</small>
            {CATEGORY_LIST.map((cat) => (
              <button key={cat.category} onClick={() => openCategory(cat.category)}>
                {cat.category}
              </button>
            ))}
          </div>
          <div>
            <small>PORTALS</small>
            <button onClick={() => openPortal("employee")}>Employee portal</button>
            <button onClick={() => openPortal("admin")}>Admin portal</button>
          </div>
        </div>
        <div className="footer-social" aria-label="Social media and contact links">
          <button
            type="button"
            className="footer-social-link"
            aria-label="Instagram"
            title="Instagram — Connect via enquiry form"
            onClick={() => scroll("contact")}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
              <circle cx="12" cy="12" r="4.2" />
              <circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none" />
            </svg>
          </button>
          <button
            type="button"
            className="footer-social-link"
            aria-label="WhatsApp"
            title="WhatsApp — Connect via enquiry form"
            onClick={() => scroll("contact")}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M20.5 11.6a8.6 8.6 0 0 1-12.7 7.55L3 20.5l1.4-4.65A8.6 8.6 0 1 1 20.5 11.6Z" />
              <path d="M9.6 8.8c-.2-.45-.4-.46-.6-.47h-.5c-.2 0-.5.08-.75.35s-.98.96-.98 2.34 1 2.71 1.14 2.9c.14.19 1.93 3.09 4.77 4.21 2.36.93 2.84.74 3.35.7.51-.05 1.65-.67 1.88-1.32.23-.65.23-1.2.16-1.32-.07-.12-.26-.19-.54-.33s-1.65-.81-1.9-.9c-.26-.1-.44-.14-.63.14-.18.28-.72.9-.88 1.09-.16.18-.32.2-.6.07-.28-.14-1.18-.44-2.25-1.39-.83-.74-1.39-1.66-1.56-1.94-.16-.28-.02-.43.12-.57.12-.12.28-.33.42-.49.14-.16.19-.28.28-.47.1-.18.05-.35-.02-.49-.07-.14-.62-1.54-.86-2.1Z" fill="currentColor" stroke="none" />
            </svg>
          </button>
          <a
            className="footer-social-link"
            href="mailto:sales@motobondindustries.com"
            aria-label="Email sales@motobondindustries.com"
            title="Email sales@motobondindustries.com"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="4.5" width="19" height="15" rx="2.5" />
              <path d="m3.5 6.5 8.5 6 8.5-6" />
            </svg>
          </a>
          <button
            type="button"
            className="footer-social-link"
            aria-label="LinkedIn"
            title="LinkedIn — Connect via enquiry form"
            onClick={() => scroll("contact")}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2.5" y="2.5" width="19" height="19" rx="4" />
              <path d="M8 10.5v6.5" />
              <circle cx="8" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
              <path d="M12 17v-6.5" />
              <path d="M12 13.2a2.6 2.6 0 0 1 5 0V17" />
            </svg>
          </button>
        </div>
        <div className="footer-bottom">
          <span>© 2025 Motobond Industries. All rights reserved.</span>
          <span>Precision engineered. Responsibly delivered.</span>
        </div>
      </footer>
    </div>
  );
}

type MovementRow = [string, string, string, string, string];

interface AuditMeta {
  sku: string;
  previousMetres: number;
  updatedMetres: number;
  rollsDelta?: number;
  employee: string;
}

const initialMovements: MovementRow[] = [
  ["Today, 10:42", "Motobond AF-901 Structural Emblem Acrylic Foam Tape 0.8mm", "RL-240184", "-12 m", "Tape cut"],
  ["Today, 09:18", "Motobond HT-601 160°C Bake Oven Masking Tape 19mm", "RL-240201", "+48 m", "Stock receipt"],
  ["Yesterday, 16:35", "Motobond SP-1601 Blue Transit Chrome Surface Protection Tape 50mm", "RL-240176", "-8 m", "Tape cut"],
  ["Yesterday, 11:20", "Motobond DS-101 Interior Trim Tissue Tape 12mm", "RL-240193", "-2 m", "Adjustment"],
  ["20 Jun, 14:05", "Motobond PV-1501 Black Flame-Retardant PVC Electrical Tape 19mm", "RL-240162", "+17 m", "Stock receipt"],
];

function computeAnalytics(products: TapeProduct[], movements: MovementRow[]) {
  const inventoryTotals = products.reduce(
    (totals, product) => ({
      rolls: totals.rolls + product.rolls,
      metres: totals.metres + product.metres,
      value: totals.value + product.metres * product.unitValue,
    }),
    { rolls: 0, metres: 0, value: 0 },
  );

  const movementTotals = movements.reduce(
    (totals, movement) => {
      const quantity = Math.abs(Number.parseFloat(movement[3]));
      if (movement[4] === "Stock receipt") totals.received += quantity;
      if (movement[4] === "Tape cut") totals.used += quantity;
      return totals;
    },
    { received: 0, used: 0 },
  );

  const monthlyInventory = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((month, index) => {
    const progression = 0.72 + index * 0.056;
    return {
      month,
      metres: Math.round(inventoryTotals.metres * progression),
      value: Math.round(inventoryTotals.value * progression),
      received: Math.round(movementTotals.received * (0.68 + index * 0.11)),
      used: Math.round(movementTotals.used * (0.74 + index * 0.08)),
    };
  });

  const categoryTotalsMap = new Map<TapeCategory, { name: string; metres: number; rolls: number; value: number }>();
  for (const cat of CATEGORY_LIST) {
    categoryTotalsMap.set(cat.category, { name: cat.category, metres: 0, rolls: 0, value: 0 });
  }
  for (const product of products) {
    const entry = categoryTotalsMap.get(product.category);
    if (entry) {
      entry.metres += product.metres;
      entry.rolls += product.rolls;
      entry.value += product.metres * product.unitValue;
    }
  }
  const categoryInventory = Array.from(categoryTotalsMap.values());

  const activityByDay = movements.reduce<
    Record<string, { day: string; cuts: number; receipts: number }>
  >((activity, movement) => {
    const day = movement[0].split(",")[0];
    activity[day] ??= { day, cuts: 0, receipts: 0 };
    const quantity = Math.abs(Number.parseFloat(movement[3]));
    if (movement[4] === "Tape cut") activity[day].cuts += quantity;
    if (movement[4] === "Stock receipt") activity[day].receipts += quantity;
    return activity;
  }, {});

  const dailyActivity = Object.values(activityByDay);
  const lowStockProducts = products.filter((p) => p.status !== "Healthy");

  return {
    inventoryTotals,
    monthlyInventory,
    categoryInventory,
    dailyActivity,
    lowStockProducts,
  };
}

const chartColors = ["#FD3706", "#222026", "#77747A", "#AAA8AC", "#DBDBDB"];

const employeeNav = [
  ["Dashboard", "dashboard"],
  ["Inventory", "package"],
  ["Add Stock", "plus"],
  ["Tape Cutting", "cut"],
  ["Stock History", "history"],
] as [string, IconName][];
const adminNav = [
  ["Dashboard", "dashboard"],
  ["Inventory", "package"],
  ["Products", "box"],
  ["Vendors", "users"],
  ["Purchase History", "history"],
  ["Stock Movements", "layers"],
  ["Low Stock Alerts", "warning"],
] as [string, IconName][];

function Sidebar({
  portal,
  active,
  setActive,
  close,
  userName,
}: {
  portal: "employee" | "admin";
  active: string;
  setActive: (name: string) => void;
  close: () => void;
  userName?: string;
}) {
  const isEmployee = portal === "employee";
  const nav = isEmployee ? employeeNav : adminNav;
  const employeeIcons: Record<string, React.ReactNode> = {
    Dashboard: <LayoutDashboard size={17} />,
    Inventory: <Boxes size={17} />,
    "Add Stock": <PackagePlus size={17} />,
    "Tape Cutting": <Scissors size={17} />,
    "Stock History": <History size={17} />,
  };

  return (
    <aside className={`sidebar ${isEmployee ? "sidebar--employee" : ""}`}>
      {isEmployee && (
        <div className="sidebar-emp-bg" aria-hidden="true">
          <div className="sidebar-emp-glow" />
          <svg className="sidebar-emp-svg" viewBox="0 0 246 420" fill="none">
            <circle cx="210" cy="340" r="120" stroke="#ffffff" strokeOpacity="0.06" />
            <circle
              cx="210"
              cy="340"
              r="86"
              stroke="#FD3706"
              strokeOpacity="0.18"
              strokeDasharray="4 6"
            />
            <circle cx="210" cy="340" r="48" stroke="#ffffff" strokeOpacity="0.08" />
            <path d="M90 340 L0 340" stroke="#FD3706" strokeOpacity="0.22" />
            <path d="M24 90 H222" stroke="#ffffff" strokeOpacity="0.05" strokeDasharray="3 5" />
          </svg>
        </div>
      )}
      <div className="sidebar-brand">
        <Logo light />
        <button onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="workspace-label">
        <span>{portal === "admin" ? "ADMIN WORKSPACE" : "EMPLOYEE OPERATIONS PORTAL"}</span>
        <strong>{portal === "admin" ? "Inventory Control" : "Warehouse Floor Hub"}</strong>
      </div>
      <nav>
        {nav.map(([name, icon]) => (
          <button
            className={active === name ? "active" : ""}
            key={name}
            onClick={() => {
              setActive(name);
              close();
            }}
          >
            <span className="nav-icon-wrap">
              {isEmployee ? employeeIcons[name] ?? <Icon name={icon} /> : <Icon name={icon} />}
            </span>
            <span>{name}</span>
            {active === name && <i />}
          </button>
        ))}
      </nav>
      <div className="sidebar-help">
        <Icon name="shield" />
        <div>
          <strong>Need assistance?</strong>
          <span>View operating guide</span>
        </div>
        <Icon name="chevron" size={15} />
      </div>
      <div className="user-card">
        <span>{portal === "admin" ? "SH" : (userName || "IO").slice(0, 2).toUpperCase()}</span>
        <div>
          <strong>{portal === "admin" ? "Sharan" : userName || "Inventory Operator"}</strong>
          <small>{portal === "admin" ? "Administrator" : "Warehouse Operations"}</small>
        </div>
        <Icon name="chevron" size={15} />
      </div>
    </aside>
  );
}

function Topbar({
  title,
  portal,
  openMenu,
  exit,
  onLogout,
  alertCount,
  onAlertClick,
}: {
  title: string;
  portal: string;
  openMenu: () => void;
  exit: () => void;
  onLogout: () => void;
  alertCount: number;
  onAlertClick: () => void;
}) {
  return (
    <header className="topbar">
      <div>
        <button className="topbar-menu" onClick={openMenu}>
          <Icon name="menu" />
        </button>
        <div>
          <span>{portal} PORTAL</span>
          <h1>{title}</h1>
        </div>
      </div>
      <div className="topbar-right">
        <span className="live-dot">
          <i /> System live
        </span>
        <button className="notification" onClick={onAlertClick} title="Low stock alerts">
          <Icon name="warning" />
          <i>{alertCount}</i>
        </button>
        <button className="exit-site" onClick={exit}>
          Company website <Icon name="arrow" size={16} />
        </button>
        <button className="exit-site" onClick={onLogout} title="Sign out">
          Sign out
        </button>
      </div>
    </header>
  );
}

function KpiCard({
  icon,
  label,
  value,
  meta,
  spark,
  warn = false,
  visualSrc,
  visualAlt = "",
  themeClass = "",
}: {
  icon: IconName;
  label: string;
  value: string;
  meta: string;
  spark: number[];
  warn?: boolean;
  visualSrc?: string;
  visualAlt?: string;
  themeClass?: string;
}) {
  const sparkData = spark.map((point, index) => ({ index, point }));
  return (
    <article className={`kpi ${warn ? "kpi--warn" : ""} ${themeClass}`}>
      {visualSrc && (
        <div className="emp-kpi-visual" aria-hidden="true">
          <img src={visualSrc} alt={visualAlt} />
        </div>
      )}
      <div className="kpi-top">
        <span className="icon-box">
          <Icon name={icon} />
        </span>
        <span className="kpi-live">
          <i /> LIVE
        </span>
      </div>
      <span>{label}</span>
      <div className="kpi-value">
        <strong>{value}</strong>
        <div className="mini-chart" aria-hidden="true">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData}>
              <Line
                type="monotone"
                dataKey="point"
                stroke={warn ? "#FD3706" : "#222026"}
                strokeWidth={2}
                dot={false}
                isAnimationActive
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <p>
        {warn ? (
          <>
            <Icon name="warning" size={14} /> {meta}
          </>
        ) : (
          <>
            <b>
              <ArrowUpRight size={12} /> Live data
            </b>{" "}
            {meta}
          </>
        )}
      </p>
      <span className="kpi-accent" />
    </article>
  );
}

function DashboardHero({
  portal,
  movementsCount,
  totalProducts = 200,
  totalRolls = 0,
}: {
  portal: "employee" | "admin";
  movementsCount: number;
  totalProducts?: number;
  totalRolls?: number;
}) {
  const isAdmin = portal === "admin";
  if (!isAdmin) {
    return (
      <section className="dashboard-hero dashboard-hero--employee emp-hero">
        <div className="emp-hero-backdrop" aria-hidden="true">
          <img src={employeeOperations} alt="" />
          <div className="emp-hero-grid" />
          <div className="emp-hero-glow emp-hero-glow--left" />
          <div className="emp-hero-glow emp-hero-glow--right" />
        </div>

        <div className="emp-hero-copy">
          <span className="emp-hero-badge">
            <i />
            <ScanLine size={13} />
            <span>MOTOBOND WAREHOUSE OPERATIONS</span>
          </span>

          <h2>Inventory Operations Dashboard</h2>
          <p className="emp-hero-subheading">
            Every Roll. Every Metre. <span>Under Control.</span>
          </p>

          <div className="emp-hero-telemetry">
            <div className="emp-telemetry-chip emp-telemetry-chip--live">
              <Activity size={13} />
              <span>All systems operational</span>
            </div>
            <div className="emp-telemetry-chip">
              <strong>{totalProducts}</strong>
              <span>Active SKUs</span>
            </div>
            <div className="emp-telemetry-chip">
              <strong>{totalRolls.toLocaleString()}</strong>
              <span>Rolls tracked</span>
            </div>
            <div className="emp-telemetry-chip">
              <strong>{movementsCount}</strong>
              <span>Movements today</span>
            </div>
          </div>
        </div>

        <div className="emp-hero-stage" aria-hidden="true">
          <div className="emp-stage-ring" />
          <div className="emp-roll-card emp-roll-card--back-top">
            <img src={tapeImages["ds-pet"]} alt="Double-sided PET adhesive tape roll" />
            <div>
              <small>DOUBLE-SIDED PET</small>
              <strong>MB-DS-102 · 0.20 mm</strong>
            </div>
          </div>

          <div className="emp-roll-card emp-roll-card--main">
            <div className="emp-roll-badge">LIVE ROLL VISUAL</div>
            <img src={tapeImages["foam-acrylic"]} alt="Acrylic foam mounting tape roll" />
            <div className="emp-roll-meta">
              <div>
                <small>ACRYLIC FOAM CORE</small>
                <strong>VHB Grade · 1.10 mm</strong>
              </div>
              <span>TRACEABLE</span>
            </div>
          </div>

          <div className="emp-roll-card emp-roll-card--back-bottom">
            <img src={tapeImages["spec-alufoil"]} alt="Industrial aluminium foil tape roll" />
            <div>
              <small>THERMAL FOIL</small>
              <strong>48 mm × 45 m</strong>
            </div>
          </div>

          <div className="emp-hud-glass">
            <div className="emp-hud-head">
              <span>ACTIVE CUT PRECISION</span>
              <b>±0.1 m</b>
            </div>
            <div className="emp-hud-bar">
              <i />
            </div>
            <div className="emp-hud-foot">
              <code>RL-240184</code>
              <span>42.00 m avail</span>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-hero dashboard-hero--admin">
      <div className="hero-pattern" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <div className="dashboard-hero-copy">
        <span className="hero-kicker">
          <Warehouse size={14} />
          LIVE OPERATIONS COMMAND
        </span>
        <h2>Control every metre. See every movement.</h2>
        <p>
          A complete visual pulse of inventory, purchasing and production across Motobond
          Industries.
        </p>
        <div className="hero-pulse">
          <span>
            <Activity size={13} /> All systems operational
          </span>
          <span>{movementsCount} movements tracked today</span>
        </div>
      </div>
      <img src={adminWarehouse} alt="Isometric Motobond warehouse operations" />
    </section>
  );
}

function ChartTip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <strong>{label}</strong>
      {payload.map((item) => (
        <span key={item.name}>
          <i style={{ background: item.color }} />
          {item.name}: <b>{item.value.toLocaleString()}</b>
        </span>
      ))}
    </div>
  );
}

function AnalyticsPanel({
  title,
  subtitle,
  children,
  className = "",
  badge,
  icon,
  thumbSrc,
  bgSrc,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  className?: string;
  badge?: string;
  icon?: React.ReactNode;
  thumbSrc?: string;
  bgSrc?: string;
}) {
  return (
    <section className={`panel visual-panel ${className}`}>
      {bgSrc && (
        <div className="emp-panel-bg" aria-hidden="true">
          <img src={bgSrc} alt="" />
        </div>
      )}
      <div className="panel-heading">
        <div className="emp-panel-title-wrap">
          {icon && <span className="emp-panel-icon">{icon}</span>}
          <div>
            {badge && <span className="emp-panel-kicker">{badge}</span>}
            <h3>{title}</h3>
            <p>{subtitle}</p>
          </div>
        </div>
        <div className="emp-panel-right">
          {thumbSrc && (
            <img className="emp-panel-thumb" src={thumbSrc} alt="" aria-hidden="true" />
          )}
          <button aria-label={`Open ${title} details`}>
            <ArrowUpRight size={15} />
          </button>
        </div>
      </div>
      {children}
    </section>
  );
}

function MovementTable({
  movements,
  admin = false,
}: {
  movements: MovementRow[];
  admin?: boolean;
}) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Date & time</th>
            <th>Product</th>
            <th>Roll ID</th>
            <th>Quantity</th>
            <th>Transaction type</th>
          </tr>
        </thead>
        <tbody>
          {movements.map((row, index) => (
            <tr key={`${row[2]}-${index}`}>
              <td>{row[0]}</td>
              <td>
                <strong>{row[1]}</strong>
              </td>
              <td>
                <code>{row[2]}</code>
              </td>
              <td className={row[3].startsWith("+") ? "positive" : ""}>{row[3]}</td>
              <td>
                <span
                  className={`badge badge--${row[4] === "Stock receipt" ? "receipt" : row[4] === "Adjustment" ? "adjustment" : "cut"}`}
                >
                  {row[4]}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {admin && (
        <div className="pagination">
          <span>Showing {movements.length} recent movements</span>
          <div>
            <button>‹</button>
            <button className="current">1</button>
            <button>›</button>
          </div>
        </div>
      )}
    </div>
  );
}

function InventoryView({
  products,
  onAddStockClick,
}: {
  products: TapeProduct[];
  onAddStockClick: () => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [page, setPage] = useState(1);
  const [inspecting, setInspecting] = useState<TapeProduct | null>(null);
  const pageSize = 20;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.tapeType.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      const matchCat = category === "All categories" || p.category === category;
      const matchStatus = statusFilter === "All statuses" || p.status === statusFilter;
      return matchQuery && matchCat && matchStatus;
    });
  }, [products, query, category, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Inventory management</h2>
          <p>Track all {products.length} products, individual rolls and remaining stock in real time.</p>
        </div>
        <Button onClick={onAddStockClick}>
          <Icon name="plus" /> Add stock
        </Button>
      </div>
      <section className="panel inventory-panel">
        <div className="toolbar">
          <label className="search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search product name, SKU, type or brand..."
            />
          </label>
          <label className="select-box">
            <Icon name="filter" />
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option>All categories</option>
              {CATEGORY_LIST.map((c) => (
                <option key={c.category}>{c.category}</option>
              ))}
            </select>
          </label>
          <label className="select-box">
            <Icon name="filter" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option>All statuses</option>
              <option>Healthy</option>
              <option>Low</option>
              <option>Critical</option>
            </select>
          </label>
          <span>
            {filtered.length} of {products.length} products
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Specs</th>
                <th>Rolls</th>
                <th>Available</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {paged.map((p) => (
                <tr key={p.sku}>
                  <td>
                    <div className="table-product-cell">
                      <img className="table-thumb" src={tapeImages[p.imageKey]} alt={p.name} />
                      <div>
                        <strong>{p.name}</strong>
                        <small className="cell-sub">
                          {p.tapeType} · {p.brand}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <code>{p.sku}</code>
                  </td>
                  <td>{p.category}</td>
                  <td>
                    {p.width} × {p.thickness}
                  </td>
                  <td>{p.rolls}</td>
                  <td>
                    <strong>{p.metres.toLocaleString()} m</strong>
                  </td>
                  <td>
                    <span className={`status status--${p.status.toLowerCase()}`}>
                      <i />
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <button className="row-action" onClick={() => setInspecting(p)}>
                      View rolls <Icon name="chevron" size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 0 && (
            <div className="pagination">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} products
              </span>
              <div>
                <button disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  ‹
                </button>
                <button className="current">{safePage}</button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
        {!filtered.length && (
          <div className="empty-state">
            <div className="empty-illustration">
              <span className="empty-box">
                <Boxes size={31} />
                <i />
              </span>
              <span className="empty-search">
                <Icon name="search" size={22} />
              </span>
            </div>
            <h3>No products found</h3>
            <p>Try adjusting your search or category filter.</p>
            <Button
              secondary
              onClick={() => {
                setQuery("");
                setCategory("All categories");
                setStatusFilter("All statuses");
                setPage(1);
              }}
            >
              Clear all filters
            </Button>
          </div>
        )}
      </section>
      {inspecting && (
        <div className="modal-backdrop">
          <div className="modal modal--wide">
            <button className="modal-close" onClick={() => setInspecting(null)}>
              <Icon name="close" />
            </button>
            <div className="modal-product-head">
              <img src={tapeImages[inspecting.imageKey]} alt={inspecting.name} />
              <div>
                <span className="eyebrow">
                  <span /> {inspecting.category} · {inspecting.sku}
                </span>
                <h3>{inspecting.name}</h3>
                <p>{inspecting.application}</p>
              </div>
            </div>
            <div className="modal-spec-grid">
              <div className="modal-spec-item">
                <small>TAPE TYPE & BRAND</small>
                <strong>
                  {inspecting.tapeType} · {inspecting.brand}
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>DIMENSIONS</small>
                <strong>
                  {inspecting.width} × {inspecting.thickness} ({inspecting.standardLength} / roll)
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>LIVE STOCK</small>
                <strong>
                  {inspecting.rolls} rolls · {inspecting.metres.toLocaleString()} m
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>MINIMUM THRESHOLD</small>
                <strong>
                  {inspecting.minimumStockLevel} rolls ({inspecting.minimumMetres.toLocaleString()} m)
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>PURCHASE / SELLING PRICE</small>
                <strong>
                  ₹{inspecting.purchasePrice} / ₹{inspecting.sellingPrice}
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>ADHESIVE & TEMP RATING</small>
                <strong>
                  {inspecting.adhesiveSystem} ({inspecting.tempResistance})
                </strong>
              </div>
            </div>
            <div className="modal-actions">
              <Button secondary onClick={() => setInspecting(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export interface StockReceiptMeta {
  vendorId?: string;
  vendorName?: string;
  purchaseDate?: string;
  poNumber?: string;
  invoiceNumber?: string;
  offerDetails?: string;
  materialNotes?: string;
}

function StockForm({
  products,
  vendors,
  onReceiveStock,
  notify,
}: {
  products: TapeProduct[];
  vendors: VendorRecord[];
  onReceiveStock: (
    sku: string,
    addedRolls: number,
    addedMetres: number,
    receiptMeta?: StockReceiptMeta,
  ) => Promise<void> | void;
  notify: (msg: string) => void;
}) {
  const [selectedSku, setSelectedSku] = useState(products[0]?.sku ?? "");
  const [rollCount, setRollCount] = useState("4");
  const [lengthsText, setLengthsText] = useState("50, 50, 50, 50");
  const [vendor, setVendor] = useState(vendors[0]?.companyName ?? "");
  const [purchaseDate, setPurchaseDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [invoiceNumber, setInvoiceNumber] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [offerDetails, setOfferDetails] = useState("");
  const [materialNotes, setMaterialNotes] = useState("");
  const [savingReceipt, setSavingReceipt] = useState(false);

  useEffect(() => {
    if (!vendor && vendors.length > 0) {
      setVendor(vendors[0].companyName);
    }
  }, [vendors, vendor]);

  useEffect(() => {
    if (!selectedSku && products.length > 0) {
      setSelectedSku(products[0].sku);
    }
  }, [products, selectedSku]);

  const selectedProduct = products.find((p) => p.sku === selectedSku) ?? products[0];
  const parsedRolls = Math.max(1, Number.parseInt(rollCount || "1", 10) || 1);
  const parsedLengths = lengthsText
    .split(",")
    .map((v) => Number.parseFloat(v.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
  const previewMetres = parsedLengths.length
    ? Math.round(parsedLengths.reduce((a, b) => a + b, 0))
    : parsedRolls * 50;

  return (
    <div className="addstock-stage">
      {/* Distinct Industrial Background Visuals & Illustrations */}
      <div className="addstock-bg" aria-hidden="true">
        <div className="addstock-bg-grid" />
        <div className="addstock-bg-glow addstock-bg-glow--tl" />
        <div className="addstock-bg-glow addstock-bg-glow--br" />

        {/* Visual 1: Floating PET Tape Roll Graphic (Top-Right) */}
        <div className="addstock-float addstock-float--roll">
          <img src={tapeImages["ds-pet"]} alt="" />
          <span>PET BONDING ROLL</span>
        </div>

        {/* Visual 2: Slitter & Converting Machine Graphic (Bottom-Left) */}
        <div className="addstock-float addstock-float--slitter">
          <svg viewBox="0 0 180 110" fill="none">
            <circle cx="48" cy="56" r="32" stroke="#222026" strokeOpacity="0.22" strokeWidth="2" />
            <circle cx="48" cy="56" r="14" stroke="#FD3706" strokeOpacity="0.55" strokeWidth="2" />
            <circle cx="132" cy="56" r="24" stroke="#222026" strokeOpacity="0.22" strokeWidth="2" />
            <circle cx="132" cy="56" r="9" stroke="#FD3706" strokeOpacity="0.55" strokeWidth="2" />
            <path d="M48 24 H132" stroke="#FD3706" strokeOpacity="0.45" strokeWidth="1.8" />
            <path d="M48 88 H132" stroke="#222026" strokeOpacity="0.18" strokeDasharray="4 4" />
          </svg>
          <span>SLITTING & RECEIVING</span>
        </div>

        {/* Visual 3: Isometric Warehouse Pallet Rack SVG (Bottom-Right) */}
        <svg className="addstock-rack-svg" viewBox="0 0 320 220" fill="none">
          <g opacity="0.16" stroke="#222026" strokeWidth="1.4">
            <rect x="40" y="34" width="240" height="150" rx="8" />
            <path d="M40 84 H280 M40 134 H280 M120 34 V184 M200 34 V184" />
            <rect x="52" y="48" width="54" height="24" rx="4" stroke="#FD3706" />
            <rect x="134" y="98" width="54" height="24" rx="4" stroke="#FD3706" />
            <rect x="214" y="48" width="54" height="24" rx="4" />
            <rect x="52" y="148" width="54" height="24" rx="4" />
          </g>
        </svg>
      </div>

      {/* Visual 4: Warehouse Receiving Header Banner */}
      <div className="addstock-banner">
        <div className="addstock-banner-bg" aria-hidden="true">
          <img src={employeeOperations} alt="" />
        </div>
        <div className="addstock-banner-copy">
          <span className="addstock-kicker">
            <PackagePlus size={13} />
            WAREHOUSE MATERIAL INTAKE
          </span>
          <h2>Stock Entry & Roll Registration</h2>
          <p>
            Log incoming industrial tape shipments, batch documentation, and traceable Roll IDs into
            live Motobond inventory.
          </p>
        </div>
        {selectedProduct && (
          <div className="addstock-selected-preview">
            <img src={tapeImages[selectedProduct.imageKey]} alt={selectedProduct.name} />
            <div>
              <small>SELECTED SKU</small>
              <strong>{selectedProduct.sku}</strong>
              <span>
                {selectedProduct.width} × {selectedProduct.thickness}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="form-layout addstock-layout">
        <form
          className="panel form-panel addstock-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!selectedSku || savingReceipt) return;
            const matchedVendor = vendors.find((v) => v.companyName === vendor);
            setSavingReceipt(true);
            try {
              await onReceiveStock(selectedSku, parsedRolls, previewMetres, {
                vendorId: matchedVendor?.vendorId,
                vendorName: vendor,
                purchaseDate,
                poNumber,
                invoiceNumber,
                offerDetails,
                materialNotes,
              });
              notify(
                `Stock receipt saved (+${parsedRolls} rolls / +${previewMetres} m). Inventory updated.`,
              );
              setInvoiceNumber("");
              setPoNumber("");
              setOfferDetails("");
              setMaterialNotes("");
            } catch (err) {
              notify(err instanceof Error ? err.message : "Failed to save stock receipt.");
            } finally {
              setSavingReceipt(false);
            }
          }}
        >
          <div className="panel-heading addstock-card-head">
            <div className="addstock-head-title">
              <span className="addstock-head-icon">
                <PackageCheck size={18} />
              </span>
              <div>
                <h3>New stock receipt</h3>
                <p>Add received rolls, supplier references, and material details to live inventory.</p>
              </div>
            </div>
            <span className="addstock-live-pill">
              <i /> LIVE INTAKE
            </span>
          </div>

          <div className="form-grid addstock-grid">
            {/* Products */}
            <label className="span-2 addstock-field addstock-field--highlight">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--orange">
                  <Boxes size={16} />
                </span>
                <div>
                  <strong>Product ({products.length} SKUs)</strong>
                  <small>Select the exact adhesive tape specification being received</small>
                </div>
                {selectedProduct && (
                  <img
                    className="addstock-inline-thumb"
                    src={tapeImages[selectedProduct.imageKey]}
                    alt=""
                    aria-hidden="true"
                  />
                )}
              </div>
              <select
                required
                value={selectedSku}
                onChange={(e) => setSelectedSku(e.target.value)}
              >
                {CATEGORY_LIST.map((cat) => (
                  <optgroup key={cat.category} label={cat.category}>
                    {products
                      .filter((p) => p.category === cat.category)
                      .map((p) => (
                        <option key={p.sku} value={p.sku}>
                          {p.name} · {p.sku}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>

            {/* Rolls / Quantity */}
            <label className="addstock-field addstock-field--highlight">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--orange">
                  <Layers size={16} />
                </span>
                <div>
                  <strong>Number of rolls</strong>
                  <small>Total physical rolls in consignment</small>
                </div>
              </div>
              <input
                required
                min="1"
                type="number"
                value={rollCount}
                onChange={(e) => setRollCount(e.target.value)}
                placeholder="e.g. 5"
              />
            </label>

            {/* Vendors */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Building2 size={16} />
                </span>
                <div>
                  <strong>Vendor</strong>
                  <small>Approved material supplier</small>
                </div>
              </div>
              <select required value={vendor} onChange={(e) => setVendor(e.target.value)}>
                {vendors.length === 0 ? (
                  <option value="">No active vendors available</option>
                ) : (
                  vendors.map((v) => (
                    <option key={v.vendorId} value={v.companyName}>
                      {v.companyName} ({v.vendorId})
                    </option>
                  ))
                )}
              </select>
            </label>

            {/* Purchase Date */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Calendar size={16} />
                </span>
                <div>
                  <strong>Purchase date</strong>
                  <small>Receipt & inspection date</small>
                </div>
              </div>
              <input
                required
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
              />
            </label>

            {/* Offers */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--soft">
                  <BadgePercent size={16} />
                </span>
                <div>
                  <strong>Vendor offer / scheme</strong>
                  <small>Optional bulk discount or rebate code</small>
                </div>
              </div>
              <input
                value={offerDetails}
                onChange={(e) => setOfferDetails(e.target.value)}
                placeholder="e.g. Q4 Tier-1 Volume Rebate 5%"
              />
            </label>

            {/* Invoice Number */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <FileText size={16} />
                </span>
                <div>
                  <strong>Invoice number</strong>
                  <small>Supplier tax invoice reference</small>
                </div>
              </div>
              <input
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                placeholder="e.g. INV-2026-4192"
              />
            </label>

            {/* PO Number */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Hash size={16} />
                </span>
                <div>
                  <strong>PO number</strong>
                  <small>Motobond purchase order ID</small>
                </div>
              </div>
              <input
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
                placeholder="e.g. PO-2026-184"
              />
            </label>

            {/* Individual roll lengths (metres) */}
            <label className="span-2 addstock-field addstock-field--highlight">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--orange">
                  <Ruler size={16} />
                </span>
                <div>
                  <strong>Individual roll lengths (metres)</strong>
                  <small>Comma-separated metres per roll — unique Roll IDs generate automatically</small>
                </div>
                <span className="addstock-calc-badge">+{previewMetres} m total</span>
              </div>
              <textarea
                required
                rows={3}
                value={lengthsText}
                onChange={(e) => setLengthsText(e.target.value)}
                placeholder="Enter each roll length, separated by commas — e.g. 50, 50, 48, 50"
              />
            </label>

            {/* Material & Purchase Details */}
            <label className="span-2 addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <ClipboardList size={16} />
                </span>
                <div>
                  <strong>Material & purchase details</strong>
                  <small>Batch number, adhesive/oil coating notes, or inspection remarks</small>
                </div>
              </div>
              <textarea
                rows={3}
                value={materialNotes}
                onChange={(e) => setMaterialNotes(e.target.value)}
                placeholder="Batch number, release liner condition, core size or receipt details..."
              />
            </label>
          </div>

          <div className="form-actions addstock-actions">
            <Button
              secondary
              onClick={() => {
                setRollCount("1");
                setLengthsText("50");
                setInvoiceNumber("");
                setPoNumber("");
                setOfferDetails("");
                setMaterialNotes("");
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={savingReceipt}>
              {savingReceipt ? "Saving..." : "Save stock entry"} <Icon name="arrow" />
            </Button>
          </div>
        </form>

        <aside className="addstock-aside-col">
          {/* Visual 5: Dark Industrial Stock Integrity Card */}
          <div className="info-panel addstock-integrity-card">
            <div className="addstock-integrity-bg" aria-hidden="true">
              <img src={adminWarehouse} alt="" />
            </div>
            <div className="addstock-integrity-content">
              <span className="addstock-integrity-icon">
                <ShieldCheck size={20} />
              </span>
              <h3>Stock integrity</h3>
              <p>Every received roll is assigned a unique traceable Roll ID upon intake.</p>
              <ul>
                <li>
                  <Icon name="check" /> Rolls are tracked individually
                </li>
                <li>
                  <Icon name="check" /> Inventory updates immediately
                </li>
                <li>
                  <Icon name="check" /> Receipt appears in stock history
                </li>
              </ul>
            </div>
          </div>

          {/* Live Intake Summary Preview Card with Foam Tape Visual */}
          <div className="addstock-summary-card">
            <div className="addstock-summary-head">
              <img src={tapeImages["foam-acrylic"]} alt="Tape roll intake preview" />
              <div>
                <small>LIVE INTAKE PREVIEW</small>
                <strong>
                  +{parsedRolls} {parsedRolls === 1 ? "roll" : "rolls"} · +{previewMetres} m
                </strong>
              </div>
            </div>
            <div className="addstock-summary-rows">
              <div>
                <span>Supplier</span>
                <b>{vendor}</b>
              </div>
              <div>
                <span>Selected SKU</span>
                <code>{selectedProduct?.sku ?? "—"}</code>
              </div>
              <div>
                <span>Intake Status</span>
                <b className="ok">Ready to log</b>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

type TapeCuttingProps = {
  products: TapeProduct[];
  onCutTape: (
    sku: string,
    cutMetres: number,
    rollId: string,
    employee?: string,
    cuttingDate?: string,
  ) => Promise<{ roll?: ApiRoll } | void> | void;
  notify: (msg: string) => void;
};

function CuttingView({ products, onCutTape, notify }: TapeCuttingProps) {
  const [selectedSku, setSelectedSku] = useState(products[0]?.sku ?? "");
  const [rollId, setRollId] = useState("");
  const [rollsForSku, setRollsForSku] = useState<ApiRoll[]>([]);
  const [rollsLoading, setRollsLoading] = useState(false);
  const [length, setLength] = useState("");
  const [employeeName, setEmployeeName] = useState("Inventory Operator · Shift A");
  const [cuttingDate, setCuttingDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [isCutting, setIsCutting] = useState(false);
  const [lastCompletion, setLastCompletion] = useState<{
    rollId: string;
    productName: string;
    cutMetres: number;
    remainingMetres: number;
  } | null>(null);

  const selectedProduct = products.find((p) => p.sku === selectedSku) ?? products[0];

  useEffect(() => {
    if (!selectedSku && products.length > 0) {
      setSelectedSku(products[0].sku);
    }
  }, [products, selectedSku]);

  useEffect(() => {
    let active = true;
    const targetSku = selectedProduct?.sku;
    if (!targetSku) return;
    setRollsLoading(true);
    cutsApi
      .list(targetSku)
      .then((res) => {
        if (!active) return;
        const rolls = res.rolls || [];
        setRollsForSku(rolls);
        const firstPlayable = rolls.find((r) => r.remainingLength > 0) ?? rolls[0];
        if (firstPlayable) {
          setRollId(firstPlayable.rollId);
        } else {
          setRollId(`RL-${targetSku.replace(/[^A-Z0-9]/g, "").slice(-4)}01`);
        }
      })
      .catch(() => {
        if (!active) return;
        setRollsForSku([]);
      })
      .finally(() => {
        if (active) setRollsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedProduct?.sku]);

  const activeRolls = rollsForSku.filter((r) => r.remainingLength > 0);
  const selectedRoll = rollsForSku.find((r) => r.rollId === rollId) ?? activeRolls[0];
  const baseLength = selectedRoll
    ? selectedRoll.originalLength
    : Math.min(50, Math.max(0, selectedProduct?.metres ?? 0));
  const available = selectedRoll
    ? Number(selectedRoll.remainingLength.toFixed(2))
    : Math.min(50, Math.max(0, selectedProduct?.metres ?? 0));
  const numeric = Number(length || 0);
  const invalid = numeric > available;
  const validToCut = !invalid && numeric > 0 && !isCutting && Boolean(rollId);
  const remaining = Math.max(0, Number((available - (invalid ? 0 : numeric)).toFixed(2)));

  const availPct = Math.min(100, Math.max(0, Math.round((available / Math.max(1, baseLength || 50)) * 100)));
  const cutPct =
    available > 0 && !invalid && numeric > 0
      ? Math.min(availPct, Math.max(2, Math.round((numeric / Math.max(1, baseLength || 50)) * 100)))
      : 0;
  const remainPct = Math.max(0, availPct - cutPct);

  // Dynamic visual reduction on the 3D roll radius ring
  const rollVisualScale = 0.72 + (remaining / Math.max(1, baseLength || 50)) * 0.28;
  const ringCircumference = 2 * Math.PI * 66;
  const ringOffset = ringCircumference * (1 - Math.max(0.04, remaining / Math.max(1, baseLength || 50)));

  const executeCut = async () => {
    if (!validToCut || !selectedProduct) return;
    setIsCutting(true);
    setLastCompletion(null);

    try {
      const cutAmt = Number(numeric.toFixed(2));
      const res = await onCutTape(selectedProduct.sku, cutAmt, rollId, employeeName, cuttingDate);
      const updatedRoll = res && typeof res === "object" ? res.roll : undefined;
      const nextRemaining =
        updatedRoll !== undefined
          ? updatedRoll.remainingLength
          : Math.max(0, Number((available - cutAmt).toFixed(2)));

      const refreshed = await cutsApi.list(selectedProduct.sku).catch(() => null);
      if (refreshed?.rolls) {
        setRollsForSku(refreshed.rolls);
        const stillOpen = refreshed.rolls.find((r) => r.rollId === rollId && r.remainingLength > 0);
        if (!stillOpen) {
          const nextRoll = refreshed.rolls.find((r) => r.remainingLength > 0);
          if (nextRoll) setRollId(nextRoll.rollId);
        }
      }

      setLength("");
      setLastCompletion({
        rollId,
        productName: selectedProduct.name,
        cutMetres: cutAmt,
        remainingMetres: nextRemaining,
      });
      notify(
        `Tape cut recorded (-${cutAmt.toFixed(2)} m). ${rollId} now has ${nextRemaining.toFixed(2)} m remaining.`,
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : "Failed to record tape cut.");
    } finally {
      setIsCutting(false);
    }
  };

  return (
    <div className="cut-stage">
      {/* Ambient Industrial Background Visuals */}
      <div className="cut-bg" aria-hidden="true">
        <div className="cut-bg-grid" />
        <div className="cut-bg-glow cut-bg-glow--tl" />
        <div className="cut-bg-glow cut-bg-glow--br" />

        <div className="cut-float cut-float--masking">
          <img src={tapeImages["mask-hightemp"]} alt="" />
          <span>HIGH-TEMP ROLL</span>
        </div>

        <div className="cut-float cut-float--foil">
          <img src={tapeImages["spec-alufoil"]} alt="" />
          <span>SLITTING SPEC</span>
        </div>

        <svg className="cut-bench-svg" viewBox="0 0 360 180" fill="none">
          <g opacity="0.16" stroke="#222026" strokeWidth="1.4">
            <rect x="24" y="42" width="310" height="106" rx="10" />
            <circle cx="96" cy="95" r="34" />
            <circle cx="96" cy="95" r="14" stroke="#FD3706" />
            <path d="M130 95 H286" stroke="#FD3706" strokeDasharray="5 5" />
            <path d="M238 30 V158" stroke="#FD3706" strokeWidth="2" />
          </g>
        </svg>
      </div>

      {/* Main Cutting Workstation Visual Panel */}
      <section className={`cut-workstation ${isCutting ? "is-cutting" : ""}`}>
        <div className="cut-ws-backdrop" aria-hidden="true">
          <img src={employeeOperations} alt="" />
        </div>

        <div className="cut-ws-header">
          <div>
            <span className="cut-ws-kicker">
              <Scissors size={13} />
              PRECISION SLITTING & CUTTING WORKSTATION
            </span>
            <h2>Live Tape Cutting Console</h2>
          </div>
          <div className="cut-ws-status">
            <span className={`cut-ws-pill ${isCutting ? "active" : ""}`}>
              <i />
              {isCutting ? "BLADE ENGAGED · CUTTING" : "WORKSTATION READY"}
            </span>
          </div>
        </div>

        <div className="cut-ws-grid">
          {/* 3D Tape Roll & Dynamic Diameter Reduction Visual */}
          <div className="cut-roll-chamber">
            <div className="cut-roll-stage">
              <svg className="cut-roll-ring" viewBox="0 0 156 156" aria-hidden="true">
                <circle
                  cx="78"
                  cy="78"
                  r="66"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="7"
                  fill="none"
                />
                <circle
                  cx="78"
                  cy="78"
                  r="66"
                  stroke="#FD3706"
                  strokeWidth="7"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  transform="rotate(-90 78 78)"
                />
              </svg>
              <div
                className="cut-roll-3d"
                style={{ transform: `scale(${rollVisualScale.toFixed(3)})` }}
              >
                <img
                  src={tapeImages[selectedProduct?.imageKey ?? "foam-acrylic"]}
                  alt={selectedProduct?.name ?? "Selected adhesive tape roll"}
                />
              </div>
              <span className="cut-roll-tag">{rollId}</span>
            </div>
            <div className="cut-roll-caption">
              <strong>{selectedProduct?.name}</strong>
              <small>
                {selectedProduct?.sku} · {selectedProduct?.width} × {selectedProduct?.thickness}
              </small>
            </div>
          </div>

          {/* Tape Feed & Precision Blade Cutting Mechanism */}
          <div className="cut-mechanism">
            <div className="cut-mech-label">
              <span>TAPE FEED & BLADE ASSEMBLY</span>
              <b>
                {numeric > 0 && !invalid
                  ? `Cutting ${numeric.toFixed(2)} m`
                  : "Enter cutting length below"}
              </b>
            </div>

            <div className="cut-feed-track">
              <div className="cut-roller cut-roller--left">
                <i />
              </div>
              <div className="cut-web-strip">
                <div className="cut-web-remain" style={{ width: `${remainPct}%` }}>
                  <span>Remain: {remaining.toFixed(1)} m</span>
                </div>
                {cutPct > 0 && (
                  <div className="cut-web-target" style={{ width: `${cutPct}%` }}>
                    <span>Cut: {numeric.toFixed(1)} m</span>
                  </div>
                )}
              </div>
              <div className={`cut-blade-unit ${isCutting ? "cutting" : ""}`}>
                <div className="cut-blade-head">
                  <Scissors size={14} />
                </div>
                <div className="cut-blade-line" />
              </div>
              <div className="cut-roller cut-roller--right">
                <i />
              </div>
            </div>

            {/* Ruler Scale & Animated Measurement Indicator */}
            <div className="cut-ruler">
              <div className="cut-ruler-ticks" aria-hidden="true">
                {Array.from({ length: 11 }).map((_, idx) => (
                  <span key={idx}>
                    <i />
                    <small>{idx * 5}m</small>
                  </span>
                ))}
              </div>
              <div className="cut-process-bar">
                <div className="cut-bar-remain" style={{ width: `${remainPct}%` }} />
                <div
                  className={`cut-bar-cut ${invalid ? "invalid" : ""}`}
                  style={{ width: `${invalid ? Math.max(12, 100 - remainPct) : cutPct}%` }}
                />
              </div>
            </div>

            <div className="cut-ws-metrics">
              <div className="cut-ws-metric">
                <small>ORIGINAL ROLL</small>
                <strong>{available.toFixed(2)} m</strong>
              </div>
              <div className="cut-ws-metric cut-ws-metric--orange">
                <small>REQUESTED CUT</small>
                <strong>{numeric > 0 ? `${numeric.toFixed(2)} m` : "0.00 m"}</strong>
              </div>
              <div className="cut-ws-metric">
                <small>REMAINING AFTER</small>
                <strong>{remaining.toFixed(2)} m</strong>
              </div>
            </div>
          </div>
        </div>

        {lastCompletion && (
          <div className="cut-complete-banner" role="status">
            <span className="cut-complete-icon">
              <CheckCircle2 size={20} />
            </span>
            <div>
              <strong>
                Cut Completed Successfully · {lastCompletion.cutMetres.toFixed(2)} m deducted from{" "}
                {lastCompletion.rollId}
              </strong>
              <p>
                {lastCompletion.productName} now has{" "}
                <b>{lastCompletion.remainingMetres.toFixed(2)} m</b> remaining on this roll.
              </p>
            </div>
            <button type="button" onClick={() => setLastCompletion(null)}>
              <Icon name="close" size={15} />
            </button>
          </div>
        )}
      </section>

      {/* Cutting Entry Form & Workstation Specs */}
      <div className="form-layout cut-form-layout">
        <form
          className="panel form-panel cut-card"
          onSubmit={(e) => {
            e.preventDefault();
            executeCut();
          }}
        >
          <div className="panel-heading cut-card-head">
            <div className="addstock-head-title">
              <span className="addstock-head-icon">
                <Scissors size={18} />
              </span>
              <div>
                <h3>Cutting job specification</h3>
                <p>Configure roll selection, cutting length, and operator details.</p>
              </div>
            </div>
            <span className="addstock-live-pill">
              <i /> LIVE STOCK
            </span>
          </div>

          <div className="form-grid cut-grid">
            {/* 1. Product Selection */}
            <label className="span-2 addstock-field addstock-field--highlight">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--orange">
                  <Boxes size={16} />
                </span>
                <div>
                  <strong>Product selection</strong>
                  <small>Choose adhesive tape SKU for this cutting job</small>
                </div>
                {selectedProduct && (
                  <img
                    className="addstock-inline-thumb"
                    src={tapeImages[selectedProduct.imageKey]}
                    alt=""
                    aria-hidden="true"
                  />
                )}
              </div>
              <select
                value={selectedSku}
                onChange={(e) => {
                  setSelectedSku(e.target.value);
                  setLastCompletion(null);
                }}
              >
                {CATEGORY_LIST.map((cat) => (
                  <optgroup key={cat.category} label={cat.category}>
                    {products
                      .filter((p) => p.category === cat.category)
                      .map((p) => (
                        <option key={p.sku} value={p.sku}>
                          {p.name} · {p.sku}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </select>
            </label>

            {/* 2. Roll Selection */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Disc size={16} />
                </span>
                <div>
                  <strong>Roll selection</strong>
                  <small>Active traceable warehouse rolls</small>
                </div>
              </div>
              <select
                value={rollId}
                disabled={rollsLoading}
                onChange={(e) => {
                  setRollId(e.target.value);
                  setLastCompletion(null);
                }}
              >
                {rollsForSku.length > 0 ? (
                  rollsForSku.map((r) => (
                    <option key={r.rollId} value={r.rollId} disabled={r.remainingLength <= 0}>
                      {r.rollId} · {r.remainingLength.toFixed(2)} m / {r.originalLength.toFixed(2)} m ({r.status})
                    </option>
                  ))
                ) : (
                  <option value={rollId || `RL-${selectedProduct?.sku ?? "01"}`}>
                    {rollsLoading
                      ? "Loading physical rolls..."
                      : `${rollId || "Auto-assigned roll"} · ${available.toFixed(2)} m available`}
                  </option>
                )}
              </select>
            </label>

            {/* 3. Roll ID */}
            <div className="addstock-field cut-readonly-card">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <ScanBarcode size={16} />
                </span>
                <div>
                  <strong>Roll ID</strong>
                  <small>Verified physical roll tag</small>
                </div>
              </div>
              <div className="cut-readonly-value">
                <code>{rollId}</code>
                <span>BARCODE LOCKED</span>
              </div>
            </div>

            {/* 4. Available Length */}
            <div className="addstock-field cut-readonly-card">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Gauge size={16} />
                </span>
                <div>
                  <strong>Available length</strong>
                  <small>Current balance on {rollId}</small>
                </div>
              </div>
              <div className="cut-readonly-value">
                <strong>{available.toFixed(2)} m</strong>
                <span>{availPct}% CAPACITY</span>
              </div>
            </div>

            {/* 5. Cutting Length */}
            <label className="addstock-field addstock-field--highlight">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--orange">
                  <Ruler size={16} />
                </span>
                <div>
                  <strong>Cutting length (metres)</strong>
                  <small>Cannot exceed {available.toFixed(2)} m</small>
                </div>
              </div>
              <input
                className={invalid ? "invalid" : ""}
                required
                min="0.1"
                step="0.1"
                type="number"
                value={length}
                onChange={(e) => setLength(e.target.value)}
                placeholder="Enter length to cut (e.g. 8.5)"
              />
              {invalid && (
                <small className="error">
                  Cutting length cannot exceed the {available.toFixed(2)} m available on this roll.
                </small>
              )}
            </label>

            {/* 6. Employee Information */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <UserCheck size={16} />
                </span>
                <div>
                  <strong>Employee information</strong>
                  <small>Assigned slitter operator</small>
                </div>
              </div>
              <input
                required
                value={employeeName}
                onChange={(e) => setEmployeeName(e.target.value)}
              />
            </label>

            {/* 7. Cutting Date */}
            <label className="addstock-field">
              <div className="addstock-label-row">
                <span className="addstock-field-icon">
                  <Calendar size={16} />
                </span>
                <div>
                  <strong>Cutting date</strong>
                  <small>Transaction timestamp</small>
                </div>
              </div>
              <input
                required
                type="date"
                value={cuttingDate}
                onChange={(e) => setCuttingDate(e.target.value)}
              />
            </label>

            {/* 8. Remaining Length */}
            <div className="span-2 addstock-field cut-remaining-card">
              <div className="addstock-label-row">
                <span className="addstock-field-icon addstock-field-icon--soft">
                  <CheckCircle2 size={16} />
                </span>
                <div>
                  <strong>Remaining length after cut</strong>
                  <small>Projected roll balance updated upon completion</small>
                </div>
                <span className="addstock-calc-badge">{remaining.toFixed(2)} m remaining</span>
              </div>
              <div className="cut-calculation cut-calculation--modern">
                <span>
                  Available before<strong>{available.toFixed(2)} m</strong>
                </span>
                <Icon name="arrow" />
                <span>
                  Cut length<strong>{numeric.toFixed(2)} m</strong>
                </span>
                <Icon name="arrow" />
                <span>
                  Remaining after<strong>{remaining.toFixed(2)} m</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="form-actions addstock-actions">
            <Button
              secondary
              onClick={() => {
                setLength("");
                setLastCompletion(null);
              }}
            >
              Clear
            </Button>
            <button
              type="submit"
              className={`button cut-start-btn ${isCutting ? "is-busy" : ""}`}
              disabled={!validToCut}
            >
              {isCutting ? (
                <>
                  <Loader2 size={17} className="cut-spin" /> Cutting in progress...
                </>
              ) : (
                <>
                  <Scissors size={17} /> Start Cutting <Icon name="arrow" />
                </>
              )}
            </button>
          </div>
        </form>

        <aside className="addstock-aside-col">
          <div className="info-panel info-panel--warning cut-safety-card">
            <span className="cut-safety-icon">
              <Icon name="warning" />
            </span>
            <h3>Before you cut</h3>
            <p>
              Confirm the physical Roll ID and measured length. Completed cutting operations deduct
              from live inventory and log directly to stock history.
            </p>
            <ul>
              <li>
                <Icon name="check" /> Blade guard & tension verified
              </li>
              <li>
                <Icon name="check" /> Roll ID scanned & locked
              </li>
              <li>
                <Icon name="check" /> Auto-ledger balance deduction
              </li>
            </ul>
          </div>

          <div className="addstock-summary-card">
            <div className="addstock-summary-head">
              <img
                src={tapeImages[selectedProduct?.imageKey ?? "ds-tissue"]}
                alt="Selected tape roll preview"
              />
              <div>
                <small>WORKSTATION JOB</small>
                <strong>{rollId}</strong>
              </div>
            </div>
            <div className="addstock-summary-rows">
              <div>
                <span>Product SKU</span>
                <code>{selectedProduct?.sku ?? "—"}</code>
              </div>
              <div>
                <span>Roll Spec</span>
                <b>
                  {selectedProduct?.width} × {selectedProduct?.thickness}
                </b>
              </div>
              <div>
                <span>Post-Cut Balance</span>
                <b className="ok">{remaining.toFixed(2)} m</b>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StockHistoryView({
  products,
  movements,
  auditMeta,
  notify,
}: {
  products: TapeProduct[];
  movements: MovementRow[];
  auditMeta: Record<string, AuditMeta>;
  notify: (msg: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("All dates");
  const [productFilter, setProductFilter] = useState("All products");
  const [typeFilter, setTypeFilter] = useState("All types");
  const [employeeFilter, setEmployeeFilter] = useState("All employees");
  const [viewMode, setViewMode] = useState<"timeline" | "table">("timeline");

  const records = useMemo(() => {
    return movements.map((row, idx) => {
      const [timestamp, productName, rollId, qtyStr, txType] = row;
      const matched = products.find((p) => p.name === productName);
      const numericDelta = Number.parseFloat(qtyStr) || 0;
      const isIncrease = qtyStr.trim().startsWith("+") || numericDelta > 0;
      const absQty = Math.abs(numericDelta);
      const unit = qtyStr.toLowerCase().includes("roll") ? "Rolls" : "Metres";
      const meta = auditMeta[`${rollId}-${idx}`] ?? auditMeta[rollId];

      const updatedStock =
        meta?.updatedMetres ?? matched?.metres ?? (isIncrease ? 450 : 380);
      const previousStock =
        meta?.previousMetres ?? Math.max(0, updatedStock - numericDelta);
      const employee = meta?.employee ?? "Inventory Operator · Shift A";

      const directionLabel = isIncrease
        ? txType === "Stock receipt"
          ? "Stock Added"
          : "Stock Increased"
        : txType === "Tape cut"
          ? "Tape Cutting"
          : "Stock Reduced";

      const actionTag = isIncrease
        ? "Stock Increased"
        : txType === "Tape cut"
          ? "Material Used"
          : "Stock Reduced";

      const dateBucket =
        timestamp.startsWith("Just now") || timestamp.startsWith("Today")
          ? "Today"
          : timestamp.startsWith("Yesterday")
            ? "Yesterday"
            : "Earlier";

      return {
        key: `${rollId}-${idx}`,
        timestamp,
        dateBucket,
        productName,
        sku: meta?.sku ?? matched?.sku ?? "MB-SKU",
        brand: matched?.brand ?? "Motobond Industries",
        imageKey: matched?.imageKey ?? ("foam-acrylic" as TapeImageKey),
        category: matched?.category ?? "Industrial Tape",
        rollId,
        qtyStr,
        absQty,
        unit,
        isIncrease,
        txType,
        directionLabel,
        actionTag,
        previousStock,
        updatedStock,
        employee,
        isRecent: idx < 2,
      };
    });
  }, [movements, products, auditMeta]);

  const summary = useMemo(() => {
    let additions = 0;
    let addedQty = 0;
    let reductions = 0;
    let reducedQty = 0;
    let materialUsed = 0;
    for (const r of records) {
      if (r.isIncrease) {
        additions += 1;
        addedQty += r.absQty;
      } else {
        reductions += 1;
        reducedQty += r.absQty;
        if (r.txType === "Tape cut" || !r.isIncrease) {
          materialUsed += r.absQty;
        }
      }
    }
    return {
      total: records.length,
      additions,
      addedQty,
      reductions,
      reducedQty,
      materialUsed,
    };
  }, [records]);

  const productOptions = useMemo(
    () => ["All products", ...Array.from(new Set(records.map((r) => r.productName)))],
    [records],
  );

  const employeeOptions = useMemo(
    () => ["All employees", ...Array.from(new Set(records.map((r) => r.employee)))],
    [records],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (dateFilter !== "All dates" && r.dateBucket !== dateFilter) return false;
      if (productFilter !== "All products" && r.productName !== productFilter) return false;
      if (employeeFilter !== "All employees" && r.employee !== employeeFilter) return false;
      if (typeFilter === "Stock Added" && !r.isIncrease) return false;
      if (typeFilter === "Tape Cutting" && r.txType !== "Tape cut") return false;
      if (typeFilter === "Adjustment" && r.txType !== "Adjustment") return false;
      if (typeFilter === "Stock Reduced" && r.isIncrease) return false;
      if (!q) return true;
      return (
        r.productName.toLowerCase().includes(q) ||
        r.sku.toLowerCase().includes(q) ||
        r.rollId.toLowerCase().includes(q) ||
        r.brand.toLowerCase().includes(q)
      );
    });
  }, [records, search, dateFilter, productFilter, typeFilter, employeeFilter]);

  const handleExportCsv = () => {
    const header = [
      "Date & Time",
      "Product Name",
      "Brand",
      "SKU",
      "Roll ID",
      "Transaction Type",
      "Quantity Changed",
      "Previous Stock (m)",
      "Updated Stock (m)",
      "Employee",
    ];
    const rows = filtered.map((r) => [
      `"${r.timestamp}"`,
      `"${r.productName.replace(/"/g, '""')}"`,
      `"${r.brand}"`,
      r.sku,
      r.rollId,
      `"${r.directionLabel}"`,
      `"${r.qtyStr}"`,
      r.previousStock,
      r.updatedStock,
      `"${r.employee}"`,
    ]);
    const csv = [header.join(","), ...rows.map((row) => row.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "motobond-stock-audit-log.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${filtered.length} audit log records to CSV.`);
  };

  return (
    <div className="audit-stage">
      {/* Subtle Industrial Audit Backdrop */}
      <div className="audit-bg" aria-hidden="true">
        <div className="audit-bg-grid" />
        <div className="audit-bg-glow audit-bg-glow--top" />
        <div className="audit-bg-glow audit-bg-glow--bottom" />
      </div>

      {/* Audit Header Banner */}
      <header className="audit-header">
        <div className="audit-header-bg" aria-hidden="true">
          <img src={employeeOperations} alt="" />
        </div>
        <div className="audit-header-copy">
          <span className="audit-kicker">
            <History size={13} />
            INVENTORY AUDIT LEDGER · LOT TRACEABLE
          </span>
          <h2>Stock History</h2>
          <p>Complete Audit Log of Inventory Transactions</p>
        </div>
        <div className="audit-header-actions">
          <div className="audit-view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === "timeline" ? "active" : ""}
              onClick={() => setViewMode("timeline")}
            >
              Timeline
            </button>
            <button
              type="button"
              className={viewMode === "table" ? "active" : ""}
              onClick={() => setViewMode("table")}
            >
              Audit Table
            </button>
          </div>
          <Button secondary onClick={handleExportCsv}>
            <Download size={15} /> Export CSV
          </Button>
        </div>
      </header>

      {/* 4 Summary Cards */}
      <div className="audit-summary-grid">
        <article className="audit-sum-card audit-sum-card--total">
          <div className="audit-sum-icon">
            <ClipboardList size={18} />
          </div>
          <div>
            <span>TOTAL TRANSACTIONS</span>
            <strong>{summary.total}</strong>
            <small>Verified ledger entries</small>
          </div>
        </article>

        <article className="audit-sum-card audit-sum-card--add">
          <div className="audit-sum-icon">
            <PlusCircle size={18} />
          </div>
          <div>
            <span>STOCK ADDITIONS</span>
            <strong>{summary.additions}</strong>
            <small className="pos">+{summary.addedQty.toLocaleString()} m received</small>
          </div>
        </article>

        <article className="audit-sum-card audit-sum-card--reduce">
          <div className="audit-sum-icon">
            <MinusCircle size={18} />
          </div>
          <div>
            <span>STOCK REDUCTIONS</span>
            <strong>{summary.reductions}</strong>
            <small className="neg">-{summary.reducedQty.toLocaleString()} m deducted</small>
          </div>
        </article>

        <article className="audit-sum-card audit-sum-card--used">
          <div className="audit-sum-icon">
            <Scissors size={18} />
          </div>
          <div>
            <span>TOTAL MATERIAL USED</span>
            <strong>{summary.materialUsed.toLocaleString()} m</strong>
            <small>Cutting & adjustments</small>
          </div>
        </article>
      </div>

      {/* Search & Multi-Faceted Filtering Bar */}
      <section className="panel audit-filter-panel">
        <div className="audit-filters-grid">
          <label className="audit-search-field">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Product Name, SKU or Roll ID..."
            />
          </label>

          <label className="audit-select-field">
            <Calendar size={14} />
            <select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
              <option value="All dates">All dates</option>
              <option value="Today">Today</option>
              <option value="Yesterday">Yesterday</option>
              <option value="Earlier">Earlier</option>
            </select>
          </label>

          <label className="audit-select-field">
            <Boxes size={14} />
            <select value={productFilter} onChange={(e) => setProductFilter(e.target.value)}>
              {productOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="audit-select-field">
            <SlidersHorizontal size={14} />
            <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="All types">All transaction types</option>
              <option value="Stock Added">Stock Added (+)</option>
              <option value="Tape Cutting">Tape Cutting (-)</option>
              <option value="Adjustment">Adjustment (-)</option>
              <option value="Stock Reduced">All Reductions (-)</option>
            </select>
          </label>

          <label className="audit-select-field">
            <User size={14} />
            <select value={employeeFilter} onChange={(e) => setEmployeeFilter(e.target.value)}>
              {employeeOptions.map((emp) => (
                <option key={emp} value={emp}>
                  {emp}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="audit-filter-foot">
          <span>
            Showing <strong>{filtered.length}</strong> of {records.length} audit records
          </span>
          {(search ||
            dateFilter !== "All dates" ||
            productFilter !== "All products" ||
            typeFilter !== "All types" ||
            employeeFilter !== "All employees") && (
              <button
                type="button"
                className="audit-clear-btn"
                onClick={() => {
                  setSearch("");
                  setDateFilter("All dates");
                  setProductFilter("All products");
                  setTypeFilter("All types");
                  setEmployeeFilter("All employees");
                }}
              >
                Reset all filters
              </button>
            )}
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="panel empty-state">
          <div className="empty-illustration">
            <span className="empty-box">
              <History size={31} />
              <i />
            </span>
            <span className="empty-search">
              <Icon name="search" size={22} />
            </span>
          </div>
          <h3>No matching audit records</h3>
          <p>Try broadening your date, product, transaction type, or search query.</p>
          <Button
            secondary
            onClick={() => {
              setSearch("");
              setDateFilter("All dates");
              setProductFilter("All products");
              setTypeFilter("All types");
              setEmployeeFilter("All employees");
            }}
          >
            Clear filters
          </Button>
        </section>
      ) : viewMode === "timeline" ? (
        /* Chronological Transaction Timeline */
        <section className="audit-timeline" aria-label="Chronological Transaction Timeline">
          {filtered.map((item) => (
            <article
              key={item.key}
              className={`audit-tl-row ${item.isIncrease ? "is-increase" : "is-decrease"}`}
            >
              <div className="audit-tl-rail" aria-hidden="true">
                <span className="audit-tl-node">
                  {item.isIncrease ? (
                    <PlusCircle size={17} />
                  ) : item.txType === "Tape cut" ? (
                    <Scissors size={16} />
                  ) : (
                    <MinusCircle size={17} />
                  )}
                </span>
                <div className="audit-tl-line" />
              </div>

              <div className="audit-tl-card">
                <div className="audit-tl-top">
                  <div className="audit-tl-time">
                    <Clock size={13} />
                    <strong>{item.timestamp}</strong>
                    {item.isRecent && <span className="audit-recent-tag">RECENT</span>}
                  </div>
                  <div className="audit-tl-badges">
                    <span className={`audit-dir-pill ${item.isIncrease ? "pos" : "neg"}`}>
                      {item.isIncrease ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
                      {item.directionLabel} · {item.actionTag}
                    </span>
                  </div>
                </div>

                <div className="audit-tl-body">
                  <div className="audit-product-block">
                    <img
                      className="audit-product-img"
                      src={tapeImages[item.imageKey]}
                      alt={item.productName}
                    />
                    <div>
                      <div className="audit-brand-row">
                        <span className="audit-brand-chip">{item.brand}</span>
                        <code>{item.sku}</code>
                        <code className="audit-roll-code">{item.rollId}</code>
                      </div>
                      <h4>{item.productName}</h4>
                      <span className="audit-emp-meta">
                        <UserCheck size={12} /> {item.employee}
                      </span>
                    </div>
                  </div>

                  <div className="audit-stock-metrics">
                    <div className={`audit-qty-box ${item.isIncrease ? "pos" : "neg"}`}>
                      <small>{item.isIncrease ? "STOCK ADDED" : "MATERIAL USED"}</small>
                      <strong>
                        {item.isIncrease ? "+" : "-"}
                        {item.absQty} {item.unit}
                      </strong>
                    </div>

                    <div className="audit-balance-flow">
                      <div>
                        <small>PREVIOUS STOCK</small>
                        <b>{item.previousStock.toLocaleString()} m</b>
                      </div>
                      <Icon name="arrow" size={14} />
                      <div>
                        <small>UPDATED STOCK</small>
                        <strong>{item.updatedStock.toLocaleString()} m</strong>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </section>
      ) : (
        /* Detailed Audit Table View */
        <section className="panel audit-table-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Date & Time</th>
                  <th>Product & Brand</th>
                  <th>SKU / Roll ID</th>
                  <th>Transaction Type</th>
                  <th>Quantity Changed</th>
                  <th>Previous → Updated</th>
                  <th>Employee</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr
                    key={item.key}
                    className={item.isIncrease ? "audit-row-pos" : "audit-row-neg"}
                  >
                    <td>
                      <strong>{item.timestamp}</strong>
                    </td>
                    <td>
                      <div className="table-product-cell">
                        <img
                          className="table-thumb"
                          src={tapeImages[item.imageKey]}
                          alt={item.productName}
                        />
                        <div>
                          <strong>{item.productName}</strong>
                          <small className="cell-sub">{item.brand}</small>
                        </div>
                      </div>
                    </td>
                    <td>
                      <code>{item.sku}</code>
                      <small className="cell-sub">{item.rollId}</small>
                    </td>
                    <td>
                      <span className={`audit-dir-pill ${item.isIncrease ? "pos" : "neg"}`}>
                        {item.directionLabel}
                      </span>
                    </td>
                    <td>
                      <span className={`audit-qty-inline ${item.isIncrease ? "pos" : "neg"}`}>
                        {item.isIncrease ? "+" : "-"}
                        {item.absQty} {item.unit}
                      </span>
                    </td>
                    <td>
                      <span>{item.previousStock.toLocaleString()} m</span> →{" "}
                      <strong>{item.updatedStock.toLocaleString()} m</strong>
                    </td>
                    <td>{item.employee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function EmployeeDashboard({
  products,
  movements,
  onNavigate,
}: {
  products: TapeProduct[];
  movements: MovementRow[];
  onNavigate: (tab: string) => void;
}) {
  const { inventoryTotals, monthlyInventory, dailyActivity, lowStockProducts } = useMemo(
    () => computeAnalytics(products, movements),
    [products, movements],
  );
  const rollProgress = products.slice(0, 4);

  return (
    <>
      <DashboardHero
        portal="employee"
        movementsCount={movements.length}
        totalProducts={products.length}
        totalRolls={inventoryTotals.rolls}
      />
      <div className="kpi-grid kpi-grid--4">
        <KpiCard
          icon="box"
          label="Total products"
          value={String(products.length)}
          meta="catalogued products"
          spark={products.slice(0, 12).map((_, index) => (index + 1) * 16)}
          visualSrc={tapeImages["ds-pet"]}
          themeClass="emp-kpi emp-kpi--products"
        />
        <KpiCard
          icon="package"
          label="Total rolls"
          value={inventoryTotals.rolls.toLocaleString()}
          meta="individually tracked"
          spark={monthlyInventory.map((item) => Math.round(item.metres / 40))}
          visualSrc={tapeImages["foam-acrylic"]}
          themeClass="emp-kpi emp-kpi--rolls"
        />
        <KpiCard
          icon="layers"
          label="Available metres"
          value={`${inventoryTotals.metres.toLocaleString()} m`}
          meta="across active rolls"
          spark={monthlyInventory.map((item) => item.metres)}
          visualSrc={tapeImages["spec-alufoil"]}
          themeClass="emp-kpi emp-kpi--materials"
        />
        <KpiCard
          icon="warning"
          label="Low stock products"
          value={String(lowStockProducts.length)}
          meta="Requires attention"
          spark={lowStockProducts
            .slice(0, 10)
            .map((product) => Math.max(20, product.minimumMetres - product.metres))}
          warn
          visualSrc={tapeImages["ds-highbond"]}
          themeClass="emp-kpi emp-kpi--alerts"
        />
      </div>
      <div className="employee-visual-grid">
        <AnalyticsPanel
          title="Daily cutting activity"
          subtitle="Metres cut from individual rolls"
          badge="CUTTING FLOOR"
          icon={<Scissors size={15} />}
          thumbSrc={tapeImages["mask-fineline"]}
          className="emp-panel emp-panel--cutting"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyActivity} margin={{ top: 12, right: 16, left: -18, bottom: 0 }}>
                <CartesianGrid stroke="#EEECEE" vertical={false} />
                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#88858B" }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#88858B" }} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#F5F5F5" }} />
                <Bar
                  dataKey="cuts"
                  name="Cut metres"
                  fill="#FD3706"
                  radius={[5, 5, 0, 0]}
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Weekly stock usage"
          subtitle="Usage trend from the live movement ledger"
          badge="USAGE TREND"
          icon={<TrendingUp size={15} />}
          thumbSrc={tapeImages["foam-pe"]}
          className="emp-panel emp-panel--usage"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyInventory.slice(1)}
                margin={{ top: 12, right: 14, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="employeeUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FD3706" stopOpacity={0.3} />
                    <stop offset="1" stopColor="#FD3706" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EEECEE" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11, fill: "#88858B" }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#88858B" }} />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone"
                  dataKey="used"
                  name="Used metres"
                  stroke="#FD3706"
                  strokeWidth={2.5}
                  fill="url(#employeeUsage)"
                  animationDuration={1100}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Available roll lengths"
          subtitle="Current product stock against minimum level"
          badge="WAREHOUSE STOCK"
          icon={<Layers size={15} />}
          bgSrc={employeeOperations}
          className="roll-visual-panel emp-panel emp-panel--rolls"
        >
          <div className="roll-progress-list">
            {rollProgress.map((product) => {
              const percentage = Math.min(
                100,
                Math.round(
                  (product.metres / Math.max(product.minimumMetres * 3, product.metres)) * 100,
                ),
              );
              return (
                <div className="roll-progress" key={product.sku}>
                  <img
                    className="emp-roll-thumb"
                    src={tapeImages[product.imageKey]}
                    alt={product.name}
                  />
                  <div>
                    <strong>{product.name}</strong>
                    <span>
                      {product.rolls} rolls · {product.metres.toLocaleString()} m
                    </span>
                    <div className="progress-track">
                      <i style={{ width: `${percentage}%` }} />
                    </div>
                  </div>
                  <b>{percentage}%</b>
                </div>
              );
            })}
          </div>
        </AnalyticsPanel>
      </div>
      <div className="dashboard-grid">
        <section className="panel movement-panel emp-panel emp-panel--movements">
          <div className="panel-heading">
            <div className="emp-panel-title-wrap">
              <span className="emp-panel-icon">
                <History size={15} />
              </span>
              <div>
                <span className="emp-panel-kicker">DAILY ACTIVITY LOG</span>
                <h3>Recent stock movements</h3>
                <p>Latest receipts, cuts and adjustments</p>
              </div>
            </div>
            <button onClick={() => onNavigate("Stock History")}>
              View all <Icon name="arrow" size={15} />
            </button>
          </div>
          <MovementTable movements={movements} />
        </section>
        <aside className="panel quick-actions emp-panel emp-panel--actions">
          <div className="emp-actions-bg" aria-hidden="true">
            <img src={adminWarehouse} alt="" />
          </div>
          <div className="panel-heading">
            <div className="emp-panel-title-wrap">
              <span className="emp-panel-icon">
                <ScanLine size={15} />
              </span>
              <div>
                <span className="emp-panel-kicker">FLOOR SHORTCUTS</span>
                <h3>Quick actions</h3>
                <p>Common stock operations</p>
              </div>
            </div>
          </div>
          {[
            ["Receive new stock", "Add rolls to inventory", <PackagePlus size={16} key="p" />, "Add Stock"],
            ["Record tape cut", "Deduct from a roll", <Scissors size={16} key="c" />, "Tape Cutting"],
            ["Find a roll", "Search 200+ tape SKUs", <Boxes size={16} key="b" />, "Inventory"],
          ].map(([t, s, iconNode, target]) => (
            <button key={String(t)} onClick={() => onNavigate(String(target))}>
              <span>{iconNode}</span>
              <div>
                <strong>{t}</strong>
                <small>{s}</small>
              </div>
              <Icon name="chevron" size={16} />
            </button>
          ))}
        </aside>
      </div>
    </>
  );
}

function AdminDashboard({
  products,
  movements,
  onNavigate,
}: {
  products: TapeProduct[];
  movements: MovementRow[];
  onNavigate: (tab: string) => void;
}) {
  const { inventoryTotals, monthlyInventory, categoryInventory, lowStockProducts } = useMemo(
    () => computeAnalytics(products, movements),
    [products, movements],
  );

  return (
    <>
      <DashboardHero portal="admin" movementsCount={movements.length} />
      <div className="kpi-grid kpi-grid--5">
        <KpiCard
          icon="box"
          label="Total products"
          value={String(products.length)}
          meta="active catalogue"
          spark={products.slice(0, 12).map((_, i) => (i + 1) * 16)}
        />
        <KpiCard
          icon="package"
          label="Total rolls"
          value={inventoryTotals.rolls.toLocaleString()}
          meta="traceable Roll IDs"
          spark={monthlyInventory.map((item) => Math.round(item.metres / 40))}
        />
        <KpiCard
          icon="layers"
          label="Inventory metres"
          value={`${(inventoryTotals.metres / 1000).toFixed(1)}k`}
          meta="available stock"
          spark={monthlyInventory.map((item) => item.metres)}
        />
        <KpiCard
          icon="chart"
          label="Inventory value"
          value={`₹${(inventoryTotals.value / 100000).toFixed(1)}L`}
          meta="live stock value"
          spark={monthlyInventory.map((item) => item.value)}
        />
        <KpiCard
          icon="warning"
          label="Low stock"
          value={String(lowStockProducts.length)}
          meta="Requires attention"
          spark={lowStockProducts
            .slice(0, 10)
            .map((product) => Math.max(20, product.minimumMetres - product.metres))}
          warn
        />
      </div>
      <div className="admin-chart-grid">
        <AnalyticsPanel
          title="Monthly stock movement"
          subtitle="Available metres across the last six months"
          className="chart-wide"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={monthlyInventory}
                margin={{ top: 12, right: 16, left: -12, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="stockArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#FD3706" stopOpacity={0.28} />
                    <stop offset="1" stopColor="#FD3706" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#EEECEE" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#88858B" }} />
                <Tooltip content={<ChartTip />} />
                <Area
                  type="monotone"
                  dataKey="metres"
                  name="Available metres"
                  stroke="#FD3706"
                  strokeWidth={2.5}
                  fill="url(#stockArea)"
                  animationDuration={1100}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Inventory distribution"
          subtitle="Available metres by product category"
        >
          <div className="donut-layout">
            <div className="rechart-donut">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryInventory}
                    dataKey="metres"
                    nameKey="name"
                    innerRadius={47}
                    outerRadius={72}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {categoryInventory.map((entry, index) => (
                      <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<ChartTip />} />
                </PieChart>
              </ResponsiveContainer>
              <span>
                <strong>{inventoryTotals.metres.toLocaleString()}</strong>
                <small>Total metres</small>
              </span>
            </div>
            <div className="chart-legend">
              {categoryInventory.map((item, index) => (
                <span key={item.name}>
                  <i style={{ background: chartColors[index % chartColors.length] }} />
                  {item.name}
                  <b>{Math.round((item.metres / Math.max(1, inventoryTotals.metres)) * 100)}%</b>
                </span>
              ))}
            </div>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Purchase vs usage"
          subtitle="Stock received compared with tape consumed"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyInventory}
                margin={{ top: 12, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid stroke="#EEECEE" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 9, fill: "#88858B" }} />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#F5F5F5" }} />
                <Bar dataKey="received" name="Purchased" fill="#222026" radius={[4, 4, 0, 0]} />
                <Bar dataKey="used" name="Used" fill="#FD3706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel title="Inventory value trends" subtitle="Live asset value by month">
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={monthlyInventory}
                margin={{ top: 12, right: 16, left: -8, bottom: 0 }}
              >
                <CartesianGrid stroke="#EEECEE" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                  tickFormatter={(value) => `₹${Math.round(value / 100000)}L`}
                />
                <Tooltip content={<ChartTip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  name="Inventory value"
                  stroke="#FD3706"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: "#fff", strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Product category distribution"
          subtitle="Roll count across every category"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryInventory}
                  dataKey="rolls"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={75}
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${String(name).split(" ")[0]} ${Math.round((percent ?? 0) * 100)}%`
                  }
                >
                  {categoryInventory.map((entry, index) => (
                    <Cell key={entry.name} fill={chartColors[index % chartColors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
        <AnalyticsPanel
          title="Low stock overview"
          subtitle="Available metres against minimum threshold"
        >
          <div className="rechart-frame">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                layout="vertical"
                data={lowStockProducts.slice(0, 5)}
                margin={{ top: 16, right: 20, left: 20, bottom: 4 }}
              >
                <CartesianGrid stroke="#EEECEE" horizontal={false} />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                />
                <YAxis
                  type="category"
                  dataKey="sku"
                  width={72}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 9, fill: "#88858B" }}
                />
                <Tooltip content={<ChartTip />} cursor={{ fill: "#F5F5F5" }} />
                <Bar dataKey="metres" name="Available" fill="#FD3706" radius={[0, 5, 5, 0]} />
                <Bar dataKey="minimumMetres" name="Minimum" fill="#DBDBDB" radius={[0, 5, 5, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </AnalyticsPanel>
      </div>
      <div className="dashboard-grid">
        <section className="panel movement-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent stock movements</h3>
              <p>All inventory transactions</p>
            </div>
            <button onClick={() => onNavigate("Stock Movements")}>
              View all <Icon name="arrow" size={15} />
            </button>
          </div>
          <MovementTable movements={movements} />
        </section>
        <aside className="panel alerts">
          <div className="panel-heading">
            <div>
              <h3>Low stock alerts</h3>
              <p>{lowStockProducts.length} products need attention</p>
            </div>
          </div>
          {lowStockProducts.slice(0, 5).map((p) => (
            <div key={p.sku}>
              <span className="alert-icon">
                <Icon name="warning" />
              </span>
              <div>
                <strong>{p.name}</strong>
                <small>
                  {p.rolls} rolls · {p.metres} m remaining
                </small>
              </div>
              <span className={`status status--${p.status.toLowerCase()}`}>
                <i />
                {p.status}
              </span>
            </div>
          ))}
          <button className="view-all" onClick={() => onNavigate("Low Stock Alerts")}>
            View all alerts <Icon name="arrow" size={15} />
          </button>
        </aside>
      </div>
    </>
  );
}

function ProductManagement({
  products,
  onAddProduct,
  notify,
}: {
  products: TapeProduct[];
  onAddProduct: (product: TapeProduct) => void;
  notify: (s: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All categories");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<TapeProduct | null>(null);
  const [creating, setCreating] = useState(false);

  const [newName, setNewName] = useState("");
  const [newSku, setNewSku] = useState("");
  const [newCat, setNewCat] = useState<TapeCategory>("Double-Sided Tapes");
  const [newType, setNewType] = useState("PET Double-Sided Tape");
  const [newWidth, setNewWidth] = useState("19 mm");
  const [newThick, setNewThick] = useState("0.20 mm");
  const [newBrand, setNewBrand] = useState("Motobond OEM");
  const [newLength, setNewLength] = useState("50 m");
  const [newBuy, setNewBuy] = useState("240");
  const [newSell, setNewSell] = useState("335");
  const [newMin, setNewMin] = useState("8");

  const pageSize = 20;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchQ =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.tapeType.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      const matchCat = category === "All categories" || p.category === category;
      const matchStatus = statusFilter === "All statuses" || p.status === statusFilter;
      return matchQ && matchCat && matchStatus;
    });
  }, [products, query, category, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const defaultImageForCat: Record<TapeCategory, TapeImageKey> = {
    "Double-Sided Tapes": "ds-pet",
    "Masking Tapes": "mask-crepe",
    "Foam Tapes": "foam-acrylic",
    "Specialty Tapes": "spec-alufoil",
  };

  return (
    <>
      <div className="page-intro">
        <div>
          <h2>Product management</h2>
          <p>
            Manage all {products.length} industrial tape specifications, pricing and stock
            thresholds.
          </p>
        </div>
        <Button onClick={() => setCreating(true)}>
          <Icon name="plus" /> Add product
        </Button>
      </div>
      <section className="panel inventory-panel">
        <div className="toolbar">
          <label className="search-box">
            <Icon name="search" />
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search products, SKU, brand or tape type..."
            />
          </label>
          <label className="select-box">
            <Icon name="filter" />
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
            >
              <option>All categories</option>
              {CATEGORY_LIST.map((c) => (
                <option key={c.category}>{c.category}</option>
              ))}
            </select>
          </label>
          <label className="select-box">
            <Icon name="filter" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option>All statuses</option>
              <option>Healthy</option>
              <option>Low</option>
              <option>Critical</option>
            </select>
          </label>
          <span>
            {filtered.length} of {products.length} products
          </span>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Specifications</th>
                <th>Standard roll</th>
                <th>Purchase / Selling</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {paged.map((p) => (
                <tr key={p.sku}>
                  <td>
                    <div className="table-product-cell">
                      <img className="table-thumb" src={tapeImages[p.imageKey]} alt={p.name} />
                      <div>
                        <strong>{p.name}</strong>
                        <small className="cell-sub">
                          {p.sku} · {p.brand}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <strong>{p.category}</strong>
                    <small className="cell-sub">{p.tapeType}</small>
                  </td>
                  <td>
                    {p.width} × {p.thickness}
                  </td>
                  <td>{p.standardLength}</td>
                  <td>
                    <strong>₹{p.purchasePrice}</strong> / ₹{p.sellingPrice}
                  </td>
                  <td>
                    <span className={`status status--${p.status.toLowerCase()}`}>
                      <i />
                      {p.status}
                    </span>
                  </td>
                  <td>
                    <button className="row-action" onClick={() => setSelected(p)}>
                      Specs <Icon name="chevron" size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length > 0 && (
            <div className="pagination">
              <span>
                Showing {(safePage - 1) * pageSize + 1}–
                {Math.min(safePage * pageSize, filtered.length)} of {filtered.length} products
              </span>
              <div>
                <button disabled={safePage <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                  ‹
                </button>
                <button className="current">{safePage}</button>
                <button
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {selected && (
        <div className="modal-backdrop">
          <div className="modal modal--wide">
            <button className="modal-close" onClick={() => setSelected(null)}>
              <Icon name="close" />
            </button>
            <div className="modal-product-head">
              <img src={tapeImages[selected.imageKey]} alt={selected.name} />
              <div>
                <span className="eyebrow">
                  <span /> {selected.category} · {selected.sku}
                </span>
                <h3>{selected.name}</h3>
                <p>{selected.application}</p>
              </div>
            </div>
            <div className="modal-spec-grid">
              <div className="modal-spec-item">
                <small>TAPE TYPE & BRAND</small>
                <strong>
                  {selected.tapeType} · {selected.brand}
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>DIMENSIONS</small>
                <strong>
                  {selected.width} × {selected.thickness} ({selected.standardLength})
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>ADHESIVE & LINER</small>
                <strong>
                  {selected.adhesiveSystem} · {selected.linerType}
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>TEMPERATURE RATING</small>
                <strong>{selected.tempResistance}</strong>
              </div>
              <div className="modal-spec-item">
                <small>PURCHASE / SELLING PRICE</small>
                <strong>
                  ₹{selected.purchasePrice} / ₹{selected.sellingPrice}
                </strong>
              </div>
              <div className="modal-spec-item">
                <small>STOCK / MIN LEVEL</small>
                <strong>
                  {selected.rolls} rolls ({selected.metres} m) / Min {selected.minimumStockLevel} rolls
                </strong>
              </div>
            </div>
            <div className="modal-actions">
              <Button secondary onClick={() => setSelected(null)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      )}

      {creating && (
        <div className="modal-backdrop">
          <div className="modal modal--wide">
            <button className="modal-close" onClick={() => setCreating(false)}>
              <Icon name="close" />
            </button>
            <h3>Add new industrial tape SKU</h3>
            <form
              className="form-grid"
              style={{ padding: "12px 0 0" }}
              onSubmit={(e) => {
                e.preventDefault();
                const skuClean = newSku.trim().toUpperCase();
                if (products.some((p) => p.sku.toUpperCase() === skuClean)) {
                  notify(`SKU ${skuClean} already exists in the database.`);
                  return;
                }
                const rollLen = Number.parseFloat(newLength) || 50;
                const minRolls = Math.max(1, Number.parseInt(newMin, 10) || 8);
                const buy = Math.max(10, Number.parseInt(newBuy, 10) || 200);
                const sell = Math.max(buy, Number.parseInt(newSell, 10) || 300);
                const rolls = minRolls + 12;
                const metres = Math.round(rolls * rollLen);
                onAddProduct({
                  id: `MB-${products.length + 1}`,
                  name: newName.trim(),
                  sku: skuClean,
                  category: newCat,
                  tapeType: newType.trim(),
                  width: newWidth.trim(),
                  thickness: newThick.trim(),
                  brand: newBrand.trim(),
                  standardLength: newLength.trim(),
                  purchasePrice: buy,
                  sellingPrice: sell,
                  minimumStockLevel: minRolls,
                  rolls,
                  metres,
                  unitValue: Math.round(sell / rollLen),
                  minimumMetres: Math.round(minRolls * rollLen),
                  status: "Healthy",
                  imageKey: defaultImageForCat[newCat],
                  application: "Tier-1 & Tier-2 automotive industrial assembly specification.",
                  adhesiveSystem: "High-Performance Industrial Acrylic",
                  tempResistance: "-40°C to +150°C",
                  linerType: "Siliconized Release Liner",
                });
                setCreating(false);
                setNewName("");
                setNewSku("");
                notify(`Product ${skuClean} added to live inventory database.`);
              }}
            >
              <label className="span-2">
                Product Name
                <input
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Motobond DS-190 Emblem Mounting PET Tape 19mm"
                />
              </label>
              <label>
                Unique SKU
                <input
                  required
                  value={newSku}
                  onChange={(e) => setNewSku(e.target.value)}
                  placeholder="e.g. MB-DS-190"
                />
              </label>
              <label>
                Category
                <select
                  value={newCat}
                  onChange={(e) => setNewCat(e.target.value as TapeCategory)}
                >
                  {CATEGORY_LIST.map((c) => (
                    <option key={c.category}>{c.category}</option>
                  ))}
                </select>
              </label>
              <label>
                Tape Type
                <input required value={newType} onChange={(e) => setNewType(e.target.value)} />
              </label>
              <label>
                Brand / Manufacturer
                <input required value={newBrand} onChange={(e) => setNewBrand(e.target.value)} />
              </label>
              <label>
                Width
                <input required value={newWidth} onChange={(e) => setNewWidth(e.target.value)} />
              </label>
              <label>
                Thickness
                <input required value={newThick} onChange={(e) => setNewThick(e.target.value)} />
              </label>
              <label>
                Standard Roll Length
                <input required value={newLength} onChange={(e) => setNewLength(e.target.value)} />
              </label>
              <label>
                Min Stock Level (Rolls)
                <input
                  required
                  type="number"
                  min="1"
                  value={newMin}
                  onChange={(e) => setNewMin(e.target.value)}
                />
              </label>
              <label>
                Purchase Price (₹)
                <input
                  required
                  type="number"
                  min="1"
                  value={newBuy}
                  onChange={(e) => setNewBuy(e.target.value)}
                />
              </label>
              <label>
                Selling Price (₹)
                <input
                  required
                  type="number"
                  min="1"
                  value={newSell}
                  onChange={(e) => setNewSell(e.target.value)}
                />
              </label>
              <div className="modal-actions span-2" style={{ marginTop: 12 }}>
                <Button secondary onClick={() => setCreating(false)}>
                  Cancel
                </Button>
                <Button type="submit">Save product</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function GenericAdminView({
  title,
  products,
  movements,
  onNavigate,
}: {
  title: string;
  products: TapeProduct[];
  movements: MovementRow[];
  onNavigate: (tab: string) => void;
}) {
  const details: Record<string, string> = {
    Vendors: "Manage suppliers, contact details and associated product purchasing.",
    "Purchase History": "Review purchase orders, vendors and received stock entries.",
    "Stock Movements": "Audit every receipt, cut and stock adjustment.",
    "Low Stock Alerts": "Products currently below their defined minimum stock levels.",
    Inventory: "View all live inventory and individually tracked rolls.",
  };
  if (title === "Stock Movements" || title === "Purchase History")
    return (
      <>
        <div className="page-intro">
          <div>
            <h2>{title}</h2>
            <p>{details[title]}</p>
          </div>
          <Button secondary>Export CSV</Button>
        </div>
        <section className="panel">
          <MovementTable movements={movements} admin />
        </section>
      </>
    );
  if (title === "Low Stock Alerts") {
    const lowStock = products.filter((p) => p.status !== "Healthy");
    return (
      <>
        <div className="page-intro">
          <div>
            <h2>Low Stock Alerts</h2>
            <p>{lowStock.length} products currently below minimum stock threshold.</p>
          </div>
          <Button onClick={() => onNavigate("Add Stock")}>
            <Icon name="plus" /> Receive stock
          </Button>
        </div>
        <section className="panel inventory-panel">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Rolls</th>
                  <th>Available / Minimum</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.sku}>
                    <td>
                      <div className="table-product-cell">
                        <img className="table-thumb" src={tapeImages[p.imageKey]} alt={p.name} />
                        <div>
                          <strong>{p.name}</strong>
                          <small className="cell-sub">{p.sku}</small>
                        </div>
                      </div>
                    </td>
                    <td>{p.category}</td>
                    <td>{p.rolls}</td>
                    <td>
                      <strong>{p.metres.toLocaleString()} m</strong> /{" "}
                      {p.minimumMetres.toLocaleString()} m
                    </td>
                    <td>
                      <span className={`status status--${p.status.toLowerCase()}`}>
                        <i />
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  }
  return (
    <>
      <div className="page-intro">
        <div>
          <h2>{title}</h2>
          <p>{details[title]}</p>
        </div>
        <Button onClick={() => onNavigate("Products")}>
          <Icon name="plus" /> {title === "Vendors" ? "Add vendor" : "Create order"}
        </Button>
      </div>
      <section className="panel placeholder-content">
        <span className="icon-box">
          <Icon name={title === "Vendors" ? "users" : "box"} size={24} />
        </span>
        <h3>{title} workspace</h3>
        <p>
          Use the controls above to manage and review {title.toLowerCase()} across Motobond
          Industries.
        </p>
        <div className="skeleton-lines">
          <i />
          <i />
          <i />
        </div>
      </section>
    </>
  );
}

function formatMovementTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startYesterday = startToday - 86_400_000;
  const targetDay = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const hhmm = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
  if (targetDay === startToday) return `Today, ${hhmm}`;
  if (targetDay === startYesterday) return `Yesterday, ${hhmm}`;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function buildMovementProjection(apiMovements: ApiStockMovement[]): {
  rows: MovementRow[];
  meta: Record<string, AuditMeta>;
} {
  const rows: MovementRow[] = [];
  const meta: Record<string, AuditMeta> = {};

  apiMovements.forEach((m, idx) => {
    const qtyLabel = m.quantityChange >= 0 ? `+${m.quantityChange} m` : `${m.quantityChange} m`;
    rows.push([
      formatMovementTime(m.timestamp || m.createdAt),
      m.productName,
      m.rollId,
      qtyLabel,
      m.transactionType,
    ]);
    const entry: AuditMeta = {
      sku: m.sku,
      previousMetres: m.previousStock,
      updatedMetres: m.updatedStock,
      rollsDelta: m.rollsDelta,
      employee: m.operatorName,
    };
    meta[`${m.rollId}-${idx}`] = entry;
    meta[m.rollId] = entry;
  });

  return { rows, meta };
}

function PortalApp({
  portal,
  authUser,
  products,
  vendors,
  purchases,
  movements,
  auditMeta,
  loadingData,
  apiError,
  onRetrySync,
  onReceiveStock,
  onCutTape,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onVendorsChange,
  exit,
  onLogout,
}: {
  portal: "employee" | "admin";
  authUser: AuthUser | null;
  products: TapeProduct[];
  vendors: VendorRecord[];
  purchases: ApiPurchaseReceipt[];
  movements: MovementRow[];
  auditMeta: Record<string, AuditMeta>;
  loadingData: boolean;
  apiError: string;
  onRetrySync: () => void;
  onReceiveStock: (
    sku: string,
    addedRolls: number,
    addedMetres: number,
    receiptMeta?: StockReceiptMeta,
  ) => Promise<void>;
  onCutTape: (
    sku: string,
    cutMetres: number,
    rollId: string,
    employee?: string,
    cuttingDate?: string,
  ) => Promise<{ roll?: ApiRoll } | void>;
  onAddProduct: (product: TapeProduct) => Promise<void>;
  onUpdateProduct: (product: TapeProduct) => Promise<void>;
  onDeleteProduct: (sku: string) => Promise<void>;
  onVendorsChange: (vendors: VendorRecord[]) => void;
  exit: () => void;
  onLogout: () => void;
}) {
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const notify = (message: string) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3500);
  };
  const lowCount = useMemo(
    () => products.filter((p) => p.status !== "Healthy").length,
    [products],
  );

  const content = useMemo(() => {
    if (active === "Dashboard")
      return portal === "admin" ? (
        <AdminDashboard products={products} movements={movements} onNavigate={setActive} />
      ) : (
        <EmployeeDashboard products={products} movements={movements} onNavigate={setActive} />
      );
    if (active === "Inventory")
      return portal === "employee" ? (
        <EmployeeInventoryStage products={products}>
          <InventoryView
            products={products}
            onAddStockClick={() => setActive("Add Stock")}
          />
        </EmployeeInventoryStage>
      ) : (
        <AdminInventoryStage products={products}>
          <InventoryView
            products={products}
            onAddStockClick={() => setActive("Products")}
          />
        </AdminInventoryStage>
      );
    if (active === "Add Stock")
      return (
        <StockForm
          products={products}
          vendors={vendors}
          onReceiveStock={onReceiveStock}
          notify={notify}
        />
      );
    if (active === "Tape Cutting")
      return <CuttingView products={products} onCutTape={onCutTape} notify={notify} />;
    if (active === "Stock History")
      return portal === "employee" ? (
        <StockHistoryView
          products={products}
          movements={movements}
          auditMeta={auditMeta}
          notify={notify}
        />
      ) : (
        <>
          <div className="page-intro">
            <div>
              <h2>Stock history</h2>
              <p>Complete audit log of receipts, cuts and adjustments.</p>
            </div>
            <Button secondary>Export CSV</Button>
          </div>
          <section className="panel">
            <MovementTable movements={movements} admin />
          </section>
        </>
      );
    if (active === "Products")
      return (
        <ProductCatalogManager
          products={products}
          onAddProduct={onAddProduct}
          onUpdateProduct={onUpdateProduct}
          onDeleteProduct={onDeleteProduct}
          notify={notify}
        />
      );
    if (active === "Stock Movements")
      return (
        <StockMovementsView
          movements={movements}
          products={products}
          auditMeta={auditMeta}
          onExportSuccess={notify}
        />
      );
    if (active === "Purchase History")
      return (
        <PurchaseHistoryView
          movements={movements}
          purchases={purchases}
          products={products}
          vendors={vendors}
          onExportSuccess={notify}
        />
      );
    if (active === "Low Stock Alerts")
      return (
        <LowStockAlertsView
          products={products}
          onReceiveStock={onReceiveStock}
          notify={notify}
        />
      );
    if (active === "Vendors")
      return (
        <VendorsManagement
          vendors={vendors}
          products={products}
          onVendorsChange={onVendorsChange}
          onNavigatePurchaseHistory={() => setActive("Purchase History")}
          notify={notify}
        />
      );
    return (
      <GenericAdminView
        title={active}
        products={products}
        movements={movements}
        onNavigate={setActive}
      />
    );
  }, [
    active,
    portal,
    products,
    vendors,
    purchases,
    movements,
    auditMeta,
    onReceiveStock,
    onCutTape,
    onAddProduct,
    onUpdateProduct,
    onDeleteProduct,
    onVendorsChange,
  ]);

  return (
    <div className={`portal-shell portal-shell--${portal}`}>
      <div
        className={`sidebar-overlay ${menuOpen ? "open" : ""}`}
        onClick={() => setMenuOpen(false)}
      />
      <div className={`sidebar-wrap ${menuOpen ? "open" : ""}`}>
        <Sidebar
          portal={portal}
          active={active}
          setActive={setActive}
          close={() => setMenuOpen(false)}
          userName={authUser?.name}
        />
      </div>
      <div className="portal-main">
        <Topbar
          title={active}
          portal={portal}
          openMenu={() => setMenuOpen(true)}
          exit={exit}
          onLogout={onLogout}
          alertCount={lowCount}
          onAlertClick={() => setActive(portal === "admin" ? "Low Stock Alerts" : "Inventory")}
        />
        <main className="portal-content">
          {apiError && (
            <div
              role="alert"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                background: "#fef2f2",
                border: "1px solid #fecaca",
                color: "#991b1b",
                borderRadius: 10,
                padding: "10px 14px",
                marginBottom: 14,
                fontSize: 13,
              }}
            >
              <span>{apiError}</span>
              <Button secondary onClick={onRetrySync}>
                Retry sync
              </Button>
            </div>
          )}
          {loadingData && products.length === 0 ? (
            <div className="panel" style={{ padding: 28, textAlign: "center", fontSize: 14 }}>
              Loading live inventory records from Motobond server...
            </div>
          ) : (
            content
          )}
        </main>
      </div>
      {toast && (
        <div className="toast">
          <span>
            <Icon name="check" />
          </span>
          <div>
            <strong>Notification</strong>
            <p>{toast}</p>
          </div>
          <button onClick={() => setToast("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [portal, setPortal] = useState<Portal>("website");
  const [loginTarget, setLoginTarget] = useState<"employee" | "admin" | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => getStoredAuthUser());
  const [products, setProducts] = useState<TapeProduct[]>(() => loadInventoryDatabase());
  const [vendors, setVendors] = useState<VendorRecord[]>(() => loadVendorDatabase());
  const [purchases, setPurchases] = useState<ApiPurchaseReceipt[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [auditMeta, setAuditMeta] = useState<Record<string, AuditMeta>>({});
  const [loadingPortalData, setLoadingPortalData] = useState(false);
  const [portalApiError, setPortalApiError] = useState("");

  const syncPublicCatalogue = async () => {
    try {
      const liveProducts = await productsApi.list();
      if (liveProducts.length > 0) {
        setProducts(liveProducts);
      }
    } catch {
      // Keep public showcase hydrated if backend server is offline during static preview
    }
  };

  const syncPortalCollections = async (role: AuthUser["role"]) => {
    setLoadingPortalData(true);
    setPortalApiError("");
    try {
      const [liveProducts, liveVendors, liveMovements, livePurchases] = await Promise.all([
        productsApi.list(),
        vendorsApi.list(),
        movementsApi.list({ limit: 200 }),
        role === "Admin" ? purchasesApi.list() : Promise.resolve([] as ApiPurchaseReceipt[]),
      ]);
      setProducts(liveProducts);
      setVendors(liveVendors);
      const projected = buildMovementProjection(liveMovements);
      setMovements(projected.rows);
      setAuditMeta(projected.meta);
      setPurchases(livePurchases);
    } catch (err) {
      setPortalApiError(
        err instanceof Error
          ? err.message
          : "Unable to synchronize live inventory data from the backend API.",
      );
    } finally {
      setLoadingPortalData(false);
    }
  };

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setAuthUser(null);
      setPortal((current) => {
        if (current !== "website") {
          void authApi
            .openPortalSession(current)
            .then((session) => setAuthUser(session.user))
            .catch(() => {
              setLoginTarget(current);
              setPortal("website");
            });
        }
        return current;
      });
    });

    void syncPublicCatalogue();

    const token = getAuthToken();
    if (token) {
      authApi
        .me()
        .then((user) => setAuthUser(user))
        .catch(() => {
          clearAuthSession();
          setAuthUser(null);
        });
    }

    return () => setUnauthorizedHandler(null);
  }, []);

  const handleOpenPortal = async (target: "employee" | "admin") => {
    const hasRightSession =
      Boolean(authUser && getAuthToken()) &&
      ((target === "admin" && authUser?.role === "Admin") ||
        (target === "employee" && authUser?.role === "Employee"));

    if (hasRightSession && authUser) {
      setPortal(target);
      void syncPortalCollections(authUser.role);
      return;
    }

    setPortalApiError("");
    try {
      const session = await authApi.openPortalSession(target);
      setAuthUser(session.user);
      setPortal(target);
      void syncPortalCollections(session.user.role);
    } catch (err) {
      const apiErr = err as { code?: string; message?: string };
      if (apiErr?.code === "DIRECT_ACCESS_DISABLED") {
        setLoginTarget(target);
        return;
      }
      // Enter portal directly even if backend is offline and surface sync status banner
      setPortalApiError(
        err instanceof Error
          ? err.message
          : "Unable to connect to Motobond API server. Ensure npm run dev:server is running.",
      );
      setPortal(target);
    }
  };

  const handleLoginSuccess = (user: AuthUser, target: "employee" | "admin") => {
    setAuthUser(user);
    setLoginTarget(null);
    setPortal(target);
    void syncPortalCollections(user.role);
  };

  const handleLogout = async () => {
    await authApi.logout();
    setAuthUser(null);
    setPurchases([]);
    setMovements([]);
    setAuditMeta({});
    setPortal("website");
  };

  const handleReceiveStock = async (
    sku: string,
    addedRolls: number,
    addedMetres: number,
    receiptMeta?: StockReceiptMeta,
  ) => {
    const res = await inventoryApi.receiveStock({
      sku,
      rollsAdded: addedRolls,
      metresAdded: addedMetres,
      vendorId: receiptMeta?.vendorId,
      vendorName: receiptMeta?.vendorName,
      purchaseDate: receiptMeta?.purchaseDate,
      poNumber: receiptMeta?.poNumber,
      invoiceNumber: receiptMeta?.invoiceNumber,
      offerDetails: receiptMeta?.offerDetails,
      materialNotes: receiptMeta?.materialNotes,
    });
    setProducts((prev) =>
      prev.map((p) => (p.sku === res.product.sku ? res.product : p)),
    );
    if (res.receipt) {
      setPurchases((prev) => [res.receipt, ...prev]);
    }
    const freshMovements = await movementsApi.list({ limit: 200 });
    const projected = buildMovementProjection(freshMovements);
    setMovements(projected.rows);
    setAuditMeta(projected.meta);
  };

  const handleCutTape = async (
    sku: string,
    cutMetres: number,
    rollId: string,
    employee = "Inventory Operator · Shift A",
    cuttingDate?: string,
  ) => {
    const res = await cutsApi.create({
      sku,
      rollId,
      cutMetres,
      operatorName: employee,
      cuttingDate,
    });
    setProducts((prev) =>
      prev.map((p) => (p.sku === res.product.sku ? res.product : p)),
    );
    const freshMovements = await movementsApi.list({ limit: 200 });
    const projected = buildMovementProjection(freshMovements);
    setMovements(projected.rows);
    setAuditMeta(projected.meta);
    return { roll: res.roll };
  };

  const handleAddProduct = async (newProduct: TapeProduct) => {
    try {
      const created = await productsApi.create(newProduct);
      setProducts((prev) => [created, ...prev]);
    } catch (err) {
      setPortalApiError(err instanceof Error ? err.message : "Failed to create product.");
    }
  };

  const handleUpdateProduct = async (updatedProduct: TapeProduct) => {
    try {
      const saved = await productsApi.update(updatedProduct.sku, updatedProduct);
      setProducts((prev) => prev.map((p) => (p.sku === saved.sku ? saved : p)));
    } catch (err) {
      setPortalApiError(err instanceof Error ? err.message : "Failed to update product.");
    }
  };

  const handleDeleteProduct = async (sku: string) => {
    try {
      await productsApi.remove(sku);
      setProducts((prev) => prev.filter((p) => p.sku !== sku));
    } catch (err) {
      setPortalApiError(err instanceof Error ? err.message : "Failed to delete product.");
    }
  };

  if (portal === "website") {
    return (
      <>
        <Landing openPortal={handleOpenPortal} products={products} />
        {loginTarget && (
          <PortalLoginModal
            targetPortal={loginTarget}
            onSuccess={handleLoginSuccess}
            onClose={() => setLoginTarget(null)}
          />
        )}
      </>
    );
  }

  return (
    <PortalApp
      portal={portal}
      authUser={authUser}
      products={products}
      vendors={vendors}
      purchases={purchases}
      movements={movements}
      auditMeta={auditMeta}
      loadingData={loadingPortalData}
      apiError={portalApiError}
      onRetrySync={() => authUser && void syncPortalCollections(authUser.role)}
      onReceiveStock={handleReceiveStock}
      onCutTape={handleCutTape}
      onAddProduct={handleAddProduct}
      onUpdateProduct={handleUpdateProduct}
      onDeleteProduct={handleDeleteProduct}
      onVendorsChange={setVendors}
      exit={() => setPortal("website")}
      onLogout={() => void handleLogout()}
    />
  );
}
