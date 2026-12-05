import { motion } from "framer-motion";
import "./About.css";
import aboutImage from "./about.png";

const About = () => {
  return (
    <section className="scene-about" id="about">
      <div className="about-grid">
        {/* Left side gives stage to the 3D DSLR Rear LCD Screen */}
        <div className="about-camera-stage" aria-hidden="true">
          <div className="about-lcd-caption">
            <span className="eyebrow-mono">REAR LCD LIVE VIEW</span>
            <p>Behind the lens — Pune, Maharashtra</p>
          </div>
          <div className="about-mobile-preview">
            <img src={aboutImage} alt="Behind the Scenes — MR. KEMREWALA" />
          </div>
        </div>

        <motion.div
          className="about-copy-panel glass-panel"
          initial={{ opacity: 0, x: 36 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="eyebrow-mono">02 // THE PHOTOGRAPHER</span>

          <h2 className="about-headline">
            Capturing{" "}
            <em className="editorial-serif">Moments</em>
            <br />
            That Last Forever.
          </h2>

          <p className="about-text">
            Every photograph is more than a picture—it&apos;s a memory preserved
            forever. What started as a simple passion has evolved into a journey
            of capturing authentic emotions, timeless celebrations, and stories
            that deserve to be remembered.
          </p>

          <p className="about-text">
            From intimate portraits to grand weddings, every frame is crafted
            with creativity, precision, and a love for storytelling.
          </p>

          <div className="about-stats-row">
            <div className="about-stat-box">
              <h3>100+</h3>
              <span>Projects</span>
            </div>
            <div className="about-stat-box">
              <h3>15+</h3>
              <span>Years</span>
            </div>
            <div className="about-stat-box">
              <h3>20+</h3>
              <span>Awards</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default About;
