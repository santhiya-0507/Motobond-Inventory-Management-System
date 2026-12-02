const mongoose = require("mongoose");

const rollSchema = new mongoose.Schema(
    {
        rollNumber: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vendor"
        },

        initialLength: {
            type: Number,
            required: true,
            min: 0
        },

        remainingLength: {
            type: Number,
            required: true,
            min: 0
        },

        purchasePricePerMetre: {
            type: Number,
            required: true,
            min: 0
        },

        purchaseDate: {
            type: Date,
            default: Date.now
        },

        invoiceNumber: {
            type: String,
            trim: true
        },

        status: {
            type: String,
            enum: ["available", "exhausted", "damaged"],
            default: "available"
        }
    },
    {
        timestamps: true
    }
);

const Roll = mongoose.model("Roll", rollSchema);

module.exports = Roll;