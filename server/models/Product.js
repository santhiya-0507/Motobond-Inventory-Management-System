const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        productName: {
            type: String,
            required: true,
            trim: true
        },

        sku: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            trim: true
        },

        tapeType: {
            type: String,
            required: true,
            trim: true
        },

        width: {
            type: Number,
            required: true,
            min: 0
        },

        thickness: {
            type: Number,
            required: true,
            min: 0
        },

        brand: {
            type: String,
            trim: true
        },

        manufacturer: {
            type: String,
            trim: true
        },

        standardRollLength: {
            type: Number,
            required: true,
            min: 0
        },

        purchasePrice: {
            type: Number,
            required: true,
            min: 0
        },

        sellingPrice: {
            type: Number,
            required: true,
            min: 0
        },

        minimumStock: {
            type: Number,
            required: true,
            min: 0
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

const Product = mongoose.model("Product", productSchema);

module.exports = Product;