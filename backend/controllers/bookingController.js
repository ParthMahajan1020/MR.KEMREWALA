const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");

const createBooking = async (req, res) => {
    try {
        const { preferredDate, eventType, location, details, phone, package: packageId, service: serviceId } = req.body;
        if (!preferredDate || !eventType || !location || !phone) return res.status(400).json({ success: false, message: "Date, event type, location and phone are required." });
        const booking = await Booking.create({ client: req.user.id, package: packageId || null, service: serviceId || null, preferredDate, eventType, location, details, phone });
        const admins = await require("../models/User").find({ role: "admin" }).select("_id");
        await Notification.insertMany(admins.map((admin) => ({ recipient: admin._id, type: "BOOKING_CREATED", message: `New booking request from ${req.user.name}.`, link: "/admin/bookings" })));
        res.status(201).json({ success: true, booking: await booking.populate(["package", "service"]) });
    } catch (error) { res.status(500).json({ success: false, message: "Could not submit booking." }); }
};

const createPublicBooking = async (req, res) => {
    try {
        const { name, email, preferredDate, eventType, location, details, phone, package: packageId, packageLabel, service: serviceId } = req.body || {};
        if (!name || !email || !preferredDate || !eventType || !location || !phone) {
            return res.status(400).json({ success: false, message: "Name, email, date, event type, location and phone are required." });
        }

        const validPackageId = packageId && mongoose.Types.ObjectId.isValid(packageId) ? packageId : null;
        const validServiceId = serviceId && mongoose.Types.ObjectId.isValid(serviceId) ? serviceId : null;

        const booking = await Booking.create({
            client: null,
            guestName: String(name).trim(),
            guestEmail: String(email).trim().toLowerCase(),
            package: validPackageId,
            service: validServiceId,
            packageLabel: String(packageLabel || "").trim(),
            preferredDate,
            eventType: String(eventType).trim(),
            location: String(location).trim(),
            details: String(details || "").trim(),
            phone: String(phone).trim(),
        });

        const admins = await require("../models/User").find({ role: "admin" }).select("_id");
        if (admins.length > 0) {
            await Notification.insertMany(
                admins.map((admin) => ({
                    recipient: admin._id,
                    type: "BOOKING_CREATED",
                    message: `New public booking request from ${String(name).trim()} (${String(eventType).trim()}).`,
                    link: "/admin/bookings",
                }))
            );
        }

        // Send notification email (non-blocking if Resend is not configured in dev)
        try {
            await sendEmail({
                replyTo: String(email).trim(),
                subject: `New Shoot Booking Request — ${String(eventType).trim()} (${String(name).trim()})`,
                html: `<div style="font-family:Arial,sans-serif;padding:24px;background:#111;color:#f4f0e8;">
                    <h2 style="color:#d4af37;margin-top:0;">New Shoot Booking Request</h2>
                    <p><strong>Client:</strong> ${String(name).trim()}</p>
                    <p><strong>Email:</strong> ${String(email).trim()}</p>
                    <p><strong>Phone:</strong> ${String(phone).trim()}</p>
                    <p><strong>Event / Service:</strong> ${String(eventType).trim()}</p>
                    <p><strong>Package:</strong> ${String(packageLabel || "Custom / Not specified")}</p>
                    <p><strong>Preferred Date:</strong> ${String(preferredDate)}</p>
                    <p><strong>Location:</strong> ${String(location).trim()}</p>
                    <p><strong>Details:</strong> ${String(details || "None")}</p>
                </div>`,
            });
        } catch (emailErr) {
            console.warn("Booking notification email skipped:", emailErr.message);
        }

        res.status(201).json({
            success: true,
            message: "Booking request received! We will confirm your date shortly.",
            booking: await booking.populate(["package", "service"]),
        });
    } catch (error) {
        console.error("Public booking error:", error);
        res.status(500).json({ success: false, message: "Could not submit booking." });
    }
};

const listBookings = async (req, res) => {
    const filter = req.user.role === "admin" ? {} : { client: req.user.id };
    if (req.query.status) filter.status = req.query.status;
    const bookings = await Booking.find(filter).populate("client", "name email").populate("package service").sort({ preferredDate: 1 });
    res.json({ success: true, bookings });
};

const updateBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: "Booking not found." });
    if (req.user.role !== "admin" && (!booking.client || booking.client.toString() !== req.user.id)) return res.status(403).json({ success: false, message: "You cannot modify this booking." });
    if (req.user.role !== "admin" && req.body.status && req.body.status !== "CANCELLED") return res.status(403).json({ success: false, message: "Clients may only cancel bookings." });
    Object.assign(booking, req.body);
    await booking.save();
    if (req.user.role === "admin" && booking.client) await Notification.create({ recipient: booking.client, type: "BOOKING_UPDATED", message: `Your booking status is now ${booking.status}.`, link: "/dashboard/bookings" });
    res.json({ success: true, booking: await booking.populate(["package", "service", "client"]) });
};

module.exports = { createBooking, createPublicBooking, listBookings, updateBooking };
