import { useEffect, useState } from "react";
import gsap from "gsap";
import { SECTIONS, useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import logo from "./logo.png";
import "./Navbar.css";

const Navbar = () => {
  const { activeSection, cameraRigRef, triggerShutter } = useExperience();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isExploded, setIsExploded] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const toggleExplodeView = () => {
    const next = !isExploded;
    setIsExploded(next);
    triggerShutter();
    gsap.to(cameraRigRef.current, {
      explode: next ? 1 : 0,
      duration: 1.1,
      ease: "power3.inOut",
    });
  };

  const activeMeta =
    SECTIONS.find((s) => s.id === activeSection) || SECTIONS[0];

  return (
    <>
      <header className={`cinematic-nav ${scrolled ? "is-scrolled" : ""}`}>
        <a
          href="#intro"
          className="nav-brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToSection("intro");
          }}
        >
          <img src={logo} alt="MR. KEMREWALA" className="nav-logo-img" />
          <span className="nav-brand-text">
            MR. <span>KEMREWALA</span>
          </span>
        </a>

        <div className="nav-scene-pill" aria-live="polite">
          <span className="scene-dot" />
          <span>
            SCENE {activeMeta.num} — {activeMeta.label.toUpperCase()}
          </span>
        </div>

        <div className="nav-actions">
          <MagneticButton
            className={`nav-explode-btn ${isExploded ? "is-active" : ""}`}
            onClick={toggleExplodeView}
            title="Inspect 3D camera mechanical components"
          >
            {isExploded ? "REASSEMBLE 3D" : "EXPLODE 3D"}
          </MagneticButton>

          <MagneticButton
            className="nav-book-btn"
            onClick={() => scrollToSection("booking")}
            triggerCameraShutter
          >
            BOOK SHOOT ↗
          </MagneticButton>

          <button
            type="button"
            className={`nav-menu-toggle ${menuOpen ? "is-open" : ""}`}
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle full-screen navigation"
            aria-expanded={menuOpen}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Full-Screen Cinematic Navigation Overlay */}
      <div className={`fullscreen-menu ${menuOpen ? "is-open" : ""}`}>
        <div className="fullscreen-menu-inner">
          <div className="fullscreen-menu-left">
            <span className="eyebrow-mono">MR. KEMREWALA // CHAPTERS</span>
            <ul className="fullscreen-nav-list">
              {SECTIONS.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    className={`fullscreen-nav-item ${
                      activeSection === sec.id ? "is-active" : ""
                    }`}
                    onClick={() => scrollToSection(sec.id)}
                  >
                    <span className="fnav-num">{sec.num}</span>
                    <span className="fnav-label">{sec.label}</span>
                    <span className="fnav-arrow">↗</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="fullscreen-menu-right">
            <span className="eyebrow-mono">STUDIO DIRECT</span>
            <h3>Pune, Maharashtra</h3>
            <a href="mailto:himrkemrewala@gmail.com">himrkemrewala@gmail.com</a>
            <a href="tel:+918888908686">+91 8888908686</a>
            <div className="fullscreen-socials">
              <a
                href="https://instagram.com/mr.kemrewala"
                target="_blank"
                rel="noopener noreferrer"
              >
                INSTAGRAM
              </a>
              <a
                href="https://www.linkedin.com/in/parth-mahajan1020/"
                target="_blank"
                rel="noopener noreferrer"
              >
                LINKEDIN
              </a>
              <a
                href="https://x.com/@Parth_Maha1020"
                target="_blank"
                rel="noopener noreferrer"
              >
                X / TWITTER
              </a>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Navbar;
