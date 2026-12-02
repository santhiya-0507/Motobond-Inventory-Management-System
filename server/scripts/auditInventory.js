/**
 * MOTOBOND INDUSTRIES
 * COMPLETE INVENTORY DATABASE AUDIT
 *
 * Read-only verification.
 * No database records will be modified.
 *
 * Run:
 * node scripts/auditInventory.js
 */

const path = require("path");
const mongoose = require("mongoose");

require("dotenv").config({
    path: path.resolve(__dirname, "../.env")
});

const Product = require("../models/Product");
const Roll = require("../models/Roll");
const StockTransaction = require("../models/StockTransaction");
const Vendor = require("../models/Vendor");

const EXPECTED = {
    products: 230,
    vendors: 50,
    healthy: 150,
    low: 75,
    out: 5,
    minimumStock: 75
};

const issues = [];

function check(condition, message) {
    if (!condition) {
        issues.push(message);
    }
}

function money(value) {
    return Number(value.toFixed(2));
}

async function auditInventory() {
    const mongoUri =
        process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error("MongoDB URI not found in .env");
    }

    await mongoose.connect(mongoUri);

    console.log("\nMongoDB connected.");
    console.log("Starting read-only inventory audit...\n");

    // ==========================================
    // 1. FETCH DATABASE RECORDS
    // ==========================================

    const products = await Product.find({}).lean();
    const rolls = await Roll.find({}).lean();
    const transactions = await StockTransaction.find({}).lean();
    const vendors = await Vendor.find({}).lean();

    console.log("========== DATABASE COUNTS ==========");

    console.log("Products:", products.length);
    console.log("Rolls:", rolls.length);
    console.log("Transactions:", transactions.length);
    console.log("Vendors:", vendors.length);

    // ==========================================
    // 2. PRODUCT AUDIT
    // ==========================================

    console.log("\n========== PRODUCT AUDIT ==========");

    const productNames = new Set();
    const skus = new Set();
    const productIds = new Set();

    products.forEach(product => {
        const name = product.productName?.trim();
        const sku = product.sku?.trim().toUpperCase();

        if (!name) {
            issues.push("Product with missing name.");
        }

        if (!sku) {
            issues.push("Product with missing SKU.");
        }

        if (productNames.has(name)) {
            issues.push(`Duplicate product name: ${name}`);
        }

        if (skus.has(sku)) {
            issues.push(`Duplicate SKU: ${sku}`);
        }

        productNames.add(name);
        skus.add(sku);
        productIds.add(String(product._id));

        if (product.purchasePrice < 0) {
            issues.push(`Negative purchase price: ${sku}`);
        }

        if (product.sellingPrice < product.purchasePrice) {
            issues.push(`Selling price below purchase price: ${sku}`);
        }

        if (product.minimumStock < 0) {
            issues.push(`Invalid minimum stock: ${sku}`);
        }
    });

    check(
        products.length === EXPECTED.products,
        `Expected ${EXPECTED.products} products, found ${products.length}`
    );

    console.log("Unique product names:", productNames.size);
    console.log("Unique SKUs:", skus.size);

    // ==========================================
    // 3. VENDOR AUDIT
    // ==========================================

    console.log("\n========== VENDOR AUDIT ==========");

    const vendorIds = new Set();
    const vendorNames = new Set();
    const vendorEmails = new Set();

    vendors.forEach(vendor => {
        vendorIds.add(String(vendor._id));

        const name = vendor.vendorName?.trim().toLowerCase();
        const email = vendor.email?.trim().toLowerCase();

        if (vendorNames.has(name)) {
            issues.push(`Duplicate vendor name: ${name}`);
        }

        if (email && vendorEmails.has(email)) {
            issues.push(`Duplicate vendor email: ${email}`);
        }

        vendorNames.add(name);
        if (email) vendorEmails.add(email);

        if (!vendor.vendorName) {
            issues.push("Vendor with missing name.");
        }

        if (!vendor.email) {
            issues.push(`Missing email: ${vendor.vendorName}`);
        }
    });

    check(
        vendors.length === EXPECTED.vendors,
        `Expected ${EXPECTED.vendors} vendors, found ${vendors.length}`
    );

    console.log("Unique vendor names:", vendorNames.size);
    console.log("Unique vendor emails:", vendorEmails.size);

    // ==========================================
    // 4. ROLL AUDIT
    // ==========================================

    console.log("\n========== ROLL AUDIT ==========");

    const rollNumbers = new Set();
    const rollIds = new Set();

    let initialMetres = 0;
    let remainingMetres = 0;

    let availableRolls = 0;
    let exhaustedRolls = 0;
    let damagedRolls = 0;

    rolls.forEach(roll => {
        const rollNumber = roll.rollNumber;

        if (rollNumbers.has(rollNumber)) {
            issues.push(`Duplicate roll number: ${rollNumber}`);
        }

        rollNumbers.add(rollNumber);
        rollIds.add(String(roll._id));

        if (!productIds.has(String(roll.product))) {
            issues.push(`Invalid product reference: ${rollNumber}`);
        }

        if (
            roll.remainingLength < 0 ||
            roll.initialLength < 0
        ) {
            issues.push(`Negative length: ${rollNumber}`);
        }

        if (roll.remainingLength > roll.initialLength) {
            issues.push(`Remaining exceeds initial: ${rollNumber}`);
        }

        if (
            roll.status === "available" &&
            roll.remainingLength <= 0
        ) {
            issues.push(`Invalid available roll: ${rollNumber}`);
        }

        if (
            roll.status === "exhausted" &&
            roll.remainingLength !== 0
        ) {
            issues.push(`Invalid exhausted roll: ${rollNumber}`);
        }

        if (roll.vendor && !vendorIds.has(String(roll.vendor))) {
            issues.push(`Invalid vendor reference: ${rollNumber}`);
        }

        if (roll.status === "available") {
            availableRolls++;
            remainingMetres += roll.remainingLength;
        } else if (roll.status === "exhausted") {
            exhaustedRolls++;
        } else if (roll.status === "damaged") {
            damagedRolls++;
        }

        initialMetres += roll.initialLength;
    });

    console.log("Total rolls:", rolls.length);
    console.log("Available rolls:", availableRolls);
    console.log("Exhausted rolls:", exhaustedRolls);
    console.log("Damaged rolls:", damagedRolls);
    console.log("Initial metres:", money(initialMetres));
    console.log("Usable remaining metres:", money(remainingMetres));

    // ==========================================
    // 5. TRANSACTION AUDIT
    // ==========================================

    console.log("\n========== TRANSACTION AUDIT ==========");

    const receivedByRoll = new Map();
    const consumedByRoll = new Map();
    const damagedByRoll = new Map();

    let receivedTotal = 0;
    let consumedTotal = 0;
    let damagedTotal = 0;

    let receivedCount = 0;
    let consumedCount = 0;
    let damagedCount = 0;

    transactions.forEach(transaction => {
        const rollId = String(transaction.roll);
        const productId = String(transaction.product);

        if (!rollIds.has(rollId)) {
            issues.push(`Transaction has invalid roll reference: ${rollId}`);
        }

        if (!productIds.has(productId)) {
            issues.push(`Transaction has invalid product reference: ${productId}`);
        }

        if (
            !Number.isFinite(transaction.length) ||
            transaction.length < 0
        ) {
            issues.push(`Invalid transaction length: ${transaction._id}`);
        }

        if (!transaction.performedBy?.trim()) {
            issues.push(`Missing employee name: ${transaction._id}`);
        }

        const length = transaction.length || 0;

        if (transaction.transactionType === "received") {
            receivedCount++;
            receivedTotal += length;

            receivedByRoll.set(
                rollId,
                (receivedByRoll.get(rollId) || 0) + length
            );
        }

        if (transaction.transactionType === "consumed") {
            consumedCount++;
            consumedTotal += length;

            consumedByRoll.set(
                rollId,
                (consumedByRoll.get(rollId) || 0) + length
            );
        }

        if (transaction.transactionType === "damaged") {
            damagedCount++;
            damagedTotal += length;

            damagedByRoll.set(
                rollId,
                (damagedByRoll.get(rollId) || 0) + length
            );
        }

        if (transaction.transactionType === "adjusted") {
            console.log(
                "Adjustment transaction found:",
                transaction._id
            );
        }
    });

    console.log("Total transactions:", transactions.length);
    console.log("Received transactions:", receivedCount);
    console.log("Consumed transactions:", consumedCount);
    console.log("Damaged transactions:", damagedCount);

    console.log("Received metres:", money(receivedTotal));
    console.log("Consumed metres:", money(consumedTotal));
    console.log("Damaged metres:", money(damagedTotal));

    // Check each roll against its transaction history.
    rolls.forEach(roll => {
        const id = String(roll._id);

        const received = receivedByRoll.get(id) || 0;
        const consumed = consumedByRoll.get(id) || 0;
        const damaged = damagedByRoll.get(id) || 0;

        if (Math.abs(received - roll.initialLength) > 0.01) {
            issues.push(
                `Receipt mismatch for ${roll.rollNumber}`
            );
        }

        const expectedRemaining =
            received - consumed - damaged;

        if (
            Math.abs(expectedRemaining - roll.remainingLength) > 0.01
        ) {
            issues.push(
                `Transaction balance mismatch for ${roll.rollNumber}`
            );
        }
    });

    // ==========================================
    // 6. PRODUCT STOCK CLASSIFICATION
    // ==========================================

    console.log("\n========== PRODUCT STOCK AUDIT ==========");

    const stockMap = new Map();

    rolls.forEach(roll => {
        if (roll.status !== "available") return;

        const id = String(roll.product);

        stockMap.set(
            id,
            (stockMap.get(id) || 0) + roll.remainingLength
        );
    });

    let healthy = 0;
    let low = 0;
    let out = 0;

    let calculatedAvailableMetres = 0;

    products.forEach(product => {
        const stock = stockMap.get(String(product._id)) || 0;

        calculatedAvailableMetres += stock;

        if (stock > product.minimumStock) {
            healthy++;
        } else if (stock > 0) {
            low++;
        } else {
            out++;
        }
    });

    console.log("Healthy products:", healthy);
    console.log("Low-stock products:", low);
    console.log("Out-of-stock products:", out);

    console.log(
        "Calculated available metres:",
        money(calculatedAvailableMetres)
    );

    check(healthy === EXPECTED.healthy, "Healthy count mismatch.");
    check(low === EXPECTED.low, "Low-stock count mismatch.");
    check(out === EXPECTED.out, "Out-of-stock count mismatch.");

    // ==========================================
    // 7. FINANCIAL AUDIT
    // ==========================================

    console.log("\n========== FINANCIAL AUDIT ==========");

    let inventoryValue = 0;
    let totalPurchaseValue = 0;
    let potentialSellingValue = 0;

    rolls.forEach(roll => {
        totalPurchaseValue +=
            roll.initialLength * roll.purchasePricePerMetre;

        if (roll.status === "available") {
            const product = products.find(
                p => String(p._id) === String(roll.product)
            );

            inventoryValue +=
                roll.remainingLength * roll.purchasePricePerMetre;

            if (product) {
                potentialSellingValue +=
                    roll.remainingLength * product.sellingPrice;
            }
        }
    });

    console.log(
        "Original purchase value:",
        money(totalPurchaseValue)
    );

    console.log(
        "Current inventory purchase value:",
        money(inventoryValue)
    );

    console.log(
        "Potential selling value:",
        money(potentialSellingValue)
    );

    // ==========================================
    // 8. FINAL RECONCILIATION
    // ==========================================

    console.log("\n========== FINAL RECONCILIATION ==========");

    console.log(
        "Received - Consumed - Damaged:",
        money(receivedTotal - consumedTotal - damagedTotal)
    );

    console.log(
        "Available inventory:",
        money(calculatedAvailableMetres)
    );

    if (
        Math.abs(
            receivedTotal -
            consumedTotal -
            damagedTotal -
            calculatedAvailableMetres
        ) > 0.01
    ) {
        issues.push("Overall inventory reconciliation failed.");
    }

    // ==========================================
    // 9. FINAL RESULT
    // ==========================================

    console.log("\n========== AUDIT RESULT ==========");

    if (issues.length === 0) {
        console.log("ALL AUDIT CHECKS PASSED.");
    } else {
        console.log(`ISSUES FOUND: ${issues.length}`);

        issues.forEach((issue, index) => {
            console.log(`${index + 1}. ${issue}`);
        });
    }

    console.log("\nAudit completed.");
}

auditInventory()
    .catch(error => {
        console.error("\nAUDIT FAILED:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });