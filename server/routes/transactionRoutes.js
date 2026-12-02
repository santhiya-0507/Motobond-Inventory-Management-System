const express = require("express");
const router = express.Router();

const StockTransaction = require("../models/StockTransaction");

// 1. GET - View all stock transactions
router.get("/", async (req, res) => {
    try {
        const { type, productId, startDate, endDate } = req.query;

        const filter = {};

        if (type) {
            filter.transactionType = type;
        }

        if (productId) {
            filter.product = productId;
        }

        if (startDate || endDate) {
            filter.createdAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (isNaN(start.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date"
                    });
                }

                filter.createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (isNaN(end.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date"
                    });
                }

                end.setHours(23, 59, 59, 999);
                filter.createdAt.$lte = end;
            }
        }

        const transactions = await StockTransaction.find(filter)
            .populate("product", "productName sku")
            .populate("roll", "rollNumber")
            .populate("vendor", "vendorName")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch transactions",
            error: error.message
        });
    }
});


// 2. GET - View recent stock movements
// IMPORTANT: Keep this route above /:id
router.get("/history/recent", async (req, res) => {
    try {
        const limit = Math.min(
            Math.max(parseInt(req.query.limit) || 10, 1),
            100
        );

        const transactions = await StockTransaction.find()
            .populate("product", "productName sku")
            .populate("roll", "rollNumber")
            .populate("vendor", "vendorName")
            .sort({ createdAt: -1 })
            .limit(limit);

        res.status(200).json({
            success: true,
            count: transactions.length,
            transactions
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch recent movements",
            error: error.message
        });
    }
});


// 3. GET - View a single transaction by ID
router.get("/:id", async (req, res) => {
    try {
        const transaction = await StockTransaction.findById(req.params.id)
            .populate("product", "productName sku")
            .populate("roll", "rollNumber")
            .populate("vendor", "vendorName");

        if (!transaction) {
            return res.status(404).json({
                success: false,
                message: "Transaction not found"
            });
        }

        res.status(200).json({
            success: true,
            transaction
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to fetch transaction",
            error: error.message
        });
    }
});


module.exports = router;