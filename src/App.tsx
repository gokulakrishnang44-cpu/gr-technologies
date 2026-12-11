import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "./supabaseClient";

const services = [
  { icon: "⌘", title: "Web Development", description: "Modern, responsive and user-friendly websites for your business." },
  { icon: "▣", title: "Software Development", description: "Custom software solutions designed around your business needs." },
  { icon: "☁", title: "Cloud Solutions", description: "Scalable cloud technology to improve business flexibility." },
  { icon: "✧", title: "AI Solutions", description: "Intelligent technology solutions for smarter workflows." },
  { icon: "▤", title: "UI / UX Design", description: "Clean, intuitive and engaging digital experiences." },
  { icon: "⌁", title: "IT Consulting", description: "Technology guidance for your business growth." },
];

type PortfolioProject = {
  id: string;
  project_name: string;
  project_type: string;
  description: string;
  project_url: string;
  image_path: string;
  created_at: string;
};

type ConsultationStatus = "Pending" | "Approved" | "Rejected" | "Completed";

type TrackingResult = {
  tracking_id: string;
  status: ConsultationStatus;
  created_at: string;
};

type Theme = "light" | "dark";

function Header({ theme, toggleTheme }: { theme: Theme; toggleTheme: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const links = [
    ["Home", "/"],
    ["About", "/about"],
    ["Services", "/services"],
    ["Portfolio", "/portfolio"],
    ["Track Consultation", "/track"],
    ["Contact", "/contact"],
  ];

  return (
    <header className="header">
      <a href="/" className="brand">
        <div className="brand-logo">W</div>
        <div className="brand-name">
          <strong><span className="brand-web">WEB</span><span className="brand-no">NO</span></strong>
          <span>INNOVATION THROUGH TECHNOLOGY</span>
        </div>
      </a>

      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
        ☰
      </button>

      <nav className={menuOpen ? "nav open" : "nav"}>
        {links.map(([name, path]) => (
          <a
            key={path}
            href={path}
            className={window.location.pathname === path ? "active" : ""}
            onClick={() => setMenuOpen(false)}
          >
            {name}
          </a>
        ))}

        <button className="theme-toggle" type="button" onClick={toggleTheme}>
          {theme === "light" ? "🌙 Dark" : "☀️ Light"}
        </button>

        <a href="/contact" className="nav-button" onClick={() => setMenuOpen(false)}>
          Get Consultation
        </a>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <a href="/" className="brand">
          <div className="brand-logo">W</div>
          <div className="brand-name">
            <strong><span className="brand-web">WEB</span><span className="brand-no">NO</span></strong>
            <span>INNOVATION THROUGH TECHNOLOGY</span>
          </div>
        </a>

        <p>
          Engineering the future.
          <br />
          Empowering possibilities.
        </p>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} WEBNO. All rights reserved.</span>
        <a href="/">Back to Home ↑</a>
      </div>
    </footer>
  );
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">YOUR TECHNOLOGY PARTNER</span>
          <h1>
            Building Digital
            <br />
            Solutions for a
            <br />
            <span>Smarter Future.</span>
          </h1>
          <p>
            We transform ideas into meaningful digital experiences through
            innovative technology, intelligent solutions and creative thinking.
          </p>
          <div className="hero-actions">
            <a href="/services" className="primary-button">Explore Our Services →</a>
            <a href="/about" className="secondary-button">Discover More</a>
          </div>
          <div className="hero-note">Innovation. Technology. Possibilities.</div>
        </div>

        <div className="hero-visual">
          <div className="visual-card">
            <div className="visual-top">
              <span>WEBNO</span>
              <span>TECHNOLOGY</span>
            </div>
            <div className="visual-orbit">
              <div className="orbit-ring ring-one"></div>
              <div className="orbit-ring ring-two"></div>
              <div className="orbit-core">W</div>
            </div>
            <div className="visual-bottom">
              ENGINEERING THE FUTURE.
              <span>EMPOWERING POSSIBILITIES.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <p>TECHNOLOGY THAT MOVES YOUR BUSINESS FORWARD</p>
        <div>
          <span>Web Development</span>
          <span>Cloud Technology</span>
          <span>Software Solutions</span>
          <span>Digital Innovation</span>
        </div>
      </section>

      <section className="section home-about">
        <div>
          <span className="section-label">ABOUT WEBNO</span>
          <h2>Turning Ideas Into <br /><span>Digital Possibilities.</span></h2>
        </div>
        <div>
          <p>
            We believe technology should make things simpler, smarter and
            better. We focus on creating digital solutions that help businesses
            adapt, grow and move forward.
          </p>
          <a href="/about" className="text-link">Learn More About Us →</a>
        </div>
      </section>

      <section className="section services-section">
        <div className="section-heading centered">
          <span className="section-label">WHAT WE DO</span>
          <h2>Our <span>Services</span></h2>
          <p>Technology solutions designed to support your business goals.</p>
        </div>
        <ServiceCards limit={3} />
        <div className="center-button">
          <a href="/services" className="primary-button">View All Services →</a>
        </div>
      </section>

      <section className="section home-cta">
        <span className="section-label">HAVE A PROJECT IN MIND?</span>
        <h2>Let's Build Something <span>Great.</span></h2>
        <p>Tell us about your idea and let's explore the possibilities.</p>
        <a href="/contact" className="primary-button">Get a Consultation →</a>
      </section>
    </>
  );
}

function About() {
  return (
    <>
      <PageBanner
        label="GET TO KNOW US"
        title="About WEBNO"
        description="Technology, creativity and innovation working together."
      />
      <section className="section about-content">
        <span className="section-label">WHO WE ARE</span>
        <h2>Turning Ideas Into <span>Possibilities.</span></h2>
        <p>
          WEBNO is focused on developing digital solutions that help
          businesses move forward. We believe every good solution starts with
          understanding the problem and choosing the right technology.
        </p>
        <p>
          Our areas of interest include web development, software solutions,
          cloud technology, user experience design and IT consulting.
        </p>
        <div className="about-values">
          <article>
            <h3>Our Vision</h3>
            <p>To create meaningful digital experiences through technology and innovation.</p>
          </article>
          <article>
            <h3>Our Mission</h3>
            <p>To understand business needs and develop practical technology solutions.</p>
          </article>
          <article>
            <h3>Our Approach</h3>
            <p>Customer-focused thinking, thoughtful design and continuous improvement.</p>
          </article>
        </div>
      </section>
      <section className="section home-cta">
        <h2>Let's Work <span>Together.</span></h2>
        <p>Have a business idea? We would love to hear about it.</p>
        <a href="/contact" className="primary-button">Contact Us →</a>
      </section>
    </>
  );
}

function ServiceCards({ limit }: { limit?: number }) {
  const displayedServices = limit ? services.slice(0, limit) : services;

  return (
    <div className="service-grid">
      {displayedServices.map((service, index) => (
        <article className="service-card" key={service.title}>
          <div className="service-icon">{service.icon}</div>
          <span className="service-number">0{index + 1} / SERVICES</span>
          <h3>{service.title}</h3>
          <p>{service.description}</p>
          <a href="/contact">Discuss Your Project →</a>
        </article>
      ))}
    </div>
  );
}

function Services() {
  return (
    <>
      <PageBanner
        label="WHAT WE OFFER"
        title="Our Services"
        description="Explore technology solutions designed around your business."
      />
      <section className="section services-section">
        <ServiceCards />
      </section>
      <section className="section home-cta">
        <h2>Need a <span>Custom Solution?</span></h2>
        <p>Let's understand your requirements and discuss your project.</p>
        <a href="/contact" className="primary-button">Request Consultation →</a>
      </section>
    </>
  );
}

function Portfolio() {
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProjects() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("portfolio")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Portfolio loading error:", error.message);
        setError("Unable to load projects right now. Please try again later.");
        setProjects([]);
      } else {
        setProjects((data ?? []) as PortfolioProject[]);
      }

      setLoading(false);
    }

    fetchProjects();
  }, []);

  return (
    <>
      <PageBanner
        label="OUR WORK"
        title="Our Portfolio"
        description="Ideas transformed into meaningful digital experiences."
      />
      <section className="section portfolio-section">
        {loading ? (
          <p className="portfolio-message">Loading projects...</p>
        ) : error ? (
          <p className="portfolio-message portfolio-error">{error}</p>
        ) : projects.length === 0 ? (
          <div className="portfolio-empty">
            <h3>Our Projects Are Coming Soon</h3>
            <p>We are working on showcasing our projects here. Please visit again soon.</p>
          </div>
        ) : (
          <div className="public-portfolio-grid">
            {projects.map((project) => {
              const imageUrl = project.image_path
                ? supabase.storage.from("portfolio-images").getPublicUrl(project.image_path).data.publicUrl
                : "";

              return (
                <article className="public-portfolio-card" key={project.id}>
                  {imageUrl ? (
                    <img className="public-portfolio-image" src={imageUrl} alt={project.project_name} />
                  ) : (
                    <div className="public-portfolio-no-image">WEBNO</div>
                  )}
                  <div className="public-portfolio-content">
                    <span className="public-portfolio-type">{project.project_type}</span>
                    <h3>{project.project_name}</h3>
                    <p>{project.description}</p>
                    {project.project_url && (
                      <a
                        href={project.project_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link"
                      >
                        View Project →
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [trackingId, setTrackingId] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const newTrackingId = `GR-${crypto.randomUUID()
      .replace(/-/g, "")
      .slice(0, 12)
      .toUpperCase()}`;

    setLoading(true);
    setErrorMessage("");

    const { error } = await supabase
      .from("consultations")
      .insert([
        {
          tracking_id: newTrackingId,
          name: formData.get("name") as string,
          customer_type: formData.get("customer_type") as string,
          email: formData.get("email") as string,
          phone: formData.get("phone") as string,
          service: formData.get("service") as string,
          message: formData.get("message") as string,
          status: "Pending",
        },
      ]);

    setLoading(false);

    if (error) {
      console.error("Consultation submission error:", error.message);
      setErrorMessage("Unable to submit your request. Please try again.");
      return;
    }

    setTrackingId(newTrackingId);
    setSubmitted(true);
    form.reset();
  }

  return (
    <>
      <PageBanner
        label="LET'S CONNECT"
        title="Contact Us"
        description="Tell us about your requirements. Let's start a conversation."
      />

      <section className="section contact-layout">
        <div className="contact-info">
          <span className="section-label">GET IN TOUCH</span>
          <h2>Let's Create Something <span>Meaningful.</span></h2>
          <p>
            Share your project requirements with us. We can discuss suitable
            solutions and possible next steps.
          </p>
          <div className="contact-points">
            <p>✓ Understand your requirements</p>
            <p>✓ Discuss suitable solutions</p>
            <p>✓ Explore the next steps</p>
          </div>
        </div>

        <form className="consultation-form" onSubmit={handleSubmit}>
          <h3>Request a Consultation</h3>
          <p>Share your details and project requirements.</p>

          {submitted ? (
            <div className="success-message">
              <h3>Thank You!</h3>
              <p>Your consultation request has been submitted successfully.</p>

              <div style={{
                margin: "20px 0",
                padding: "18px",
                border: "1px solid #bfdbfe",
                borderRadius: "12px",
                background: "#eff6ff",
                color: "#1e3a8a",
              }}>
                <p style={{ margin: "0 0 8px", fontWeight: 600 }}>
                  Your Consultation Tracking ID
                </p>
                <strong style={{ fontSize: "22px", letterSpacing: "1px" }}>
                  {trackingId}
                </strong>
                <p style={{ margin: "10px 0 0", fontSize: "13px" }}>
                  Please save this ID. You will need it to check your consultation status.
                </p>
                <button
                  type="button"
                  onClick={() => void navigator.clipboard.writeText(trackingId)}
                  style={{
                    marginTop: "12px",
                    padding: "8px 14px",
                    border: "1px solid #93c5fd",
                    borderRadius: "7px",
                    background: "#ffffff",
                    color: "#1d4ed8",
                    cursor: "pointer",
                  }}
                >
                  Copy Tracking ID
                </button>
              </div>

              <a href="/track" className="primary-button">
                Track Consultation
              </a>

              <button
                type="button"
                className="primary-button"
                style={{ marginTop: "12px" }}
                onClick={() => {
                  setSubmitted(false);
                  setTrackingId("");
                }}
              >
                Submit Another Enquiry
              </button>
            </div>
          ) : (
            <>
              <label>
                Full Name
                <input type="text" name="name" placeholder="Enter your name" required />
              </label>

              <label>
                Customer Type
                <select name="customer_type" required defaultValue="">
                  <option value="" disabled>Select customer type</option>
                  <option value="Individual">Individual</option>
                  <option value="Business">Business</option>
                </select>
              </label>

              <div className="form-row">
                <label>
                  Email Address
                  <input type="email" name="email" placeholder="Enter your email" required />
                </label>
                <label>
                  Phone Number
                  <input type="tel" name="phone" placeholder="Enter your phone" required />
                </label>
              </div>

              <label>
                Service Required
                <select name="service" required defaultValue="">
                  <option value="" disabled>Select a service</option>
                  {services.map((service) => (
                    <option key={service.title} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Project Description
                <textarea
                  name="message"
                  rows={5}
                  placeholder="Tell us about your project..."
                  required
                />
              </label>

              {errorMessage && <p className="portfolio-error">{errorMessage}</p>}

              <button className="primary-button submit-button" type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Submit Enquiry →"}
              </button>

              <small>We will use your details to respond to your enquiry.</small>
            </>
          )}
        </form>
      </section>
    </>
  );
}

function TrackConsultation() {
  const [trackingInput, setTrackingInput] = useState("");
  const [result, setResult] = useState<TrackingResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleTrack(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trackingId = trackingInput.trim().toUpperCase();

    setLoading(true);
    setErrorMessage("");
    setResult(null);

    if (!/^GR-[A-F0-9]{10,12}$/.test(trackingId)) {
      setErrorMessage("Please enter a valid tracking ID.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase.rpc(
      "get_consultation_status",
      { p_tracking_id: trackingId }
    );

    setLoading(false);

    if (error) {
      console.error("Tracking error:", error.message);
      setErrorMessage("Unable to check the status right now. Please try again.");
      return;
    }

    const record = (data as TrackingResult[] | null)?.[0];

    if (!record) {
      setErrorMessage("No consultation found. Please check your tracking ID.");
      return;
    }

    setResult(record);
  }

  const statusColors: Record<ConsultationStatus, { background: string; color: string }> = {
    Pending: { background: "#fef3c7", color: "#92400e" },
    Approved: { background: "#dcfce7", color: "#166534" },
    Rejected: { background: "#fee2e2", color: "#991b1b" },
    Completed: { background: "#dbeafe", color: "#1e40af" },
  };

  return (
    <>
      <PageBanner
        label="CONSULTATION STATUS"
        title="Track Your Consultation"
        description="Enter your tracking ID to check the latest status of your request."
      />

      <section className="section" style={{ maxWidth: "720px", margin: "0 auto" }}>
        <form className="consultation-form" onSubmit={handleTrack}>
          <h3>Track Consultation</h3>
          <p>Enter the unique tracking ID received after submitting your consultation.</p>

          <label>
            Consultation Tracking ID
            <input
              type="text"
              value={trackingInput}
              onChange={(event) => setTrackingInput(event.target.value.toUpperCase())}
              placeholder="Example: GR-A1B2C3D4E5F6"
              required
            />
          </label>

          {errorMessage && <p className="portfolio-error">{errorMessage}</p>}

          <button className="primary-button submit-button" type="submit" disabled={loading}>
            {loading ? "Checking Status..." : "Check Status →"}
          </button>

          {result && (
            <div style={{
              marginTop: "24px",
              padding: "20px",
              border: "1px solid #e2e8f0",
              borderRadius: "12px",
            }}>
              <h3 style={{ marginTop: 0 }}>Consultation Details</h3>
              <p>
                <strong>Tracking ID:</strong> {result.tracking_id}
              </p>
              <p>
                <strong>Submitted On:</strong>{" "}
                {new Date(result.created_at).toLocaleString("en-IN")}
              </p>
              <p style={{ marginBottom: 0 }}>
                <strong>Current Status:</strong>{" "}
                <span style={{
                  display: "inline-block",
                  padding: "6px 12px",
                  borderRadius: "20px",
                  fontWeight: 600,
                  background: statusColors[result.status].background,
                  color: statusColors[result.status].color,
                }}>
                  {result.status}
                </span>
              </p>
            </div>
          )}
        </form>
      </section>
    </>
  );
}

function PageBanner({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description: string;
}) {
  return (
    <section className="page-banner">
      <span className="section-label">{label}</span>
      <h1>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

function NotFound() {
  return (
    <section className="page-banner">
      <span className="section-label">404</span>
      <h1>Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <a href="/" className="primary-button">Back to Home</a>
    </section>
  );
}

function App() {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem("webno-theme") ?? localStorage.getItem("gr-theme");
    return savedTheme === "dark" ? "dark" : "light";
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("webno-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => current === "light" ? "dark" : "light");
  }

  const path = window.location.pathname.replace(/\/+$/, "") || "/";

  useEffect(() => {
    const elements = document.querySelectorAll(
      "main section, .service-card, .public-portfolio-card, .about-values article, .consultation-form, .contact-info, .hero-content, .hero-visual"
    );

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("reveal-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -35px 0px" }
    );

    elements.forEach((element) => {
      element.classList.add("reveal-on-scroll");
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, [path]);
  let page;

  switch (path) {
    case "/":
      page = <Home />;
      break;
    case "/about":
      page = <About />;
      break;
    case "/services":
      page = <Services />;
      break;
    case "/portfolio":
      page = <Portfolio />;
      break;
    case "/contact":
      page = <Contact />;
      break;
    case "/track":
      page = <TrackConsultation />;
      break;
    default:
      page = <NotFound />;
  }

  return (
    <>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <main key={path}>{page}</main>
      <Footer />
    </>
  );
}

export default App;