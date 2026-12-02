const mongoose = require("mongoose");

const stockTransactionSchema = new mongoose.Schema(
    {
        transactionType: {
            type: String,
            enum: ["received", "consumed", "damaged", "adjusted"],
            required: true
        },

        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Product",
            required: true
        },

        roll: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Roll",
            required: true
        },

        vendor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Vendor"
        },

        length: {
            type: Number,
            required: true,
            min: 0
        },

        notes: {
            type: String,
            trim: true
        },

        performedBy: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const StockTransaction = mongoose.model(
    "StockTransaction",
    stockTransactionSchema
);

module.exports = StockTransaction;