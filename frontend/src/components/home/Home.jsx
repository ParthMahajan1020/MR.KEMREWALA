import { motion } from "framer-motion";
import MagneticButton from "../ui/MagneticButton";
import "./Home.css";

const Home = () => {
  const scrollToPortfolio = () => {
    document.getElementById("portfolio")?.scrollIntoView({ behavior: "smooth" });
  };

  const scrollToBooking = () => {
    document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section id="intro" className="scene-intro">
      <div className="intro-layout">
        <motion.div
          className="intro-copy-col"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="eyebrow-mono intro-kicker">
            01 // INDIA <span>—</span> VISUAL STORYTELLER
          </p>

          <h1 className="intro-headline">
            MR.<span>KEMREWALA</span>
          </h1>

          <p className="intro-lead">
            Photographs for the <em className="editorial-serif">wildly in love</em>,
            the deeply human, and the beautifully undone.
          </p>

          <p className="intro-subcopy">
            Capturing timeless moments with creativity, emotion, and a modern
            visual style. Every frame tells a unique story.
          </p>

          <div className="intro-cta-row">
            <MagneticButton
              className="btn-primary-gold"
              onClick={scrollToPortfolio}
              triggerCameraShutter
              data-cursor="view"
            >
              Explore Portfolio <span>↘</span>
            </MagneticButton>

            <MagneticButton
              className="btn-ghost-ring"
              onClick={scrollToBooking}
              triggerCameraShutter
            >
              Book a Shoot
            </MagneticButton>
          </div>

          <div className="intro-exif-bar">
            <span>FULL-FRAME 35MM</span>
            <span>24-70MM F/2.8</span>
            <span>PUNE, INDIA</span>
          </div>
        </motion.div>

        {/* Right column intentionally leaves breathing room for the 3D DSLR Camera */}
        <div className="intro-camera-space" aria-hidden="true" />
      </div>

      <div className="scroll-cue">
        <span className="eyebrow-mono">SCROLL TO DIRECT THE CAMERA</span>
        <i className="scroll-line" />
      </div>
    </section>
  );
};

export default Home;
