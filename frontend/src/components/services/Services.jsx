import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { services } from "./services";
import { useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import "./Services.css";

const Services = ({ onSelectService }) => {
  const { triggerShutter } = useExperience();
  const [activeIdx, setActiveIdx] = useState(0);
  const current = services[activeIdx] || services[0];

  const handleSelect = (idx) => {
    setActiveIdx(idx);
    triggerShutter();
  };

  const handleInquireService = () => {
    triggerShutter();
    onSelectService?.(current.title);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section className="scene-services" id="services">
      <div className="services-shell">
        <div className="services-intro">
          <span className="eyebrow-mono">04 // SERVICES &amp; CRAFT</span>
          <h2>
            Capturing Every <em className="editorial-serif">Chapter</em>
            <br />
            of Your Story
          </h2>
          <p>
            From intimate portraits to grand celebrations, every photograph is
            crafted with emotion, creativity, and timeless elegance.
          </p>
        </div>

        <div className="services-stage">
          {/* Interactive Service Selector List */}
          <div className="services-index" role="tablist" aria-label="Photography services">
            {services.map((service, idx) => (
              <button
                key={service.title}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`service-row ${idx === activeIdx ? "is-active" : ""}`}
                onClick={() => handleSelect(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
              >
                <span className="service-idx">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div className="service-row-copy">
                  <h3>{service.title}</h3>
                  <p>{service.description}</p>
                </div>
                <span className="service-arrow">↗</span>
              </button>
            ))}
          </div>

          {/* Experimental 3D Depth Frame */}
          <div className="services-depth-viewer">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.title}
                className="depth-frame-card"
                initial={{ opacity: 0, rotateY: -12, scale: 0.95 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                exit={{ opacity: 0, rotateY: 12, scale: 0.95 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                data-cursor="view"
              >
                <img src={current.image} alt={current.title} loading="lazy" />
                <div className="depth-frame-overlay">
                  <span className="eyebrow-mono">
                    0{activeIdx + 1} // {current.title.toUpperCase()}
                  </span>
                  <p>{current.description}</p>
                  <MagneticButton
                    className="btn-primary-gold"
                    onClick={handleInquireService}
                  >
                    Inquire About {current.title} →
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
