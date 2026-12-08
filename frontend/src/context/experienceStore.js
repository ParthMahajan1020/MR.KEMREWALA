import { createContext, useContext } from "react";

export const ExperienceContext = createContext(null);

export const SECTIONS = [
  { id: "intro", num: "01", label: "Intro" },
  { id: "about", num: "02", label: "About" },
  { id: "portfolio", num: "03", label: "Portfolio" },
  { id: "services", num: "04", label: "Services" },
  { id: "testimonials", num: "05", label: "Reviews" },
  { id: "contact", num: "06", label: "Contact" },
  { id: "finale", num: "07", label: "Finale" },
];

export function useExperience() {
  const ctx = useContext(ExperienceContext);
  if (!ctx) {
    throw new Error("useExperience must be used within ExperienceProvider");
  }
  return ctx;
}
