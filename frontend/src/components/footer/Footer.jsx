import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { SECTIONS } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import logo from "./logo.png";
import contactPhoto from "../contact/contact.png";
import "./Footer.css";

const Footer = ({ onOpenAdmin }) => {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <footer className="scene-finale" id="finale">
      <div
        className="finale-backdrop"
        style={{ backgroundImage: `url(${contactPhoto})` }}
        aria-hidden="true"
      />
      <div className="finale-veil" aria-hidden="true" />

      <div className="finale-inner">
        {/* Top Editorial Brand Statement */}
        <div className="finale-hero-band">
          <span className="eyebrow-mono">07 // APERTURE CLOSED — FINALE</span>

          <div className="finale-brand-lockup">
            <img src={logo} alt="MR. KEMREWALA" className="finale-logo-badge" />
            <h2 className="finale-giant-brand">
              MR. <span>KEMREWALA</span>
            </h2>
          </div>

          <p className="finale-editorial-quote">
            &ldquo;Every photograph is more than a picture—it&apos;s a memory
            preserved forever.&rdquo;
          </p>

          <div className="finale-cta-group">
            <MagneticButton
              className="btn-primary-gold"
              onClick={() => scrollToSection("contact")}
              triggerCameraShutter
            >
              Get in Touch →
            </MagneticButton>
            <MagneticButton
              className="btn-ghost-ring"
              onClick={() => scrollToSection("intro")}
              triggerCameraShutter
            >
              Return to Scene 01 ↑
            </MagneticButton>
          </div>
        </div>

        {/* Magazine 4-Column Directory */}
        <div className="finale-columns">
          <div className="finale-col">
            <span className="eyebrow-mono">THE STUDIO</span>
            <p className="finale-studio-copy">
              Capturing timeless moments with creativity, emotion, and a modern
              visual style. Based in Pune, available worldwide.
            </p>
          </div>

          <div className="finale-col">
            <span className="eyebrow-mono">CHAPTERS</span>
            <ul className="finale-nav-links">
              {SECTIONS.slice(0, 6).map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#${sec.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(sec.id);
                    }}
                  >
                    <span>{sec.num}</span> {sec.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="finale-col">
            <span className="eyebrow-mono">CONTACT</span>
            <div className="finale-contact-list">
              <a href="mailto:himrkemrewala@gmail.com">
                <MdEmail />
                <span>himrkemrewala@gmail.com</span>
              </a>
              <a href="tel:+918888908686">
                <MdPhone />
                <span>+91 8888908686</span>
              </a>
              <div className="finale-location">
                <MdLocationOn />
                <span>Pune, Maharashtra</span>
              </div>
            </div>
          </div>

          <div className="finale-col">
            <span className="eyebrow-mono">FOLLOW</span>
            <div className="finale-socials">
              <a
                href="https://instagram.com/mr.kemrewala"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
              >
                <FaInstagram />
              </a>
              <a
                href="https://facebook.com/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://x.com/@Parth_Maha1020"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X"
              >
                <FaXTwitter />
              </a>
              <a
                href="https://www.linkedin.com/in/parth-mahajan1020/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
              >
                <FaLinkedinIn />
              </a>
            </div>
          </div>
        </div>

        <div className="finale-bottom">
          <span>
            © {new Date().getFullYear()} MR. KEMREWALA. All Rights Reserved.
          </span>
          <div className="finale-bottom-right">
            <span>PUNE, MAHARASHTRA • VISUAL STORYTELLER</span>
            <button
              type="button"
              className="finale-admin-link"
              onClick={onOpenAdmin}
            >
              Studio Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
