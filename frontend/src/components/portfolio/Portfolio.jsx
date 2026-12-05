import { useState, useRef, forwardRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { portfolioData } from "./portfolioData";
import { useExperience } from "../../context/experienceStore";
import "./Portfolio.css";

function TiltPhotoCard({ src, title, index, onOpen }) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(900px) rotateY(${px * 12}deg) rotateX(${
      -py * 12
    }deg) scale3d(1.02, 1.02, 1.02)`;
  };

  const handleMouseLeave = () => {
    if (cardRef.current) {
      cardRef.current.style.transform =
        "perspective(900px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)";
    }
  };

  return (
    <motion.article
      ref={cardRef}
      className="exhibition-card"
      data-cursor="view"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onOpen}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06 }}
    >
      <div className="exhibition-img-wrap">
        <img
          src={src}
          alt={`${title} frame ${index + 1}`}
          loading="lazy"
          decoding="async"
        />
        <div className="exhibition-vignette" />
      </div>

      <div className="exhibition-meta">
        <span className="eyebrow-mono">
          FRAME {String(index + 1).padStart(2, "0")}
        </span>
        <h4>{title} Study</h4>
        <p>35mm • f/2.8 • Natural &amp; Studio Light</p>
      </div>
    </motion.article>
  );
}

const Portfolio = forwardRef((_, ref) => {
  const { triggerShutter } = useExperience();
  const [activeCategory, setActiveCategory] = useState("wedding");
  const [lightboxIndex, setLightboxIndex] = useState(-1);

  const selectedCategory =
    portfolioData.find((item) => item.id === activeCategory) || portfolioData[0];

  const categoryIndex = portfolioData.indexOf(selectedCategory);

  const handleCategoryChange = (id) => {
    triggerShutter();
    setActiveCategory(id);
  };

  const slides = selectedCategory.images.map((src, idx) => ({
    src,
    title: `${selectedCategory.title} — Frame 0${idx + 1}`,
  }));

  return (
    <section id="portfolio" ref={ref} className="scene-portfolio">
      <div className="portfolio-shell">
        <div className="portfolio-top-bar">
          <div>
            <span className="eyebrow-mono">03 // LENS PORTAL EXHIBITION</span>
            <h2 className="portfolio-headline">
              Moments, <em className="editorial-serif">Framed</em> to Last
            </h2>
          </div>

          <p className="portfolio-subtext">
            A curated collection of moments, emotions, and stories captured
            through my lens.
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="portfolio-tabs" role="tablist" aria-label="Portfolio categories">
          {portfolioData.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={cat.id === activeCategory}
              className={`portfolio-tab ${
                cat.id === activeCategory ? "is-active" : ""
              }`}
              onClick={() => handleCategoryChange(cat.id)}
            >
              <span className="tab-num">0{idx + 1}</span>
              <span>{cat.title}</span>
            </button>
          ))}
        </div>

        {/* Collection Header */}
        <div className="portfolio-collection-bar">
          <div>
            <span className="eyebrow-mono">
              COLLECTION 0{categoryIndex + 1} // {selectedCategory.images.length} FRAMES
            </span>
            <h3>{selectedCategory.title}</h3>
          </div>
          <p>
            Six frames from a visual study in light, atmosphere, and human
            detail.
          </p>
        </div>

        {/* 3D Tilt Exhibition Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selectedCategory.id}
            className="exhibition-grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {selectedCategory.images.map((img, idx) => (
              <TiltPhotoCard
                key={`${selectedCategory.id}-${idx}`}
                src={img}
                title={selectedCategory.title}
                index={idx}
                onOpen={() => {
                  triggerShutter();
                  setLightboxIndex(idx);
                }}
              />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <Lightbox
        open={lightboxIndex >= 0}
        close={() => setLightboxIndex(-1)}
        index={lightboxIndex}
        slides={slides}
      />
    </section>
  );
});

Portfolio.displayName = "Portfolio";

export default Portfolio;
