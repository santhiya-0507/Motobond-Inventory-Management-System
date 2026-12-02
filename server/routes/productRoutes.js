const express = require("express");
const router = express.Router();

const Product = require("../models/Product");

// 1. GET - View all active products
router.get("/", async (req, res) => {
    try {
        const { search, category } = req.query;

        let filter = { isActive: true };

        // Search by product name or SKU
        if (search) {
            filter.$or = [
                { productName: { $regex: search, $options: "i" } },
                { sku: { $regex: search, $options: "i" } }
            ];
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        const products = await Product.find(filter)
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: products.length,
            products
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch products",
            error: error.message
        });
    }
});


// 2. GET - View a single product by ID
router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch product",
            error: error.message
        });
    }
});


// 3. POST - Add a new product
router.post("/", async (req, res) => {
    try {
        const product = await Product.create(req.body);

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to add product",
            error: error.message
        });
    }
});


// 4. PUT - Update an existing product
router.put("/:id", async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Failed to update product",
            error: error.message
        });
    }
});


// 5. PATCH - Deactivate a product
router.patch("/:id/deactivate", async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product deactivated successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to deactivate product",
            error: error.message
        });
    }
});


// 6. PATCH - Reactivate a product
router.patch("/:id/activate", async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: true },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Product activated successfully",
            product
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to activate product",
            error: error.message
        });
    }
});


module.exports = router;