import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useExperience } from "../context/experienceStore";
import aboutImg from "../components/about/about.png";

gsap.registerPlugin(ScrollTrigger);

export default function ScrollChoreography() {
  const {
    introFinished,
    setIntroFinished,
    setIntroStage,
    setActiveSection,
    setLcdContent,
    setAutofocusActive,
    triggerFlash,
    cameraRigRef,
  } = useExperience();

  // Opening Cinematic Sequence + Exploded Brand Reveal
  useEffect(() => {
    const rig = cameraRigRef.current;
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      rig.position = [1.5, 0, 0.2];
      rig.rotation = [0.08, -0.42, 0];
      rig.scale = 1;
      rig.explode = 0;
      setIntroStage("complete");
      setIntroFinished(true);
      return;
    }

    // Start in darkness
    rig.position = [0, -0.25, -5.5];
    rig.rotation = [0.25, -1.6, 0.08];
    rig.scale = 0.45;
    rig.explode = 0;
    rig.aperture = 0.2;
    rig.zoom = 0;

    const tl = gsap.timeline();

    // 1. Camera emerges from darkness & approaches viewer
    tl.call(() => setIntroStage("arriving"))
      .to(rig.position, {
        0: 0,
        1: 0,
        2: 0.5,
        duration: 1.7,
        ease: "power3.out",
      })
      .to(
        rig.rotation,
        {
          0: 0.04,
          1: 0,
          2: 0,
          duration: 1.7,
          ease: "power3.out",
        },
        "<"
      )
      .to(
        rig,
        {
          scale: 1.08,
          aperture: 0.85,
          duration: 1.7,
          ease: "power2.out",
        },
        "<"
      )
      // 2. Signature Exploded View — Mechanical Brand Reveal
      .call(() => setIntroStage("exploded"))
      .to(rig, {
        explode: 1,
        scale: 0.88,
        duration: 1.35,
        ease: "power3.inOut",
      })
      .to(
        rig.rotation,
        {
          0: 0.14,
          1: -0.52,
          2: 0.04,
          duration: 1.35,
          ease: "power2.inOut",
        },
        "<"
      )
      // Hold exploded view so visitor admires the engineering & MR. KEMREWALA reveal
      .to({}, { duration: 1.25 })
      // 3. Smooth Reassembly into Section 01
      .call(() => setIntroStage("reassembling"))
      .to(rig, {
        explode: 0,
        scale: 1,
        duration: 1.15,
        ease: "power3.inOut",
      })
      .to(
        rig.position,
        {
          0: window.innerWidth < 768 ? 0 : 1.55,
          1: window.innerWidth < 768 ? 0.55 : 0.05,
          2: window.innerWidth < 768 ? -0.6 : 0.25,
          duration: 1.15,
          ease: "power3.inOut",
        },
        "<"
      )
      .to(
        rig.rotation,
        {
          0: 0.08,
          1: -0.45,
          2: 0,
          duration: 1.15,
          ease: "power3.inOut",
        },
        "<"
      )
      .call(() => {
        setIntroStage("complete");
        setIntroFinished(true);
      });

    return () => {
      tl.kill();
    };
  }, [cameraRigRef, setIntroFinished, setIntroStage]);

  // Lenis Smooth Scroll + GSAP ScrollTrigger 9-Section Camera Choreography
  useEffect(() => {
    if (!introFinished) return;

    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const rig = cameraRigRef.current;
    const isMobile = window.innerWidth < 768;

    const sectionStates = [
      {
        id: "intro",
        pos: isMobile ? [0, 0.55, -0.6] : [1.55, 0.05, 0.25],
        rot: [0.08, -0.45, 0],
        scale: isMobile ? 0.72 : 1,
        zoom: 0,
        aperture: 0.85,
        focus: 0,
        onEnter: () => {
          setActiveSection("intro");
          setAutofocusActive(false);
          setLcdContent((p) => ({ ...p, mode: "off" }));
        },
      },
      {
        id: "about",
        pos: isMobile ? [0, 0.65, -0.5] : [-1.55, 0, 0.4],
        rot: [0.06, 3.04, 0],
        scale: isMobile ? 0.75 : 1.05,
        zoom: 0.1,
        aperture: 0.8,
        focus: 0.6,
        onEnter: () => {
          setActiveSection("about");
          setAutofocusActive(false);
          setLcdContent({
            mode: "about",
            imageUrl: aboutImg,
            quote: "",
            author: "",
            rating: 5,
          });
        },
      },
      {
        id: "portfolio",
        pos: [0, 0.08, isMobile ? 0.8 : 1.75],
        rot: [0.02, 0, 0],
        scale: isMobile ? 0.82 : 1.18,
        zoom: 1,
        aperture: 0.95,
        focus: 1.8,
        onEnter: () => {
          setActiveSection("portfolio");
          setAutofocusActive(false);
          setLcdContent((p) => ({ ...p, mode: "off" }));
        },
      },
      {
        id: "services",
        pos: isMobile ? [0, 0.6, -0.6] : [1.6, 0.06, 0.15],
        rot: [0.16, -1.15, 0.04],
        scale: isMobile ? 0.74 : 0.98,
        zoom: 0.35,
        aperture: 0.75,
        focus: 2.5,
        onEnter: () => {
          setActiveSection("services");
          setAutofocusActive(false);
          setLcdContent((p) => ({ ...p, mode: "off" }));
        },
      },
      {
        id: "packages",
        pos: [0, 0.05, isMobile ? 1.0 : 2.1],
        rot: [0, 0.12, 0],
        scale: isMobile ? 0.8 : 1.15,
        zoom: 0.65,
        aperture: 1,
        focus: 3.1,
        onEnter: () => {
          setActiveSection("packages");
          setAutofocusActive(false);
          setLcdContent((p) => ({ ...p, mode: "off" }));
        },
      },
      {
        id: "testimonials",
        pos: isMobile ? [0, 0.6, -0.4] : [-1.45, 0.02, 0.65],
        rot: [0.04, 3.08, 0],
        scale: isMobile ? 0.78 : 1.08,
        zoom: 0.15,
        aperture: 0.7,
        focus: 3.6,
        onEnter: () => {
          setActiveSection("testimonials");
          setAutofocusActive(false);
          setLcdContent((p) => ({
            ...p,
            mode: "testimonial",
            quote:
              p.quote ||
              "Every frame felt like a still from a timeless cinema reel.",
            author: p.author || "Aarav & Meera",
            rating: p.rating || 5,
          }));
        },
      },
      {
        id: "booking",
        pos: isMobile ? [0, 0.58, -0.5] : [1.45, 0.04, 0.75],
        rot: [0.05, -0.35, 0],
        scale: isMobile ? 0.76 : 1.02,
        zoom: 0.45,
        aperture: 0.85,
        focus: 4.5,
        onEnter: () => {
          setActiveSection("booking");
          setAutofocusActive(true);
          setLcdContent((p) => ({ ...p, mode: "off" }));
        },
      },
      {
        id: "contact",
        pos: isMobile ? [0, 0.5, -1.2] : [-1.2, 0.15, -1.1],
        rot: [0.1, 0.72, 0],
        scale: isMobile ? 0.68 : 0.88,
        zoom: 0.1,
        aperture: 0.55,
        focus: 5.0,
        onEnter: () => {
          setActiveSection("contact");
          setAutofocusActive(false);
          triggerFlash();
        },
      },
      {
        id: "finale",
        pos: [0, 0.06, isMobile ? 0.1 : 0.7],
        rot: [0.06, 0, 0],
        scale: isMobile ? 0.8 : 1.08,
        zoom: 0,
        aperture: 0.05,
        focus: 5.5,
        onEnter: () => {
          setActiveSection("finale");
          setAutofocusActive(false);
        },
      },
    ];

    const triggers = [];

    sectionStates.forEach((cfg) => {
      const el = document.getElementById(cfg.id);
      if (!el) return;

      const tweenToSection = () => {
        cfg.onEnter();
        gsap.to(rig.position, {
          0: cfg.pos[0],
          1: cfg.pos[1],
          2: cfg.pos[2],
          duration: 1.1,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(rig.rotation, {
          0: cfg.rot[0],
          1: cfg.rot[1],
          2: cfg.rot[2],
          duration: 1.1,
          ease: "power3.out",
          overwrite: "auto",
        });
        gsap.to(rig, {
          scale: cfg.scale,
          zoom: cfg.zoom,
          aperture: cfg.aperture,
          focusAngle: cfg.focus,
          duration: 1.1,
          ease: "power3.out",
          overwrite: "auto",
        });
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 58%",
        end: "bottom 42%",
        onEnter: tweenToSection,
        onEnterBack: tweenToSection,
      });

      triggers.push(st);
    });

    return () => {
      triggers.forEach((t) => t.kill());
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [
    introFinished,
    cameraRigRef,
    setActiveSection,
    setAutofocusActive,
    setLcdContent,
    triggerFlash,
  ]);

  return null;
}
