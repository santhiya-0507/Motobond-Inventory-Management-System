import { ArrowRight, Package, Factory, ShieldCheck } from "lucide-react";

function Home() {
    return (
        <div>
            {/* Navigation */}
            <nav className="navbar">
                <h2>MOTOBOND<span> INDUSTRIES</span></h2>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <a href="#about">About</a>
                    <a href="#products">Products</a>
                    <a href="#industries">Industries</a>
                    <a href="#contact">Contact</a>
                </div>

                <div className="portal-buttons">
                    <a href="/employee" className="portal-button">
                        Employee Portal <ArrowRight size={16} />
                    </a>

                    <a href="/admin" className="portal-button admin-portal-button">
                        Admin Portal <ShieldCheck size={16} />
                    </a>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="hero" id="home">
                <div className="hero-content">
                    <p className="eyebrow">INDUSTRIAL ADHESIVE SOLUTIONS</p>

                    <h1>
                        Reliable Tape Solutions
                        <span> For Every Industry.</span>
                    </h1>

                    <p className="hero-description">
                        Delivering dependable adhesive tape solutions
                        designed for industrial performance, quality
                        and precision.
                    </p>

                    <div className="hero-buttons">
                        <a href="#products" className="primary-button">
                            Explore Products <ArrowRight size={18} />
                        </a>

                        <a href="#contact" className="secondary-button">
                            Contact Us
                        </a>
                    </div>
                </div>

                <div className="hero-card">
                    <Package size={55} />
                    <h3>Industrial Tape Solutions</h3>
                    <p>Quality. Precision. Reliability.</p>
                </div>
            </section>

            {/* About Section */}
            <section className="about-section" id="about">
                <p className="eyebrow">WHO WE ARE</p>
                <h2>Solutions Built Around Quality</h2>
                <p>
                    Motobond Industries provides industrial adhesive
                    tape solutions for diverse applications. Our focus
                    is on product quality, dependable supply and
                    customer satisfaction.
                </p>
            </section>

            {/* Products Section */}
            <section className="products-section" id="products">
                <p className="eyebrow">OUR PRODUCTS</p>
                <h2>Explore Our Tape Categories</h2>

                <div className="info-grid">
                    {[
                        "BOPP Packing Tape",
                        "Masking Tape",
                        "Double Sided Tape",
                        "Industrial Specialty Tape"
                    ].map((item) => (
                        <div className="info-card" key={item}>
                            <Package size={30} />
                            <h3>{item}</h3>
                            <p>
                                Explore reliable adhesive solutions for
                                industrial applications.
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Industries Section */}
            <section className="industries-section" id="industries">
                <p className="eyebrow">INDUSTRIES WE SERVE</p>
                <h2>Supporting Different Industries</h2>

                <div className="info-grid">
                    {[
                        "Packaging",
                        "Automotive",
                        "Electrical",
                        "Manufacturing"
                    ].map((item) => (
                        <div className="info-card" key={item}>
                            <Factory size={30} />
                            <h3>{item}</h3>
                        </div>
                    ))}
                </div>
            </section>

            {/* Capabilities Section */}
            <section className="capabilities-section">
                <ShieldCheck size={45} />
                <h2>Committed to Quality and Reliability</h2>
                <p>
                    Consistent product standards, dependable inventory
                    management and customer-focused solutions.
                </p>
            </section>

            {/* Contact Section */}
            <section className="contact-section" id="contact">
                <h2>Looking for the Right Tape Solution?</h2>
                <p>Get in touch with our team for product enquiries.</p>

                <a href="/enquiry" className="primary-button">
                    Contact Our Team <ArrowRight size={18} />
                </a>
            </section>

            {/* Footer */}
            <footer className="footer">
                <h3>MOTOBOND INDUSTRIES</h3>
                <p>Industrial Adhesive Tape Solutions</p>
                <p>© 2026 Motobond Industries. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default Home;