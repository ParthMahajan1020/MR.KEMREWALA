import { useRef } from "react";
import { useExperience } from "../../context/experienceStore";

export default function MagneticButton({
  children,
  className = "",
  onClick,
  type = "button",
  triggerCameraShutter = false,
  ...props
}) {
  const btnRef = useRef(null);
  const { triggerShutter } = useExperience();

  const handleMouseMove = (e) => {
    const el = btnRef.current;
    if (!el || window.innerWidth < 768) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) * 0.24;
    const y = (e.clientY - rect.top - rect.height / 2) * 0.24;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleMouseLeave = () => {
    if (btnRef.current) {
      btnRef.current.style.transform = "translate3d(0, 0, 0)";
    }
  };

  const handleClick = (e) => {
    if (triggerCameraShutter) triggerShutter();
    onClick?.(e);
  };

  return (
    <button
      ref={btnRef}
      type={type}
      className={className}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{ transition: "transform 0.25s cubic-bezier(0.22, 1, 0.36, 1)" }}
      {...props}
    >
      {children}
    </button>
  );
}
