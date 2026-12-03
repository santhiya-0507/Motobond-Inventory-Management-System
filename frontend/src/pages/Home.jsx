import { useEffect, useState } from "react";
import {
  ArrowRight,
  Menu,
  X,
  Package,
  Factory,
  Car,
  Zap,
  Boxes,
  ShieldCheck,
  Truck,
  Settings,
  CheckCircle2,
  Mail,
  MapPin,
  Layers,
  Box,
  Paintbrush,
  ClipboardCheck,
  Ruler,
  CircleDot,
  Wind,
  PanelsTopLeft,
} from "lucide-react";

const EMAIL = "info@motobondindustries.com";

const products = [
  {
    id: 1,
    name: "BOPP Packing Tapes",
    description: "Reliable adhesive solutions for carton sealing and packaging.",
    image: "/images/products/bopp-packing-tape.png",
    icon: <Package />,
    material: "BOPP Film",
    adhesive: "Acrylic / Hot Melt",
    width: "12 mm – 75 mm",
    thickness: "36 – 65 Micron",
    applications: [
      "Carton sealing",
      "E-commerce packaging",
      "Box bundling",
      "Warehouse packaging",
    ],
  },
  {
    id: 2,
    name: "Masking Tapes",
    description: "Suitable for painting, surface protection and precision masking.",
    image: "/images/products/masking-tape.png",
    icon: <Paintbrush />,
    material: "Crepe Paper",
    adhesive: "Rubber / Acrylic",
    width: "12 mm – 50 mm",
    thickness: "Application dependent",
    applications: [
      "Automotive painting",
      "Surface protection",
      "Paint masking",
      "Industrial finishing",
    ],
  },
  {
    id: 3,
    name: "Double Sided Tapes",
    description: "Adhesive solutions for mounting, joining and component assembly.",
    image: "/images/products/double-sided-tape.png",
    icon: <Layers />,
    material: "Tissue / PET",
    adhesive: "Acrylic / Rubber",
    width: "6 mm – 1000 mm",
    thickness: "Grade dependent",
    applications: [
      "Component mounting",
      "Interior assembly",
      "Panel bonding",
      "General attachment",
    ],
  },
  {
    id: 4,
    name: "Industrial Specialty Tapes",
    description: "Specialized tape categories for demanding industrial applications.",
    image: "/images/products/industrial-specialty-tape.png",
    icon: <Settings />,
    material: "Multiple Backings",
    adhesive: "Application Specific",
    width: "Grade dependent",
    thickness: "Grade dependent",
    applications: [
      "Industrial assembly",
      "Surface protection",
      "Component bonding",
      "Specialized applications",
    ],
  },
  {
    id: 5,
    name: "Automotive Tapes",
    description: "Tape solutions for automotive components, interiors and exteriors.",
    image: "/images/products/automotive-tape.png",
    icon: <Car />,
    material: "Foam / PET / PVC",
    adhesive: "Automotive Grade",
    width: "Grade dependent",
    thickness: "Grade dependent",
    applications: [
      "Automotive interiors",
      "Exterior trim",
      "Emblem attachment",
      "Component assembly",
    ],
  },
  {
    id: 6,
    name: "Electrical Insulation Tapes",
    description: "Tape categories for electrical insulation and wire management.",
    image: "/images/products/electrical-insulation-tape.png",
    icon: <Zap />,
    material: "PVC",
    adhesive: "Rubber Based",
    width: "12 mm – 50 mm",
    thickness: "Grade dependent",
    applications: [
      "Wire insulation",
      "Cable bundling",
      "Electrical maintenance",
      "Wire identification",
    ],
  },
  {
    id: 7,
    name: "Foam Tapes",
    description: "Foam-based adhesive solutions for mounting, cushioning and sealing.",
    image: "/images/products/foam-tape.png",
    icon: <Box />,
    material: "PE / EVA / PU Foam",
    adhesive: "Acrylic / Rubber",
    width: "6 mm – 1000 mm",
    thickness: "Grade dependent",
    applications: [
      "Automotive mounting",
      "Cushioning",
      "Sealing",
      "Component attachment",
    ],
  },
  {
    id: 8,
    name: "Protective & Surface Tapes",
    description: "Solutions designed to protect surfaces during handling and processing.",
    image: "/images/products/protective-surface-tape.png",
    icon: <ShieldCheck />,
    material: "PE / PVC Film",
    adhesive: "Low Tack Adhesive",
    width: "Grade dependent",
    thickness: "Grade dependent",
    applications: [
      "Surface protection",
      "Metal sheet protection",
      "Plastic surface protection",
      "Transportation protection",
    ],
  },
];

const industries = [
  {
    name: "Automotive",
    description: "Tape solutions for automotive assembly and components.",
    icon: <Car />,
  },
  {
    name: "Packaging",
    description: "Adhesive solutions for packaging and product protection.",
    icon: <Package />,
  },
  {
    name: "Electrical",
    description: "Tape categories for electrical applications.",
    icon: <Zap />,
  },
  {
    name: "Manufacturing",
    description: "Industrial tape solutions for production processes.",
    icon: <Factory />,
  },
];

const capabilities = [
  {
    icon: <Boxes />,
    title: "Product Range",
    description: "Multiple adhesive tape categories for different requirements.",
  },
  {
    icon: <ShieldCheck />,
    title: "Quality Focus",
    description: "Focus on product specifications and dependable supply.",
  },
  {
    icon: <Truck />,
    title: "Supply Support",
    description: "Organized inventory and stock movement management.",
  },
  {
    icon: <Settings />,
    title: "Application Support",
    description: "Explore suitable tape categories for your requirements.",
  },
];

const whyFeatures = [
  {
    icon: <Layers size={25} />,
    title: "Product Range",
    description: "Multiple adhesive tape categories for different requirements.",
  },
  {
    icon: <Settings size={25} />,
    title: "Application Support",
    description: "Explore suitable tape categories for your applications.",
  },
  {
    icon: <Boxes size={25} />,
    title: "Inventory Management",
    description: "Organized inventory and stock movement management.",
  },
];

const applicationCards = [
  {
    title: "Glazing & Mounting",
    image: "/images/applications/glazing-mounting.png",
    imageAlt:
      "Double-sided foam tape being applied along a glass window frame",
    icon: <PanelsTopLeft size={22} />,
  },
  {
    title: "Electrical Insulation",
    image: "/images/applications/electrical-insulation.png",
    imageAlt: "Black electrical insulation tape wrapped around wires and cables",
    icon: <Zap size={22} />,
  },
  {
    title: "Packaging & Sealing",
    image: "/images/applications/packaging-sealing.png",
    imageAlt: "Transparent BOPP tape sealing a cardboard box with a dispenser",
    icon: <Package size={22} />,
  },
  {
    title: "HVAC & Duct Sealing",
    image: "/images/applications/hvac-duct-sealing.png",
    imageAlt: "Aluminium foil tape applied to a ventilation duct joint",
    icon: <Wind size={22} />,
  },
];

function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  useEffect(() => {
    document.title =
      "Motobond Industries | Industrial Adhesive Tape Solutions";

    let meta = document.querySelector('meta[name="description"]');

    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }

    meta.content =
      "Explore Motobond Industries adhesive tape categories for automotive, packaging, electrical and manufacturing applications.";
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedProduct(null);
      }
    };

    if (selectedProduct) {
      document.body.style.overflow = "hidden";
      document.addEventListener("keydown", handleEscape);
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", handleEscape);
    };
  }, [selectedProduct]);

  const closeMenu = () => setMenuOpen(false);
  const closeProductDetails = () => setSelectedProduct(null);

  return (
    <main className="home-page">
      {/* NAVIGATION */}
      <header className="home-header">
        <nav className="home-nav">
          <a href="/" className="home-brand">
            <img
              src="/images/motobond-logo.png"
              alt="Motobond Industries"
              className="home-logo"
            />
          </a>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

          <div className={`home-nav-links ${menuOpen ? "active" : ""}`}>
            <a href="#home" onClick={closeMenu}>Home</a>
            <a href="#about" onClick={closeMenu}>About</a>
            <a href="#products" onClick={closeMenu}>Products</a>
            <a href="#industries" onClick={closeMenu}>Industries</a>
            <a href="#capabilities" onClick={closeMenu}>Capabilities</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </div>

          <div className="home-portal-buttons">
            <a href="/employee" className="home-employee-btn">
              Employee Portal <ArrowRight size={15} />
            </a>

            <a href="/admin" className="home-admin-btn">
              Admin Portal <ShieldCheck size={15} />
            </a>
          </div>
        </nav>
      </header>

      {/* HERO */}
      <section className="home-hero" id="home">
        <div className="hero-overlay"></div>

        <div className="home-hero-content">
          <div className="hero-tag">
            <span></span>
            INDUSTRIAL ADHESIVE TAPE SOLUTIONS
          </div>

          <h1>
            Bonding Solutions
            <br />
            <span>Built for Industry.</span>
          </h1>

          <p>
            Discover dependable adhesive tape categories designed to support
            industrial, automotive, packaging and manufacturing requirements.
          </p>

          <div className="home-hero-buttons">
            <a href="#products" className="home-primary-btn">
              Explore Products <ArrowRight size={18} />
            </a>

            <a href="/enquiry" className="home-outline-btn">
              Send an Enquiry
            </a>
          </div>

          <div className="hero-bottom-note">
            <ShieldCheck size={19} />
            Product Range · Industrial Applications · Supply Support
          </div>
        </div>

        <div className="hero-side-label">
          MOTOBOND INDUSTRIES
        </div>
      </section>

      {/* ABOUT */}
      <section className="home-about section-padding" id="about">
        <div className="about-image-wrap">
          <img
            src="/images/about-tape-collection.png"
            alt="Industrial adhesive tape product collection"
            loading="lazy"
          />

          <div className="about-image-label">
            <span>INDUSTRIAL</span>
            <strong>ADHESIVE SOLUTIONS</strong>
          </div>
        </div>

        <div className="about-content">
          <div className="section-eyebrow">
            <span></span> WHO WE ARE
          </div>

          <h2>
            Supporting Industries
            <span> Through Reliable Tape Solutions.</span>
          </h2>

          <p>
            Motobond Industries focuses on industrial adhesive tape categories
            for diverse business and application requirements.
          </p>

          <p>
            From packaging and automotive applications to electrical and
            manufacturing requirements, our product catalogue brings different
            tape solutions together in one place.
          </p>

          <a href="#products" className="text-link">
            Discover Our Products <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="home-products section-padding" id="products">
        <div className="section-heading">
          <div>
            <div className="section-eyebrow">
              <span></span> OUR PRODUCT RANGE
            </div>

            <h2>
              Explore Our <span>Products</span>
            </h2>
          </div>

          <p>
            Explore adhesive tape categories for different industrial and
            commercial applications.
          </p>
        </div>

        <div className="home-product-grid">
          {products.map((product) => (
            <article className="home-product-card" key={product.id}>
              <div className="product-image">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                />
              </div>

              <div className="product-card-content">
                <div className="product-card-icon">
                  {product.icon}
                </div>

                <h3>{product.name}</h3>
                <p>{product.description}</p>

                <button
                  type="button"
                  className="view-details-btn"
                  onClick={() => setSelectedProduct(product)}
                >
                  View Details <ArrowRight size={16} />
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="products-bottom">
          <p>Looking for a specific adhesive tape category?</p>

          <a href="/enquiry" className="home-dark-btn">
            Contact Our Team <ArrowRight size={17} />
          </a>
        </div>
      </section>

      {/* PRODUCT POPUP */}
      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onClick={closeProductDetails}
          role="presentation"
        >
          <div
            className="product-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="product-modal-close"
              onClick={closeProductDetails}
              aria-label="Close product details"
            >
              <X size={23} />
            </button>

            <div className="product-modal-image">
              <img
                src={selectedProduct.image}
                alt={selectedProduct.name}
              />
            </div>

            <div className="product-modal-content">
              <div className="section-eyebrow">
                <span></span> PRODUCT CATEGORY
              </div>

              <h2 id="product-modal-title">
                {selectedProduct.name}
              </h2>

              <div className="modal-orange-line"></div>

              <p className="product-modal-description">
                {selectedProduct.description}
              </p>

              <div className="product-specifications">
                {[
                  {
                    icon: <Layers />,
                    label: "Material",
                    value: selectedProduct.material,
                  },
                  {
                    icon: <CircleDot />,
                    label: "Adhesive",
                    value: selectedProduct.adhesive,
                  },
                  {
                    icon: <Ruler />,
                    label: "Width",
                    value: selectedProduct.width,
                  },
                  {
                    icon: <Package />,
                    label: "Thickness",
                    value: selectedProduct.thickness,
                  },
                ].map((spec) => (
                  <div className="product-spec-item" key={spec.label}>
                    {spec.icon}
                    <strong>{spec.label}</strong>
                    <span>{spec.value}</span>
                  </div>
                ))}
              </div>

              <h3 className="modal-applications-title">
                Key Applications
              </h3>

              <div className="product-application-list">
                {selectedProduct.applications.map((item) => (
                  <div key={item}>
                    <CheckCircle2 size={18} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="product-modal-footer">
                <a
                  href={`/enquiry?product=${encodeURIComponent(
                    selectedProduct.name
                  )}`}
                  className="home-primary-btn"
                >
                  <ClipboardCheck size={18} />
                  Request a Quote
                  <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* INDUSTRIES */}
      <section className="home-industries section-padding" id="industries">
        <div className="section-heading">
          <div>
            <div className="section-eyebrow">
              <span></span> INDUSTRIES WE SERVE
            </div>

            <h2>
              Solutions Across <span>Industries.</span>
            </h2>
          </div>

          <p>
            Different industries have different bonding, protection and
            packaging requirements.
          </p>
        </div>

        <div className="home-industry-grid">
          {industries.map((industry) => (
            <article className="home-industry-card" key={industry.name}>
              <div className="industry-icon">
                {industry.icon}
              </div>

              <h3>{industry.name}</h3>
              <p>{industry.description}</p>

              <a
                href="/enquiry"
                aria-label={`Enquire about ${industry.name}`}
              >
                <ArrowRight size={19} />
              </a>
            </article>
          ))}
        </div>
      </section>

      {/* CAPABILITIES */}
      <section
        className="home-capabilities section-padding"
        id="capabilities"
      >
        <div className="capabilities-heading">
          <div className="section-eyebrow">
            <span></span> OUR CAPABILITIES
          </div>

          <h2>
            Focused on Quality.
            <br />
            <span>Driven by Reliability.</span>
          </h2>

          <p>
            We focus on bringing together product variety, organized inventory
            and customer-oriented enquiry support.
          </p>

          <a href="/enquiry" className="home-primary-btn">
            Discuss Your Requirements <ArrowRight size={18} />
          </a>
        </div>

        <div className="capabilities-grid">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.title}>
              <div className="capability-icon">
                {item.icon}
              </div>

              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* WHY MOTOBOND + CONTACT */}
      <section
        className="home-why home-why-connect section-padding"
        id="contact"
      >
        <div className="why-content">
          <div className="section-eyebrow">
            <span></span> WHY MOTOBOND
          </div>

          <h2>
            A Clearer Way to Explore
            <span> Industrial Tape Solutions.</span>
          </h2>

          <p>
            Explore product categories and connect with our team to discuss
            your adhesive tape requirements.
          </p>

          <div className="why-feature-list">
            {whyFeatures.map((feature) => (
              <article className="why-feature" key={feature.title}>
                <div className="why-feature-icon" aria-hidden="true">
                  {feature.icon}
                </div>
                <div>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="connect-cta">
            <div className="section-eyebrow">
              <span></span> LET'S CONNECT
            </div>

            <p>
              Tell us what you need. Our team is ready to help with your
              product enquiries and requirements.
            </p>

            <div className="connect-contact-row">
              <a href="/enquiry" className="home-contact-btn">
                Send an Enquiry <ArrowRight size={19} />
              </a>

              <a
                href={`mailto:${EMAIL}`}
                className="connect-email"
                aria-label={`Email ${EMAIL}`}
              >
                <Mail size={20} />
                <span>{EMAIL}</span>
              </a>
            </div>
          </div>
        </div>

        <div className="application-grid">
          {applicationCards.map((card) => (
            <article className="application-card" key={card.title}>
              <img
                className="application-photo"
                src={card.image}
                alt={card.imageAlt}
                loading="lazy"
                decoding="async"
              />
              <div className="application-card-label">
                <span className="application-card-icon" aria-hidden="true">
                  {card.icon}
                </span>
                <h3>{card.title}</h3>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="home-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <img
              src="/images/motobond-logo.png"
              alt="Motobond Industries"
            />

            <p>
              Industrial adhesive tape categories and solutions for diverse
              applications.
            </p>

            <div className="footer-socials" aria-label="Social media">
              <span aria-label="Instagram">◎</span>
              <span aria-label="Facebook">f</span>
              <span aria-label="LinkedIn">in</span>
              <span aria-label="Email"><Mail size={16} /></span>
            </div>
          </div>

          <div className="footer-column">
            <h3>Quick Links</h3>
            <a href="#home">Home</a>
            <a href="#about">About Us</a>
            <a href="#products">Products</a>
            <a href="#industries">Industries</a>
            <a href="#contact">Contact</a>
          </div>

          <div className="footer-column">
            <h3>Explore</h3>
            <a href="#products">BOPP Packing Tapes</a>
            <a href="#products">Masking Tapes</a>
            <a href="#products">Double Sided Tapes</a>
            <a href="/employee">Employee Portal</a>
            <a href="/admin">Admin Portal</a>
          </div>

          <div className="footer-column footer-contact">
            <h3>Get in Touch</h3>

            <a href={`mailto:${EMAIL}`}>
              <Mail size={17} />
              {EMAIL}
            </a>

            <span>
              <MapPin size={17} />
              Motobond Industries
            </span>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Motobond Industries. All rights reserved.</p>
          <p>Industrial Adhesive Tape Solutions</p>
        </div>
      </footer>
    </main>
  );
}

export default Home;