import { useCallback, useEffect, useState } from "react";
import { api, clearSession, getSavedUser, getToken, saveSession } from "../../api";
import { services as studioServices } from "../services/services";
import { useExperience } from "../../context/experienceStore";
import MagneticButton from "../ui/MagneticButton";
import "./BusinessPortal.css";

const emptyPublicBooking = {
  name: "",
  email: "",
  phone: "",
  eventType: "",
  package: "",
  packageLabel: "",
  preferredDate: "",
  location: "",
  details: "",
};

const BusinessPortal = ({ selectedService, selectedPackage }) => {
  const { triggerShutter } = useExperience();
  const [user, setUser] = useState(getSavedUser());
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });

  const [bookingForm, setBookingForm] = useState(emptyPublicBooking);
  const [bookingConfirmed, setBookingConfirmed] = useState(null);
  const [packages, setPackages] = useState([]);

  const [bookings, setBookings] = useState([]);
  const [galleries, setGalleries] = useState([]);
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
  });
  const [status, setStatus] = useState({ loading: false, message: "", type: "" });

  // Sync pre-selected service or package from Sections 04 & 05
  useEffect(() => {
    if (!selectedService) return;
    const timer = window.setTimeout(() => {
      setBookingForm((prev) => ({ ...prev, eventType: selectedService }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedService]);

  useEffect(() => {
    if (!selectedPackage) return;
    const timer = window.setTimeout(() => {
      setBookingForm((prev) => ({
        ...prev,
        package: selectedPackage._id || "",
        packageLabel: selectedPackage.name || "",
        eventType: prev.eventType || selectedPackage.name || "",
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, [selectedPackage]);

  useEffect(() => {
    api("/catalog/packages")
      .then((data) => setPackages(data.packages || []))
      .catch(() => {});
  }, []);

  const syncProfileForm = useCallback((currentUser) => {
    setProfileForm({
      name: currentUser?.name || "",
      email: currentUser?.email || "",
      phone: currentUser?.phone || "",
      bio: currentUser?.bio || "",
    });
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      syncProfileForm(user);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [syncProfileForm, user]);

  const loadWorkspace = useCallback(async () => {
    if (!user) return;
    setStatus({ loading: true, message: "", type: "" });

    try {
      const [bookingData, galleryData, messageData, notificationData] =
        await Promise.all([
          api("/bookings"),
          api("/galleries"),
          api("/communication/messages"),
          api("/communication/notifications"),
        ]);

      let nextBookings = bookingData.bookings || [];
      if (user.role === "admin") {
        const adminBookings = await api("/bookings/admin/all");
        nextBookings = adminBookings.bookings || [];
      }

      setBookings(nextBookings);
      setGalleries(galleryData.galleries || []);
      setMessages(messageData.messages || []);
      setNotifications(notificationData.notifications || []);
      setStatus({ loading: false, message: "", type: "" });
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(loadWorkspace, 0);
    return () => window.clearTimeout(timer);
  }, [user, loadWorkspace]);

  const handlePublicBookingSubmit = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: "", type: "" });

    try {
      const data = await api("/bookings/public", {
        method: "POST",
        body: JSON.stringify(bookingForm),
      });
      triggerShutter();
      setBookingConfirmed(data.booking || bookingForm);
      setBookingForm(emptyPublicBooking);
      setStatus({
        loading: false,
        message: data.message || "Booking request received.",
        type: "success",
      });
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: "", type: "" });

    try {
      const data = await api("/auth/admin/login", {
        method: "POST",
        body: JSON.stringify({
          email: adminForm.email,
          password: adminForm.password,
          role: "admin",
        }),
      });
      saveSession(data);
      setUser(data.user);
      setAdminForm({ email: "", password: "" });
      setShowAdminLogin(false);
      setStatus({ loading: false, message: "", type: "" });
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setStatus({ loading: true, message: "", type: "" });
    try {
      const data = await api("/auth/me", {
        method: "PATCH",
        body: JSON.stringify(profileForm),
      });
      setUser(data.user);
      saveSession({ user: data.user, token: data.token || getToken() || "" });
      setStatus({
        loading: false,
        message: "Profile updated successfully.",
        type: "success",
      });
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  };

  const updateBookingStatus = async (id, nextStatus) => {
    try {
      await api(`/bookings/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });
      loadWorkspace();
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    try {
      await api("/communication/messages", {
        method: "POST",
        body: JSON.stringify({ text: messageText }),
      });
      setMessageText("");
      loadWorkspace();
    } catch (error) {
      setStatus({ loading: false, message: error.message, type: "error" });
    }
  };

  const signOut = () => {
    clearSession();
    setUser(null);
    setBookings([]);
    setGalleries([]);
    setMessages([]);
    setNotifications([]);
    setStatus({ loading: false, message: "", type: "" });
  };

  return (
    <section id="booking" className="scene-booking">
      <div className="booking-shell">
        <div className="booking-top-row">
          <div>
            <span className="eyebrow-mono">07 // AUTOFOCUS LOCKED — BOOKING</span>
            <h2>
              Plan Your <em className="editorial-serif">Session</em>
            </h2>
            <p>
              Select your service, preferred date, and location. No account
              required—your inquiry goes straight to the studio.
            </p>
          </div>

          {!user && (
            <button
              type="button"
              className="admin-access-pill"
              onClick={() => {
                setShowAdminLogin((v) => !v);
                setStatus({ loading: false, message: "", type: "" });
              }}
            >
              {showAdminLogin ? "← Back to Booking" : "Studio Admin Login"}
            </button>
          )}
        </div>

        {/* Authenticated Admin / Studio Dashboard */}
        {user ? (
          <div className="portal-workspace glass-panel">
            <div className="portal-toolbar">
              <div>
                <span className="eyebrow-mono">STUDIO WORKSPACE // {user.role.toUpperCase()}</span>
                <h3>{user.name}</h3>
              </div>
              <button type="button" className="btn-ghost-ring" onClick={signOut}>
                Sign out
              </button>
            </div>

            <div className="portal-grid">
              <div className="portal-panel">
                <div className="panel-heading">
                  <span className="eyebrow-mono">OPERATIONS</span>
                  <h4>Booking Requests</h4>
                </div>
                <div className="portal-list">
                  {bookings.length === 0 ? (
                    <p className="portal-empty">No bookings yet.</p>
                  ) : (
                    bookings.map((item) => (
                      <article className="portal-list-item" key={item._id}>
                        <div>
                          <strong>{item.eventType}</strong>
                          <p>
                            {new Date(item.preferredDate).toLocaleDateString()} •{" "}
                            {item.location}
                          </p>
                          <small>
                            {item.client?.name || item.guestName || "Guest"} •{" "}
                            {item.client?.email || item.guestEmail || item.phone}
                          </small>
                        </div>
                        <div className="booking-status">
                          <span className={`status-${item.status.toLowerCase()}`}>
                            {item.status}
                          </span>
                          {user.role === "admin" && item.status === "PENDING" && (
                            <div className="status-actions">
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(item._id, "CONFIRMED")
                                }
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateBookingStatus(item._id, "REJECTED")
                                }
                              >
                                Reject
                              </button>
                            </div>
                          )}
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </div>

              <div className="portal-panel">
                <div className="panel-heading">
                  <span className="eyebrow-mono">DELIVERY</span>
                  <h4>Private Galleries</h4>
                </div>
                {galleries.length === 0 ? (
                  <p className="portal-empty">Published galleries appear here.</p>
                ) : (
                  galleries.map((gallery) => (
                    <div className="gallery-summary" key={gallery._id}>
                      <strong>{gallery.title}</strong>
                      <span>{gallery.photos?.length || 0} photographs</span>
                    </div>
                  ))
                )}
              </div>

              <div className="portal-panel">
                <div className="panel-heading">
                  <span className="eyebrow-mono">DIRECT LINE</span>
                  <h4>Messages</h4>
                </div>
                <div className="message-list">
                  {messages.length === 0 ? (
                    <p className="portal-empty">No studio messages yet.</p>
                  ) : (
                    messages.map((item) => (
                      <p
                        key={item._id}
                        className={item.sender?._id === user.id ? "message-own" : ""}
                      >
                        {item.text}
                      </p>
                    ))
                  )}
                </div>
                <form className="message-form" onSubmit={sendMessage}>
                  <input
                    placeholder="Write a message"
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                  />
                  <button type="submit">Send</button>
                </form>
              </div>

              <div className="portal-panel">
                <div className="panel-heading">
                  <span className="eyebrow-mono">PROFILE</span>
                  <h4>Studio Details</h4>
                </div>
                <form className="profile-form" onSubmit={handleProfileUpdate}>
                  <input
                    placeholder="Full name"
                    value={profileForm.name}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, name: e.target.value })
                    }
                  />
                  <input
                    type="email"
                    placeholder="Email address"
                    value={profileForm.email}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, email: e.target.value })
                    }
                  />
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                  />
                  <textarea
                    placeholder="Studio bio"
                    rows="3"
                    value={profileForm.bio}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, bio: e.target.value })
                    }
                  />
                  <button type="submit" className="btn-primary-gold">
                    Save Changes
                  </button>
                </form>
              </div>
            </div>

            {notifications.length > 0 && (
              <div className="portal-notifications">
                <span className="eyebrow-mono">NOTIFICATIONS</span>
                {notifications.slice(0, 4).map((item) => (
                  <p key={item._id}>{item.message}</p>
                ))}
              </div>
            )}
          </div>
        ) : showAdminLogin ? (
          /* Discreet Admin-Only Authentication (No Public Sign-Up) */
          <div className="admin-login-card glass-panel">
            <span className="eyebrow-mono">RESTRICTED // STUDIO ADMIN</span>
            <h3>Administrator Sign In</h3>
            <p>
              Studio-only access is guarded behind administrator credentials.
            </p>
            <form onSubmit={handleAdminLogin} className="booking-form-grid">
              <input
                type="email"
                placeholder="Admin Email"
                value={adminForm.email}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, email: e.target.value })
                }
                required
              />
              <input
                type="password"
                placeholder="Password"
                value={adminForm.password}
                onChange={(e) =>
                  setAdminForm({ ...adminForm, password: e.target.value })
                }
                required
              />
              <MagneticButton
                type="submit"
                className="btn-primary-gold"
                disabled={status.loading}
              >
                {status.loading ? "Signing in..." : "Admin Sign In →"}
              </MagneticButton>
              {status.message && (
                <p className={`form-feedback ${status.type}`}>{status.message}</p>
              )}
            </form>
          </div>
        ) : (
          /* Public Account-Free Booking Experience */
          <div className="booking-grid">
            <div className="booking-form-card glass-panel">
              {bookingConfirmed ? (
                <div className="booking-confirmation">
                  <span className="eyebrow-mono">SHUTTER LOCKED // CONFIRMED</span>
                  <h3>Thank you, {bookingConfirmed.guestName || "Friend"}.</h3>
                  <p>
                    Your booking request for{" "}
                    <strong>{bookingConfirmed.eventType}</strong> on{" "}
                    <strong>
                      {new Date(bookingConfirmed.preferredDate).toLocaleDateString()}
                    </strong>{" "}
                    at <strong>{bookingConfirmed.location}</strong> has been
                    received.
                  </p>
                  <MagneticButton
                    className="btn-primary-gold"
                    onClick={() => setBookingConfirmed(null)}
                  >
                    Book Another Session
                  </MagneticButton>
                </div>
              ) : (
                <form
                  onSubmit={handlePublicBookingSubmit}
                  className="booking-form-grid"
                >
                  <div className="form-row-2">
                    <input
                      type="text"
                      placeholder="Your Full Name"
                      value={bookingForm.name}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, name: e.target.value })
                      }
                      required
                    />
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={bookingForm.email}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="form-row-2">
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={bookingForm.phone}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, phone: e.target.value })
                      }
                      required
                    />
                    <input
                      type="date"
                      aria-label="Preferred Shoot Date"
                      value={bookingForm.preferredDate}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          preferredDate: e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                  <div className="form-row-2">
                    <select
                      aria-label="Select Service"
                      value={bookingForm.eventType}
                      onChange={(e) =>
                        setBookingForm({
                          ...bookingForm,
                          eventType: e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">Select Photography Service</option>
                      {studioServices.map((srv) => (
                        <option key={srv.title} value={srv.title}>
                          {srv.title}
                        </option>
                      ))}
                    </select>

                    <select
                      aria-label="Select Package"
                      value={bookingForm.package || bookingForm.packageLabel}
                      onChange={(e) => {
                        const val = e.target.value;
                        const found = packages.find((p) => p._id === val);
                        setBookingForm({
                          ...bookingForm,
                          package: found ? found._id : "",
                          packageLabel: found ? found.name : val,
                        });
                      }}
                    >
                      <option value="">Choose Package (Optional)</option>
                      {packages.map((pkg) => (
                        <option key={pkg._id} value={pkg._id}>
                          {pkg.name}
                          {pkg.price ? ` — ₹${pkg.price.toLocaleString("en-IN")}` : ""}
                        </option>
                      ))}
                      <option value="Signature Wedding">Signature Wedding</option>
                      <option value="Pre-Wedding Editorial">
                        Pre-Wedding Editorial
                      </option>
                      <option value="Portrait & Commercial">
                        Portrait &amp; Commercial
                      </option>
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="Shoot Location / City"
                    value={bookingForm.location}
                    onChange={(e) =>
                      setBookingForm({
                        ...bookingForm,
                        location: e.target.value,
                      })
                    }
                    required
                  />

                  <textarea
                    rows="4"
                    placeholder="Tell me about your vision, timeline, or special requests..."
                    value={bookingForm.details}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, details: e.target.value })
                    }
                  />

                  <MagneticButton
                    type="submit"
                    className="btn-primary-gold"
                    disabled={status.loading}
                  >
                    {status.loading ? "Locking Focus..." : "Confirm Booking Request →"}
                  </MagneticButton>

                  {status.message && (
                    <p className={`form-feedback ${status.type}`}>
                      {status.message}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Right column leaves stage for the 3D DSLR camera focusing */}
            <div className="booking-camera-space" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
};

export default BusinessPortal;
