const express = require("express");
const router = express.Router();

const Product = require("../models/Product");
const Roll = require("../models/Roll");
const StockTransaction = require("../models/StockTransaction");

router.get("/", async (req, res) => {
    try {
        // 1. Get all active products
        const products = await Product.find({
            isActive: true
        }).lean();

        // 2. Calculate stock using MongoDB aggregation
        const stockSummary = await Roll.aggregate([
            {
                $match: {
                    status: "available",
                    remainingLength: { $gt: 0 }
                }
            },
            {
                $group: {
                    _id: "$product",

                    availableMetres: {
                        $sum: "$remainingLength"
                    },

                    inventoryValue: {
                        $sum: {
                            $multiply: [
                                "$remainingLength",
                                "$purchasePricePerMetre"
                            ]
                        }
                    },

                    rollCount: {
                        $sum: 1
                    }
                }
            }
        ]);

        // 3. Create stock lookup map
        const stockMap = new Map();

        stockSummary.forEach(item => {
            stockMap.set(String(item._id), item);
        });

        // 4. Calculate dashboard totals
        let totalAvailableMetres = 0;
        let inventoryValue = 0;
        let availableRolls = 0;

        stockSummary.forEach(item => {
            totalAvailableMetres += item.availableMetres;
            inventoryValue += item.inventoryValue;
            availableRolls += item.rollCount;
        });

        // 5. Separate low-stock and out-of-stock products
        const lowStockProducts = [];
        const outOfStockProducts = [];

        for (const product of products) {
            const stock = stockMap.get(String(product._id));

            const availableMetres = stock
                ? stock.availableMetres
                : 0;

            const minimumStock = product.minimumStock || 0;

            const productDetails = {
                productId: product._id,
                productName: product.productName,
                sku: product.sku,
                availableMetres,
                minimumStock,
                shortage: Math.max(
                    minimumStock - availableMetres,
                    0
                )
            };

            if (availableMetres === 0) {
                outOfStockProducts.push(productDetails);
            } else if (availableMetres <= minimumStock) {
                lowStockProducts.push(productDetails);
            }
        }

        // 6. Get latest 10 stock movements
        const recentMovements = await StockTransaction.find()
            .populate("product", "productName sku")
            .populate("roll", "rollNumber")
            .populate("vendor", "vendorName")
            .sort({ createdAt: -1 })
            .limit(10)
            .lean();

        // 7. Send dashboard response
        res.status(200).json({
            success: true,

            dashboard: {
                totalProducts: products.length,

                availableRolls,

                totalAvailableMetres: Number(
                    totalAvailableMetres.toFixed(2)
                ),

                inventoryValue: Number(
                    inventoryValue.toFixed(2)
                ),

                lowStockCount: lowStockProducts.length,

                lowStockProducts,

                outOfStockCount: outOfStockProducts.length,

                outOfStockProducts,

                recentMovements
            }
        });

    } catch (error) {
        console.error("Dashboard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data",
            error: error.message
        });
    }
});

module.exports = router;