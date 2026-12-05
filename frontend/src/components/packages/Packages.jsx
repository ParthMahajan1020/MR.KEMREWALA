import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { api } from "../../api";
import { useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import "./Packages.css";

const CURATED_STUDIO_PACKAGES = [
  {
    _id: "studio-signature-wedding",
    name: "Signature Wedding",
    description:
      "Full-day wedding storytelling with candid emotions, rituals, and timeless editorial portraits.",
    price: 75000,
    duration: "Full Day (12 Hours)",
    photographers: 2,
    editedPhotos: 450,
    features: [
      "2 Lead & Candid Photographers",
      "450+ Color-Graded High-Res Frames",
      "Private Online Client Gallery",
    ],
  },
  {
    _id: "studio-prewedding-cinema",
    name: "Pre-Wedding Editorial",
    description:
      "Romantic outdoor or destination storytelling session crafted around your journey together.",
    price: 35000,
    duration: "6 Hours",
    photographers: 1,
    editedPhotos: 120,
    features: [
      "Location & Styling Consultation",
      "120+ Retouched Editorial Portraits",
      "Golden Hour & Dusk Sequences",
    ],
  },
  {
    _id: "studio-portrait-commercial",
    name: "Portrait & Commercial",
    description:
      "Studio or on-location portraits and brand campaigns engineered for visual impact.",
    price: 22000,
    duration: "3 Hours",
    photographers: 1,
    editedPhotos: 60,
    features: [
      "Studio Lighting Setup",
      "60+ High-Resolution Deliverables",
      "Commercial Usage Licensing",
    ],
  },
];

const Packages = ({ onSelectPackage }) => {
  const { triggerShutter } = useExperience();
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api("/catalog/packages")
      .then((data) => {
        if (Array.isArray(data.packages) && data.packages.length > 0) {
          setPackages(data.packages);
        } else {
          setPackages(CURATED_STUDIO_PACKAGES);
        }
      })
      .catch(() => {
        setPackages(CURATED_STUDIO_PACKAGES);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleBookPackage = (pkg) => {
    triggerShutter();
    onSelectPackage?.(pkg);
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="packages" className="scene-packages">
      <div className="packages-shell">
        <div className="packages-header">
          <span className="eyebrow-mono">05 // APERTURE WIDE OPEN — PACKAGES</span>
          <h2>
            Curated <em className="editorial-serif">Collections</em>
          </h2>
          <p>
            Transparent studio packages tailored for weddings, portraits,
            pre-weddings, events, and commercial productions.
          </p>
        </div>

        {loading ? (
          <p className="packages-loading eyebrow-mono">LOADING COLLECTIONS...</p>
        ) : (
          <div className="packages-grid">
            {packages.map((pkg, idx) => (
              <motion.article
                key={pkg._id || pkg.name}
                className={`package-card glass-panel ${idx === 0 ? "is-featured" : ""}`}
                initial={{ opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.1 }}
              >
                <div className="package-top">
                  <span className="eyebrow-mono">
                    COLLECTION {String(idx + 1).padStart(2, "0")}
                  </span>
                  {pkg.price !== null && pkg.price !== undefined && (
                    <div className="package-price">
                      ₹{Number(pkg.price).toLocaleString("en-IN")}
                    </div>
                  )}
                </div>

                <h3>{pkg.name}</h3>
                <p className="package-desc">{pkg.description}</p>

                <div className="package-specs">
                  {pkg.duration && <span>{pkg.duration}</span>}
                  {pkg.photographers && (
                    <span>
                      {pkg.photographers} Photographer
                      {pkg.photographers > 1 ? "s" : ""}
                    </span>
                  )}
                  {pkg.editedPhotos && <span>{pkg.editedPhotos}+ Edited Photos</span>}
                </div>

                {Array.isArray(pkg.features) && pkg.features.length > 0 && (
                  <ul className="package-features">
                    {pkg.features.map((feat, i) => (
                      <li key={i}>{feat}</li>
                    ))}
                  </ul>
                )}

                <MagneticButton
                  className="btn-primary-gold package-cta"
                  onClick={() => handleBookPackage(pkg)}
                >
                  Select Collection →
                </MagneticButton>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default Packages;
