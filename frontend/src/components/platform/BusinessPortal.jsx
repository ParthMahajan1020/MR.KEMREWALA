import { useCallback, useEffect, useState } from "react";
import { api, clearSession, getSavedUser, getToken, saveSession } from "../../api";
import MagneticButton from "../ui/MagneticButton";
import "./BusinessPortal.css";

const BusinessPortal = ({ open, onClose }) => {
  const [user, setUser] = useState(getSavedUser());
  const [adminForm, setAdminForm] = useState({ email: "", password: "" });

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
    if (!open || !user) return;
    const timer = window.setTimeout(loadWorkspace, 0);
    return () => window.clearTimeout(timer);
  }, [open, user, loadWorkspace]);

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

  if (!open) return null;

  return (
    <div
      className="admin-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Admin Portal"
    >
      <div className="admin-modal-shell glass-panel">
        <div className="admin-modal-header">
          <div>
            <span className="eyebrow-mono">MR. KEMREWALA // STUDIO ADMIN</span>
            <h2>{user ? user.name : "Administrator Sign In"}</h2>
          </div>
          <div className="admin-modal-actions">
            {user && (
              <button type="button" className="btn-ghost-ring" onClick={signOut}>
                Sign Out
              </button>
            )}
            <button
              type="button"
              className="admin-close-btn"
              onClick={onClose}
              aria-label="Close Studio Admin"
            >
              ✕
            </button>
          </div>
        </div>

        {!user ? (
          <form onSubmit={handleAdminLogin} className="admin-login-form">
            <p className="admin-login-note">
              Studio-only access is guarded behind administrator credentials.
            </p>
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
        ) : (
          <div className="portal-workspace">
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

            {status.message && (
              <p className={`form-feedback ${status.type}`}>{status.message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default BusinessPortal;
