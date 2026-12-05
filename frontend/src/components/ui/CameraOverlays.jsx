import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { useExperience } from "../../context/experienceStore";
import "./CameraOverlays.css";

export default function CameraOverlays() {
  const {
    introStage,
    introFinished,
    setIntroStage,
    setIntroFinished,
    flashTrigger,
    shutterTrigger,
    autofocusActive,
    cameraRigRef,
  } = useExperience();

  const [flashActive, setFlashActive] = useState(false);
  const [shutterActive, setShutterActive] = useState(false);

  useEffect(() => {
    if (flashTrigger === 0) return;
    const startTimer = window.setTimeout(() => setFlashActive(true), 0);
    const endTimer = window.setTimeout(() => setFlashActive(false), 380);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [flashTrigger]);

  useEffect(() => {
    if (shutterTrigger === 0) return;
    const startTimer = window.setTimeout(() => setShutterActive(true), 0);
    const endTimer = window.setTimeout(() => setShutterActive(false), 220);
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [shutterTrigger]);

  const skipIntro = () => {
    const rig = cameraRigRef.current;
    gsap.killTweensOf(rig);
    gsap.killTweensOf(rig.position);
    gsap.killTweensOf(rig.rotation);
    rig.explode = 0;
    rig.scale = window.innerWidth < 768 ? 0.72 : 1;
    rig.position = window.innerWidth < 768 ? [0, 0.55, -0.6] : [1.55, 0.05, 0.25];
    rig.rotation = [0.08, -0.45, 0];
    rig.aperture = 0.85;
    setIntroStage("complete");
    setIntroFinished(true);
  };

  return (
    <>
      {/* Camera Flash Burst Overlay */}
      <div
        className={`camera-flash-overlay ${flashActive ? "is-flashing" : ""}`}
        aria-hidden="true"
      />

      {/* Mechanical Shutter Blink */}
      <div
        className={`camera-shutter-overlay ${shutterActive ? "is-snapping" : ""}`}
        aria-hidden="true"
      />

      {/* Autofocus Reticle HUD (Section 07 Booking) */}
      <AnimatePresence>
        {autofocusActive && introFinished && (
          <motion.div
            className="autofocus-hud"
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45 }}
            aria-hidden="true"
          >
            <div className="af-corner tl" />
            <div className="af-corner tr" />
            <div className="af-corner bl" />
            <div className="af-corner br" />
            <span className="af-tag">AF-C // LOCKED ON SUBJECT</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Opening Cinematic & Exploded Brand Reveal Overlay */}
      <AnimatePresence>
        {!introFinished && (
          <motion.div
            className="opening-hud"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="opening-top">
              <span className="eyebrow-mono">INDIA — VISUAL STORYTELLER</span>
              <button type="button" className="skip-intro-btn" onClick={skipIntro}>
                SKIP INTRO →
              </button>
            </div>

            <div className="opening-center">
              {introStage === "arriving" && (
                <motion.p
                  className="opening-kicker"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  OPTICS INITIALIZING // FULL-FRAME CINEMA
                </motion.p>
              )}

              {(introStage === "exploded" || introStage === "reassembling") && (
                <motion.div
                  className="exploded-reveal-copy"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                >
                  <span className="eyebrow-mono">MECHANICAL ANATOMY // 24-70MM F/2.8</span>
                  <h1 className="exploded-brand-title">
                    MR.<span>KEMREWALA</span>
                  </h1>
                  <p className="exploded-subtitle">
                    Photographs for the wildly in love, the deeply human, and the beautifully undone.
                  </p>
                  <div className="exploded-parts-legend">
                    <span>01. MAGNESIUM BODY</span>
                    <span>02. 9-BLADE IRIS</span>
                    <span>03. ASPHERICAL GLASS</span>
                    <span>04. PENTAPRISM</span>
                  </div>
                </motion.div>
              )}
            </div>

            <div className="opening-bottom">
              <span className="eyebrow-mono">
                {introStage === "darkness" && "00 // STUDIO DARKROOM"}
                {introStage === "arriving" && "01 // CAMERA APPROACHING"}
                {introStage === "exploded" && "02 // EXPLODED MECHANICAL REVEAL"}
                {introStage === "reassembling" && "03 // REASSEMBLING OPTICS"}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
