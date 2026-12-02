const express = require("express");
const router = express.Router();

const Vendor = require("../models/Vendor");
const Roll = require("../models/Roll");

// 1. GET - View all active vendors
router.get("/", async (req, res) => {
    try {
        const { search } = req.query;

        let filter = { isActive: true };

        if (search) {
            filter.$or = [
                { vendorName: { $regex: search, $options: "i" } },
                { contactPerson: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } }
            ];
        }

        const vendors = await Vendor.find(filter).sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: vendors.length,
            vendors
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch vendors",
            error: error.message
        });
    }
});


// 2. GET - View a single vendor
router.get("/:id", async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found"
            });
        }

        res.status(200).json({
            success: true,
            vendor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to fetch vendor",
            error: error.message
        });
    }
});


// 3. POST - Add a new vendor
router.post("/", async (req, res) => {
    try {
        const vendor = await Vendor.create(req.body);

        res.status(201).json({
            success: true,
            message: "Vendor added successfully",
            vendor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to add vendor",
            error: error.message
        });
    }
});


// 4. PUT - Update vendor details
router.put("/:id", async (req, res) => {
    try {
        const vendor = await Vendor.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Vendor updated successfully",
            vendor
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update vendor",
            error: error.message
        });
    }
});


// 5. GET - View purchase history of a vendor
router.get("/:id/purchases", async (req, res) => {
    try {
        const vendor = await Vendor.findById(req.params.id);

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found"
            });
        }

        const purchases = await Roll.find({
            vendor: req.params.id
        })
        .populate("product", "productName sku category")
        .sort({ purchaseDate: -1 });

        res.status(200).json({
            success: true,
            vendor: vendor.vendorName,
            count: purchases.length,
            purchases
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch purchase history",
            error: error.message
        });
    }
});


// 6. PATCH - Deactivate vendor
router.patch("/:id/deactivate", async (req, res) => {
    try {
        const vendor = await Vendor.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: "Vendor not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Vendor deactivated successfully",
            vendor
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to deactivate vendor",
            error: error.message
        });
    }
});

module.exports = router;