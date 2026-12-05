import { useRef, useState, useCallback } from "react";
import { ExperienceContext } from "./experienceStore";

export function ExperienceProvider({ children }) {
  const [introFinished, setIntroFinished] = useState(false);
  const [introStage, setIntroStage] = useState("darkness");
  const [activeSection, setActiveSection] = useState("intro");
  const [lcdContent, setLcdContent] = useState({
    mode: "off",
    imageUrl: "",
    quote: "",
    author: "",
    rating: 5,
  });
  const [flashTrigger, setFlashTrigger] = useState(0);
  const [shutterTrigger, setShutterTrigger] = useState(0);
  const [autofocusActive, setAutofocusActive] = useState(false);

  const cameraRigRef = useRef({
    position: [0, 0, 0],
    rotation: [0.1, -0.4, 0],
    scale: 1,
    explode: 0,
    aperture: 0.75,
    zoom: 0,
    focusAngle: 0,
    flash: 0,
    shutter: 0,
    lcdGlow: 0,
    hoverTilt: 0,
    introOpacity: 1,
  });

  const pointerRef = useRef({ x: 0, y: 0 });

  const triggerFlash = useCallback(() => {
    cameraRigRef.current.flash = 1;
    setFlashTrigger((n) => n + 1);
  }, []);

  const triggerShutter = useCallback(() => {
    cameraRigRef.current.shutter = 1;
    setShutterTrigger((n) => n + 1);
  }, []);

  const value = {
    introFinished,
    setIntroFinished,
    introStage,
    setIntroStage,
    activeSection,
    setActiveSection,
    lcdContent,
    setLcdContent,
    flashTrigger,
    triggerFlash,
    shutterTrigger,
    triggerShutter,
    autofocusActive,
    setAutofocusActive,
    cameraRigRef,
    pointerRef,
  };

  return (
    <ExperienceContext.Provider value={value}>
      {children}
    </ExperienceContext.Provider>
  );
}
