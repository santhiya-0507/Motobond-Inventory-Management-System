const express = require("express");
const router = express.Router();

const Roll = require("../models/Roll");
const Product = require("../models/Product");
const Vendor = require("../models/Vendor");
const StockTransaction = require("../models/StockTransaction");


// 1. GET - View all rolls
router.get("/", async (req, res) => {
    try {
        const { productId, status } = req.query;

        const filter = {};

        if (productId) {
            filter.product = productId;
        }

        if (status) {
            filter.status = status;
        }

        const rolls = await Roll.find(filter)
            .populate("product", "productName sku category")
            .populate("vendor", "vendorName")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: rolls.length,
            rolls
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch rolls",
            error: error.message
        });
    }
});


// 2. GET - View one roll by ID
router.get("/:id", async (req, res) => {
    try {
        const roll = await Roll.findById(req.params.id)
            .populate("product")
            .populate("vendor");

        if (!roll) {
            return res.status(404).json({
                success: false,
                message: "Roll not found"
            });
        }

        res.status(200).json({
            success: true,
            roll
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to fetch roll",
            error: error.message
        });
    }
});


// 3. POST - Receive new stock
router.post("/receive", async (req, res) => {
    try {
        const {
            product,
            numberOfRolls,
            lengthPerRoll,
            vendor,
            purchasePricePerMetre,
            invoiceNumber,
            performedBy
        } = req.body;

        // Validate input fields
        if (
            !product ||
            !Number.isInteger(Number(numberOfRolls)) ||
            Number(numberOfRolls) <= 0 ||
            !Number.isFinite(Number(lengthPerRoll)) ||
            Number(lengthPerRoll) <= 0 ||
            !Number.isFinite(Number(purchasePricePerMetre)) ||
            Number(purchasePricePerMetre) < 0 ||
            !performedBy ||
            typeof performedBy !== "string" ||
            !performedBy.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product, roll count, roll length, purchase price and employee name."
            });
        }

        // Check active product
        const selectedProduct = await Product.findOne({
            _id: product,
            isActive: true
        });

        if (!selectedProduct) {
            return res.status(404).json({
                success: false,
                message: "Active product not found"
            });
        }

        // Check active vendor
        if (vendor) {
            const selectedVendor = await Vendor.findOne({
                _id: vendor,
                isActive: true
            });

            if (!selectedVendor) {
                return res.status(404).json({
                    success: false,
                    message: "Active vendor not found"
                });
            }
        }

        const createdRolls = [];

        // Create rolls and stock transactions
        for (let i = 0; i < Number(numberOfRolls); i++) {

            const rollNumber = `ROLL-${Date.now()}-${i + 1}`;

            const roll = await Roll.create({
                rollNumber,
                product,
                vendor: vendor || undefined,
                initialLength: Number(lengthPerRoll),
                remainingLength: Number(lengthPerRoll),
                purchasePricePerMetre: Number(purchasePricePerMetre),
                invoiceNumber,
                status: "available"
            });

            createdRolls.push(roll);

            // Save receiving transaction with employee name
            await StockTransaction.create({
                transactionType: "received",
                product,
                roll: roll._id,
                vendor: vendor || undefined,
                length: Number(lengthPerRoll),
                performedBy: performedBy.trim(),
                notes: "New stock received"
            });
        }

        res.status(201).json({
            success: true,
            message: "Stock received successfully",
            count: createdRolls.length,
            rolls: createdRolls
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to receive stock",
            error: error.message
        });
    }
});


// 4. POST - Cut tape from a roll
router.post("/:id/cut", async (req, res) => {
    try {
        const { cuttingLength, performedBy } = req.body;

        const length = Number(cuttingLength);

        if (!Number.isFinite(length) || length <= 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid cutting length"
            });
        }

        // Atomically reduce remaining length
        const roll = await Roll.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "available",
                remainingLength: { $gte: length }
            },
            {
                $inc: {
                    remainingLength: -length
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!roll) {
            return res.status(400).json({
                success: false,
                message: "Roll not found, unavailable, or insufficient remaining length"
            });
        }

        // Mark roll exhausted when remaining length reaches zero
        if (roll.remainingLength === 0) {
            roll.status = "exhausted";
            await roll.save();
        }

        // Record stock consumption
        await StockTransaction.create({
            transactionType: "consumed",
            product: roll.product,
            roll: roll._id,
            length,
            performedBy,
            notes: "Tape cutting completed"
        });

        res.status(200).json({
            success: true,
            message: "Tape cutting completed successfully",
            roll
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to cut tape",
            error: error.message
        });
    }
});


// 5. PATCH - Mark a roll as damaged
router.patch("/:id/damage", async (req, res) => {
    try {
        const roll = await Roll.findOneAndUpdate(
            {
                _id: req.params.id,
                status: "available"
            },
            {
                $set: {
                    status: "damaged"
                }
            },
            {
                new: true
            }
        );

        if (!roll) {
            return res.status(404).json({
                success: false,
                message: "Available roll not found"
            });
        }

        if (roll.remainingLength > 0) {
            await StockTransaction.create({
                transactionType: "damaged",
                product: roll.product,
                roll: roll._id,
                length: roll.remainingLength,
                notes: "Roll marked as damaged"
            });
        }

        res.status(200).json({
            success: true,
            message: "Roll marked as damaged",
            roll
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update roll status",
            error: error.message
        });
    }
});


module.exports = router;