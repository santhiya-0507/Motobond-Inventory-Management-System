const express = require("express");
const router = express.Router();

const Enquiry = require("../models/Enquiry");

// 1. GET - View all enquiries
router.get("/", async (req, res) => {
    try {
        const { status, search } = req.query;

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (search) {
            filter.$or = [
                { customerName: { $regex: search, $options: "i" } },
                { companyName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ];
        }

        const enquiries = await Enquiry.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: enquiries.length,
            enquiries
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch enquiries",
            error: error.message
        });
    }
});


// 2. GET - View one enquiry
router.get("/:id", async (req, res) => {
    try {
        const enquiry = await Enquiry.findById(req.params.id);

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        res.status(200).json({
            success: true,
            enquiry
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to fetch enquiry",
            error: error.message
        });
    }
});


// 3. POST - Submit a new enquiry
router.post("/", async (req, res) => {
    try {
        const {
            customerName,
            companyName,
            email,
            phone,
            productInterested,
            message
        } = req.body;

        // Required field validation
        if (
            !customerName?.trim() ||
            !companyName?.trim() ||
            !email?.trim() ||
            !phone?.trim() ||
            !message?.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Customer name, company name, email, phone number and message are required"
            });
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        // Phone number validation
        const phoneRegex = /^[0-9+\-\s()]{7,20}$/;

        if (!phoneRegex.test(phone.trim())) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number"
            });
        }

        const enquiry = await Enquiry.create({
            customerName: customerName.trim(),
            companyName: companyName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            productInterested: productInterested?.trim() || "",
            message: message.trim()
        });

        res.status(201).json({
            success: true,
            message: "Enquiry submitted successfully",
            enquiry
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to submit enquiry",
            error: error.message
        });
    }
});


// 4. PATCH - Update enquiry status
router.patch("/:id/status", async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = ["new", "contacted", "closed"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid enquiry status"
            });
        }

        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            { status },
            {
                new: true,
                runValidators: true
            }
        );

        if (!enquiry) {
            return res.status(404).json({
                success: false,
                message: "Enquiry not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Enquiry status updated successfully",
            enquiry
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update enquiry",
            error: error.message
        });
    }
});


module.exports = router;