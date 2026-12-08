import { useEffect, useState } from "react";
import {
  FaInstagram,
  FaFacebookF,
  FaLinkedinIn,
  FaXTwitter,
} from "react-icons/fa6";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { api } from "../../api";
import { useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import "./Contact.css";

const Contact = ({ selectedService }) => {
  const { triggerFlash } = useExperience();
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!selectedService) return;
    const timer = window.setTimeout(() => {
      setFormData((prev) => ({
        ...prev,
        message: prev.message
          ? prev.message
          : `Hi MR. KEMREWALA, I'm interested in ${selectedService}.`,
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedService]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", text: "" });

    try {
      const data = await api("/contact", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      triggerFlash();
      setFeedback({
        type: "success",
        text: data.message || "Message sent successfully.",
      });
      setFormData({ name: "", phone: "", email: "", message: "" });
    } catch (error) {
      setFeedback({ type: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scene-contact">
      <div className="contact-layout">
        <div className="contact-info-col">
          <span className="eyebrow-mono">06 // FLASH TRANSITION — CONTACT</span>
          <h2>
            Let&apos;s Create Something{" "}
            <em className="editorial-serif">Unforgettable.</em>
          </h2>
          <p className="contact-lead">
            Every great photograph starts with a simple conversation. Tell me
            your vision, and together we&apos;ll turn it into timeless memories.
          </p>

          <div className="contact-direct-list">
            <a href="mailto:himrkemrewala@gmail.com" className="contact-direct-item">
              <MdEmail />
              <span>himrkemrewala@gmail.com</span>
            </a>
            <a href="tel:+918888908686" className="contact-direct-item">
              <MdPhone />
              <span>+91 8888908686</span>
            </a>
            <div className="contact-direct-item">
              <MdLocationOn />
              <span>Pune, Maharashtra</span>
            </div>
          </div>

          <div className="contact-socials-row">
            <a
              href="https://instagram.com/mr.kemrewala"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram />
            </a>
            <a
              href="https://facebook.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              href="https://x.com/@Parth_Maha1020"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X"
            >
              <FaXTwitter />
            </a>
            <a
              href="https://www.linkedin.com/in/parth-mahajan1020/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <FaLinkedinIn />
            </a>
          </div>
        </div>

        <div className="contact-form-panel glass-panel">
          <span className="eyebrow-mono">DIRECT INQUIRY</span>
          <h3>Send a Message</h3>
          <form onSubmit={handleSubmit} className="contact-form">
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder="10-Digit Phone Number"
              value={formData.phone}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
            <textarea
              rows="4"
              name="message"
              placeholder="Tell me about your shoot..."
              value={formData.message}
              onChange={handleChange}
              required
            />

            <MagneticButton
              type="submit"
              className="btn-primary-gold"
              disabled={submitting}
            >
              {submitting ? "Sending..." : "Send Message →"}
            </MagneticButton>

            {feedback.text && (
              <p className={`form-feedback ${feedback.type}`}>{feedback.text}</p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
