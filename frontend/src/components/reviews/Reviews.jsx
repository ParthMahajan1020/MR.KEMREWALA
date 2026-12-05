import { useEffect, useState } from "react";
import { FaStar } from "react-icons/fa";
import { api } from "../../api";
import { useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import "./Reviews.css";

const Reviews = () => {
  const { activeSection, setLcdContent, triggerShutter } = useExperience();
  const [rating, setRating] = useState(0);
  const [formData, setFormData] = useState({ name: "", email: "", review: "" });
  const [reviews, setReviews] = useState([]);
  const [activeReviewIdx, setActiveReviewIdx] = useState(0);
  const [feedback, setFeedback] = useState({ type: "", text: "" });
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    try {
      const data = await api("/reviews");
      if (data.success && Array.isArray(data.reviews)) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error("Fetch Reviews Error:", error);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(fetchReviews, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Push active review onto the 3D DSLR Rear LCD when in Section 06
  useEffect(() => {
    if (activeSection !== "testimonials") return;
    const item = reviews[activeReviewIdx];
    if (item) {
      setLcdContent({
        mode: "testimonial",
        imageUrl: "",
        quote: item.review,
        author: item.name,
        rating: item.rating || 5,
      });
    } else {
      setLcdContent({
        mode: "testimonial",
        imageUrl: "",
        quote: "Every frame felt like a still from a timeless cinema reel.",
        author: "MR. KEMREWALA Client",
        rating: 5,
      });
    }
  }, [activeSection, activeReviewIdx, reviews, setLcdContent]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      setFeedback({ type: "error", text: "Please select a star rating." });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: "", text: "" });
    try {
      const data = await api("/reviews", {
        method: "POST",
        body: JSON.stringify({ ...formData, rating }),
      });
      triggerShutter();
      setFeedback({
        type: "success",
        text: data.message || "Review submitted! It will appear after approval.",
      });
      setFormData({ name: "", email: "", review: "" });
      setRating(0);
      fetchReviews();
    } catch (error) {
      setFeedback({ type: "error", text: error.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="testimonials" className="scene-reviews">
      <div className="reviews-layout">
        {/* Left column leaves room for the 3D DSLR Rear LCD screen */}
        <div className="reviews-lcd-stage">
          <div className="lcd-stage-note">
            <span className="eyebrow-mono">06 // REAR LCD TESTIMONIAL FEED</span>
            <h3>
              Real Stories. <em className="editorial-serif">Real Experiences.</em>
            </h3>
          </div>

          <div className="reviews-cards-stack">
            {reviews.length > 0 ? (
              reviews.map((item, idx) => (
                <button
                  key={item._id}
                  type="button"
                  className={`review-reel-card ${
                    idx === activeReviewIdx ? "is-active" : ""
                  }`}
                  onClick={() => {
                    triggerShutter();
                    setActiveReviewIdx(idx);
                  }}
                >
                  <div className="review-reel-top">
                    <strong>{item.name}</strong>
                    <span className="review-stars">
                      {"★".repeat(item.rating)}
                      {"☆".repeat(5 - item.rating)}
                    </span>
                  </div>
                  <p>&ldquo;{item.review}&rdquo;</p>
                </button>
              ))
            ) : (
              <div className="review-empty glass-panel">
                <p>
                  No reviews published yet. Be the first to share your
                  experience with MR. KEMREWALA.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right column: Share Your Experience Form */}
        <div className="review-form-panel glass-panel">
          <span className="eyebrow-mono">CLIENT FEEDBACK</span>
          <h2>Share Your Experience</h2>
          <p>Your feedback helps us create even better memories.</p>

          <form onSubmit={handleSubmit} className="review-form">
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              value={formData.name}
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

            <div className="review-star-picker" role="group" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= rating ? "is-lit" : ""}`}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                >
                  <FaStar />
                </button>
              ))}
            </div>

            <textarea
              name="review"
              rows="4"
              placeholder="Write your review..."
              value={formData.review}
              onChange={handleChange}
              required
            />

            <MagneticButton
              type="submit"
              className="btn-primary-gold"
              disabled={submitting}
            >
              {submitting ? "Submitting..." : "Submit Review →"}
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

export default Reviews;
