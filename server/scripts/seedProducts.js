/**
 * MOTOBOND INDUSTRIES
 * Inventory Catalogue & Stock Seeder
 *
 * Default mode: SAFE DRY RUN
 *
 * Commands:
 * node scripts/seedProducts.js --dry-run
 * node scripts/seedProducts.js --execute
 *
 * Execute mode replaces:
 * Products, Rolls, StockTransactions and Vendors.
 *
 * Existing Enquiries are preserved.
 *
 * Prices, dimensions and inventory quantities are sample values,
 * not actual company purchase records.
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

const TARGET_TOTAL_PRODUCTS = 230;

const HEALTHY_COUNT = 150;
const LOW_STOCK_COUNT = 75;
const OUT_OF_STOCK_COUNT = 5;

const MINIMUM_STOCK_METRES = 75;

const SEED_SKU_PREFIX = "MB-CAT-";
const SEED_ROLL_PREFIX = "MB-DEMO-ROLL-";

const CATEGORIES = [
    "Double-Sided Film Tapes",
    "Double-Sided Tissue Tapes",
    "Double-Sided Foam Tapes",
    "Acrylic Foam Mounting Tapes",
    "Adhesive Transfer Tapes",
    "Automotive Graphics Mounting Tapes",
    "Emblem & Nameplate Attachment Tapes",
    "Moulding & Trim Attachment Tapes",
    "Automotive Masking Tapes",
    "Fine Line Masking Tapes",
    "Surface Protection Tapes",
    "Vinyl Tapes",
    "Application & Positioning Tapes",
    "Reflective Tapes",
    "Pinstriping Tapes",
    "Polyester Film Tapes",
    "Cloth & Duct Tapes",
    "Electrical Insulation Tapes",
    "Sealing & Gasketing Tapes",
    "Specialty Automotive Tapes"
];

// 3M: 10 products
// tesa: 4 products
// Nitto: 6 products
// Total manufacturer references: 20

const MANUFACTURER_REFERENCES = [
    // 3M PRODUCTS - 10

    {
        name: "3M™ Adhesive Transfer Tape 467MP",
        brand: "3M",
        manufacturer: "3M",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },
    {
        name: "3M™ Adhesive Transfer Tape 468MP",
        brand: "3M",
        manufacturer: "3M",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },
    {
        name: "3M™ Adhesive Transfer Tape 465",
        brand: "3M",
        manufacturer: "3M",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },
    {
        name: "3M™ Double Coated Paper Tape 410M",
        brand: "3M",
        manufacturer: "3M",
        category: "Double-Sided Tissue Tapes",
        type: "Double Coated Paper Tape"
    },
    {
        name: "3M™ Double Coated Tape 9731",
        brand: "3M",
        manufacturer: "3M",
        category: "Double-Sided Film Tapes",
        type: "Double Coated Tape"
    },
    {
        name: "Scotch® Fine Line Tape 218",
        brand: "Scotch",
        manufacturer: "3M",
        category: "Fine Line Masking Tapes",
        type: "Fine Line Masking Tape"
    },
    {
        name: "3M™ Adhesive Transfer Tape 950",
        brand: "3M",
        manufacturer: "3M",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },
    {
        name: "3M™ Performance Masking Tape 2380",
        brand: "3M",
        manufacturer: "3M",
        category: "Automotive Masking Tapes",
        type: "Masking Tape"
    },
    {
        name: "3M™ UHMW Film Tape 5423",
        brand: "3M",
        manufacturer: "3M",
        category: "Surface Protection Tapes",
        type: "UHMW Film Tape"
    },
    {
        name: "3M™ Adhesive Transfer Tape 9472LE",
        brand: "3M",
        manufacturer: "3M",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },

    // TESA PRODUCTS - 4

    {
        name: "tesa® 4174",
        brand: "tesa",
        manufacturer: "tesa",
        category: "Fine Line Masking Tapes",
        type: "Fine Line Masking Tape"
    },
    {
        name: "tesa® 4185",
        brand: "tesa",
        manufacturer: "tesa",
        category: "Automotive Masking Tapes",
        type: "PVC Masking Tape"
    },
    {
        name: "tesa® 50600",
        brand: "tesa",
        manufacturer: "tesa",
        category: "Polyester Film Tapes",
        type: "PET Film Tape"
    },
    {
        name: "tesa® 50620",
        brand: "tesa",
        manufacturer: "tesa",
        category: "Polyester Film Tapes",
        type: "PET Film Tape"
    },

    // NITTO PRODUCTS - 6

    {
        name: "Nitto Double-Coated Adhesive Tape 5703LE",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Double-Sided Foam Tapes",
        type: "Double-Coated Adhesive Tape"
    },
    {
        name: "Nitto Double-Coated Adhesive Tape 5706LE",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Double-Sided Foam Tapes",
        type: "Double-Coated Adhesive Tape"
    },
    {
        name: "Nitto Double-Coated Adhesive Tape 5704LE",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Double-Sided Foam Tapes",
        type: "Double-Coated Adhesive Tape"
    },
    {
        name: "Nitto Double-Coated Adhesive Tape 5709LE",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Double-Sided Foam Tapes",
        type: "Double-Coated Adhesive Tape"
    },
    {
        name: "Nitto Adhesive Transfer Tape 5015TP",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Adhesive Transfer Tapes",
        type: "Adhesive Transfer Tape"
    },
    {
        name: "Nitto Double-Sided Tape No. 5015",
        brand: "Nitto",
        manufacturer: "Nitto Denko",
        category: "Double-Sided Film Tapes",
        type: "Double-Sided Tape"
    }
];

const REAL_NAME_REFERENCE_COUNT = MANUFACTURER_REFERENCES.length;
const DEMO_ENTRY_COUNT = TARGET_TOTAL_PRODUCTS - REAL_NAME_REFERENCE_COUNT;

const INTERNAL_CATALOGUE_DESCRIPTORS = {
    "Double-Sided Film Tapes": [
        "PET Carrier Acrylic Bonding",
        "PP Carrier General Bonding",
        "PVC Carrier Flexible Mounting",
        "PE Carrier Low Surface Energy Bonding",
        "Transparent Film Precision Bonding",
        "High Tack Film Lamination",
        "Removable Film Assembly",
        "Thin Film Panel Bonding",
        "Weather Resistant Film Mounting",
        "Clear Film Component Bonding"
    ],

    "Double-Sided Tissue Tapes": [
        "Tissue Carrier General Assembly",
        "High Tack Tissue Component Bonding",
        "Conformable Tissue Lamination",
        "Permanent Tissue Panel Mounting",
        "Removable Tissue Positioning",
        "Reinforced Tissue Assembly",
        "Thin Tissue Graphic Mounting",
        "Heat Resistant Tissue Bonding",
        "High Shear Tissue Attachment",
        "Flexible Tissue Surface Bonding"
    ],

    "Double-Sided Foam Tapes": [
        "Closed Cell PE Foam Mounting",
        "PVC Foam Cushion Bonding",
        "Conformable Foam Panel Attachment",
        "High Density Foam Assembly",
        "Weather Resistant Foam Mounting",
        "Black Foam Trim Attachment",
        "White Foam Component Mounting",
        "Soft Foam Vibration Damping",
        "Compressible Foam Sealing",
        "Automotive Foam Cushion Mounting"
    ],

    "Acrylic Foam Mounting Tapes": [
        "High Bond Acrylic Foam Panel Mounting",
        "Black Acrylic Foam Exterior Attachment",
        "Grey Acrylic Foam Trim Bonding",
        "Conformable Acrylic Foam Emblem Mounting",
        "Weatherable Acrylic Foam Moulding Attachment",
        "High Performance Acrylic Foam Body Side Mounting",
        "Clear Acrylic Foam Component Bonding",
        "Low Temperature Acrylic Foam Attachment",
        "Thick Acrylic Foam Gap Filling",
        "Automotive Acrylic Foam Exterior Bonding"
    ],

    "Adhesive Transfer Tapes": [
        "High Tack Acrylic Transfer Adhesive",
        "Low Surface Energy Transfer Adhesive",
        "Permanent Acrylic Transfer Bonding",
        "High Shear Transfer Adhesive",
        "Flexible Transfer Adhesive for Graphics",
        "Thin Gauge Transfer Adhesive",
        "Heat Resistant Transfer Adhesive",
        "Removable Transfer Adhesive",
        "Clear Transfer Adhesive for Labels",
        "Industrial Transfer Adhesive for Panels"
    ],

    "Automotive Graphics Mounting Tapes": [
        "Flexible Vehicle Graphic Mounting",
        "High Tack Decal Application",
        "Conformable Automotive Graphic Bonding",
        "Weather Resistant Graphic Attachment",
        "Painted Panel Graphic Mounting",
        "Clear Coat Compatible Graphic Bonding",
        "Exterior Vehicle Decal Mounting",
        "Thin Gauge Graphic Positioning",
        "Long Term Graphic Attachment",
        "Automotive Branding Film Mounting"
    ],

    "Emblem & Nameplate Attachment Tapes": [
        "Automotive Emblem Attachment",
        "Nameplate Mounting Acrylic Foam",
        "Badge Attachment High Bond",
        "Rear Lettering Mounting",
        "Vehicle Logo Attachment",
        "Decorative Emblem Bonding",
        "Exterior Badge Mounting",
        "Conformable Nameplate Attachment",
        "Automotive Insignia Mounting",
        "Trim Badge Attachment"
    ],

    "Moulding & Trim Attachment Tapes": [
        "Side Moulding Attachment",
        "Door Trim Mounting",
        "Weatherstrip Retention Bonding",
        "Exterior Trim High Bond",
        "Interior Trim Component Attachment",
        "Flexible Moulding Mounting",
        "Automotive Garnish Attachment",
        "Protective Strip Mounting",
        "Body Side Cladding Attachment",
        "Decorative Trim Bonding"
    ],

    "Automotive Masking Tapes": [
        "Automotive Refinish Paper Masking",
        "High Temperature Paint Masking",
        "Clean Removal Body Shop Masking",
        "Solvent Resistant Masking",
        "Fine Edge Paint Masking",
        "General Purpose Automotive Masking",
        "High Adhesion Surface Masking",
        "Low Residue Paint Masking",
        "Curved Panel Masking",
        "Automotive Spray Booth Masking"
    ],

    "Fine Line Masking Tapes": [
        "Flexible Fine Line Paint Masking",
        "Narrow Radius Striping Masking",
        "Conformable Curve Masking",
        "Automotive Two Tone Paint Masking",
        "Clean Edge Detail Masking",
        "Flexible Vinyl Fine Line Masking",
        "Precision Paint Boundary Masking",
        "Pinstripe Paint Masking",
        "Contour Surface Fine Line Masking",
        "Automotive Custom Paint Fine Line"
    ],

    "Surface Protection Tapes": [
        "Painted Surface Protection Film",
        "Temporary Panel Protection",
        "Scratch Resistant Surface Guard",
        "Low Residue Protective Film",
        "Automotive Transport Protection",
        "Interior Trim Surface Guard",
        "Gloss Finish Protection Film",
        "Metal Panel Protective Tape",
        "Plastic Component Surface Protection",
        "Temporary Assembly Protection"
    ],

    "Vinyl Tapes": [
        "Flexible PVC Identification",
        "Automotive Harness Vinyl Wrapping",
        "Abrasion Resistant Vinyl Protection",
        "Colour Coding PVC Insulation",
        "Weather Resistant Vinyl Wrapping",
        "General Purpose PVC Utility",
        "Automotive Surface Marking Vinyl",
        "Flame Retardant Vinyl Insulation",
        "Protective Vinyl Wrapping",
        "High Conformability PVC Tape"
    ],

    "Application & Positioning Tapes": [
        "Graphic Transfer Application",
        "Low Tack Graphic Positioning",
        "Premask Film Application",
        "Decal Transfer Positioning",
        "Paper Application Tape for Graphics",
        "Clear Application Film",
        "Automotive Sticker Alignment",
        "Temporary Graphic Holding",
        "Conformable Transfer Application",
        "Precision Decal Positioning"
    ],

    "Reflective Tapes": [
        "Vehicle Visibility Reflective",
        "Conspicuity Marking Reflective",
        "High Intensity Reflective Marking",
        "Automotive Safety Reflective",
        "Weather Resistant Reflective Marking",
        "Commercial Vehicle Reflective",
        "Trailer Outline Reflective",
        "Red White Reflective Marking",
        "Industrial Vehicle Reflective",
        "Durable Reflective Safety Marking"
    ],

    "Pinstriping Tapes": [
        "Automotive Decorative Pinstriping",
        "Flexible Vehicle Body Pinstripe",
        "Fine Width Styling Pinstripe",
        "Conformable Accent Striping",
        "Exterior Body Line Pinstripe",
        "Automotive Custom Stripe",
        "Dual Line Decorative Pinstripe",
        "Painted Panel Accent Stripe",
        "Vehicle Styling Striping",
        "Flexible Graphic Pinstripe"
    ],

    "Polyester Film Tapes": [
        "PET Film High Temperature Masking",
        "Polyester Electrical Insulation",
        "Silicone Adhesive PET Protection",
        "Thin Polyester Surface Masking",
        "High Strength PET Film Bonding",
        "Polyester Splice Protection",
        "Heat Resistant PET Film",
        "Transparent Polyester Insulation",
        "Green PET Powder Coat Masking",
        "Automotive PET Component Protection"
    ],

    "Cloth & Duct Tapes": [
        "Cloth Backed General Repair",
        "Automotive Loom Cloth Wrapping",
        "Abrasion Resistant Fabric Protection",
        "Water Resistant Duct Cloth",
        "High Tack Cloth Utility",
        "Conformable Harness Cloth Wrap",
        "Heavy Duty Cloth Repair",
        "Automotive Interior Fabric Protection",
        "Tearable Cloth Masking",
        "Industrial Cloth Surface Protection"
    ],

    "Electrical Insulation Tapes": [
        "PVC Electrical Insulation",
        "Automotive Wiring Harness Insulation",
        "High Dielectric Vinyl Insulation",
        "Flame Retardant Electrical Wrapping",
        "Rubber Splicing Insulation",
        "Glass Cloth Electrical Insulation",
        "Low Voltage Cable Insulation",
        "Abrasion Resistant Electrical Wrap",
        "Temperature Resistant Electrical Tape",
        "Automotive Cable Bundle Insulation"
    ],

    "Sealing & Gasketing Tapes": [
        "Closed Cell Foam Sealing",
        "Automotive NVH Gap Sealing",
        "Compressible Panel Gasket",
        "Weather Resistant Foam Seal",
        "Interior Dust Barrier Sealing",
        "Water Ingress Prevention Seal",
        "Door Panel Gasket Attachment",
        "Conformable Gap Filling",
        "Automotive Cushion Seal",
        "High Compression Recovery Gasket"
    ],

    "Specialty Automotive Tapes": [
        "Anti Squeak Interior Felt",
        "Automotive Vibration Damping",
        "Low Friction UHMW Surface",
        "PTFE Release Surface",
        "Harness Protection Specialty Wrap",
        "High Temperature Component Masking",
        "Noise Reduction Felt",
        "Automotive Assembly Protection",
        "Chemical Resistant Component Masking",
        "Specialty Surface Bonding"
    ]
};

// ============================================================
// VENDOR AND EMPLOYEE DATA
// ============================================================

const VENDOR_COMPANY_NAMES = [
    "Aarav Industrial Tapes",
    "Apex Bonding Solutions",
    "Aruna Adhesive Supplies",
    "BluePeak Tape Technologies",
    "Crestline Industrial Materials",
    "DeltaBond Enterprises",
    "EastGate Adhesive Traders",
    "Evermark Industrial Supplies",
    "FineEdge Tape Solutions",
    "FusionBond Materials",
    "Galaxy Industrial Tapes",
    "Garnet Adhesive Systems",
    "Greenfield Tape Distributors",
    "Horizon Bonding Products",
    "Iconic Industrial Supplies",
    "Indus Adhesive House",
    "Jupiter Tape & Films",
    "Kaveri Industrial Materials",
    "Keystone Bonding Solutions",
    "Lakshmi Tape Traders",
    "Metro Adhesive Products",
    "Nexa Industrial Tapes",
    "NorthStar Bonding Materials",
    "OmniTape Distributors",
    "Orbit Adhesive Supplies",
    "Pioneer Tape Technologies",
    "PrimeBond Industrial Products",
    "Quanta Adhesive Solutions",
    "Radian Industrial Materials",
    "Ravi Tape & Packaging",
    "Reliable Bonding House",
    "Sapphire Tape Traders",
    "Shree Adhesive Corporation",
    "Silverline Industrial Supplies",
    "Skyline Tape Solutions",
    "Southern Bonding Products",
    "Starcrest Adhesive Traders",
    "Summit Industrial Tapes",
    "TechBond Materials",
    "Titan Adhesive Supplies",
    "Trident Tape Distributors",
    "Unity Industrial Products",
    "Vertex Bonding Solutions",
    "Vijaya Tape & Films",
    "WestBridge Adhesive House",
    "WhiteOak Industrial Supplies",
    "Winmark Tape Technologies",
    "Yuva Bonding Products",
    "Zenith Adhesive Materials",
    "Zodiac Industrial Tapes"
];

const CONTACT_NAMES = [
    "Arun Kumar", "Priya Nair", "Karthik Raj", "Meena Devi",
    "Suresh Babu", "Divya R", "Vijay Anand", "Anitha S",
    "Rahul Menon", "Kavitha M", "Prakash G", "Nithya S",
    "Mohan Das", "Swetha K", "Dinesh Kumar", "Revathi P",
    "Senthil R", "Lakshmi N", "Ajay Thomas", "Geetha V",
    "Manoj P", "Harini S", "Ramesh B", "Asha M",
    "Gokul K", "Janani R", "Bala Murugan", "Sneha P",
    "Sanjay N", "Pavithra S", "Vimal Raj", "Keerthana M",
    "Saravanan T", "Deepa K", "Naveen R", "Ramya S",
    "Sathish K", "Shalini P", "Vignesh M", "Mahalakshmi R",
    "Hari Prasad", "Anu Joseph", "Rohit S", "Monisha K",
    "Kannan V", "Sowmya R", "Ashwin P", "Rithika S",
    "Muthu K", "Sangeetha M"
];

const SAMPLE_EMPLOYEES = [
    "Arun Prakash", "Divya Kumar", "Karthik S", "Meena Raj",
    "Vignesh R", "Priya S", "Suresh Kumar", "Nithya Devi",
    "Rahul M", "Kavitha R", "Senthil Kumar", "Anitha P",
    "Mohan Raj", "Swetha M", "Dinesh R", "Janani K",
    "Bala S", "Harini M", "Gokul R", "Revathi S"
];

const CITIES = [
    "Chennai", "Coimbatore", "Bengaluru", "Pune",
    "Hyderabad", "Hosur", "Tiruppur", "Madurai",
    "Mumbai", "Nashik"
];

const STATES = [
    "Tamil Nadu",
    "Karnataka",
    "Maharashtra",
    "Telangana"
];

function buildDemoVendors() {
    return VENDOR_COMPANY_NAMES.map((vendorName, i) => {

        const emailDomain = vendorName
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "");

        const email = `sales@${emailDomain}.com`;

        return {
            _id: new mongoose.Types.ObjectId(),
            vendorName,
            contactPerson: CONTACT_NAMES[i],
            email,
            phone: `90000${String(10000 + i).slice(-5)}`,
            address: `${10 + i} Industrial Estate, Phase ${1 + (i % 4)}`,
            city: CITIES[i % CITIES.length],
            state: STATES[i % STATES.length],
            isActive: true
        };
    });
}

// ============================================================
// RANDOM DATA GENERATOR
// ============================================================

function makeRandom(seed = 20261202) {
    let state = seed >>> 0;

    return function random() {
        state = (1664525 * state + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

const random = makeRandom();

function randomInt(min, max) {
    return Math.floor(random() * (max - min + 1)) + min;
}

function round2(value) {
    return Math.round(value * 100) / 100;
}

// ============================================================
// PRODUCT CATALOGUE GENERATION
// ============================================================

function makeProductCatalogue() {
    const products = [];

    MANUFACTURER_REFERENCES.forEach((item) => {
        products.push({
            productName: item.name,
            category: item.category,
            tapeType: item.type,
            brand: item.brand,
            manufacturer: item.manufacturer
        });
    });

    const internalNames = new Set();

    for (let index = 0; index < DEMO_ENTRY_COUNT; index += 1) {
        const category = CATEGORIES[index % CATEGORIES.length];

        const descriptors =
            INTERNAL_CATALOGUE_DESCRIPTORS[category];

        const descriptor =
            descriptors[
                Math.floor(index / CATEGORIES.length) % descriptors.length
            ];

        const productName =
            `Motobond ${descriptor} Tape ${String(index + 1).padStart(3, "0")}`;

        if (internalNames.has(productName)) {
            throw new Error(`Duplicate internal catalogue name: ${productName}`);
        }

        internalNames.add(productName);

        products.push({
            productName,
            category,
            tapeType: descriptor,
            brand: "Internal Catalogue",
            manufacturer: "Multi-source / To Be Confirmed"
        });
    }

    if (products.length !== TARGET_TOTAL_PRODUCTS) {
        throw new Error(
            `Catalogue count mismatch: expected ${TARGET_TOTAL_PRODUCTS}, got ${products.length}`
        );
    }

    return products.map((item, index) => {
        const purchasePrice = round2(
            randomInt(18, 260) + randomInt(0, 99) / 100
        );

        const widthOptions = [12, 19, 25, 38, 48, 50, 75, 100];

        const thickness = round2(
            randomInt(5, 150) / 100
        );

        const rollLengths = [25, 30, 50, 100];

        return {
            productName: item.productName,
            sku: `${SEED_SKU_PREFIX}${String(index + 1).padStart(4, "0")}`,
            category: item.category,
            tapeType: item.tapeType,
            width: widthOptions[randomInt(0, widthOptions.length - 1)],
            thickness,
            brand: item.brand,
            manufacturer: item.manufacturer,
            standardRollLength: rollLengths[randomInt(0, rollLengths.length - 1)],
            purchasePrice,
            sellingPrice: round2(
                purchasePrice * (1.18 + random() * 0.27)
            ),
            minimumStock: MINIMUM_STOCK_METRES,
            isActive: true
        };
    });
}

// ============================================================
// STOCK STATUS DISTRIBUTION
// ============================================================

function buildStatusTargets() {
    const targets = [];

    for (let i = 0; i < HEALTHY_COUNT; i += 1) {
        targets.push({
            status: "healthy",
            totalMetres: randomInt(80, 500)
        });
    }

    for (let i = 0; i < LOW_STOCK_COUNT; i += 1) {
        targets.push({
            status: "low",
            totalMetres: randomInt(1, 74)
        });
    }

    for (let i = 0; i < OUT_OF_STOCK_COUNT; i += 1) {
        targets.push({
            status: "out",
            totalMetres: 0
        });
    }

    // Shuffle product stock statuses.
    for (let i = targets.length - 1; i > 0; i -= 1) {
        const j = randomInt(0, i);

        [targets[i], targets[j]] =
            [targets[j], targets[i]];
    }

    return targets;
}

// ============================================================
// SPLIT STOCK INTO INDIVIDUAL ROLLS
// ============================================================

function splitIntoParts(total, count) {
    if (total === 0) {
        return Array(count).fill(0);
    }

    if (count === 1) {
        return [total];
    }

    const parts = [];
    let remaining = total;

    for (let i = 0; i < count - 1; i += 1) {
        const minimumForRest = count - i - 1;

        const maxPart = remaining - minimumForRest;

        const part = randomInt(
            1,
            Math.max(1, maxPart)
        );

        parts.push(part);
        remaining -= part;
    }

    parts.push(remaining);

    for (let i = parts.length - 1; i > 0; i -= 1) {
        const j = randomInt(0, i);

        [parts[i], parts[j]] =
            [parts[j], parts[i]];
    }

    return parts;
}

// ============================================================
// RANDOM PURCHASE DATES
// ============================================================

function randomPastDate() {
    const daysAgo = randomInt(2, 120);

    const date = new Date();

    date.setDate(date.getDate() - daysAgo);

    date.setHours(
        randomInt(8, 17),
        randomInt(0, 59),
        0,
        0
    );

    return date;
}

// ============================================================
// INVENTORY AND TRANSACTION GENERATION
// ============================================================

function buildInventory(products, vendors) {
    const targets = buildStatusTargets();

    const rolls = [];
    const transactions = [];

    let rollCounter = 1;

    products.forEach((product, productIndex) => {
        const target = targets[productIndex];

        const vendorA = vendors[
            (productIndex * 3) % vendors.length
        ];

        const vendorB = vendors[
            (productIndex * 3 + 17) % vendors.length
        ];

        const purchaseDate = randomPastDate();

        let rollRemainingLengths = [];

        if (target.status === "out") {
            rollRemainingLengths = [0, 0];
        } else {
            const total = target.totalMetres;

            const desiredRollCount = Math.min(
                randomInt(2, 4),
                Math.max(1, Math.ceil(total / 25))
            );

            rollRemainingLengths = splitIntoParts(
                total,
                desiredRollCount
            );
        }

        rollRemainingLengths.forEach((remainingLength, rollIndex) => {
            const vendor =
                rollIndex % 2 === 0 ? vendorA : vendorB;

            const previouslyConsumed =
                target.status === "out"
                    ? randomInt(20, 100)
                    : randomInt(
                        0,
                        Math.min(60, Math.max(0, 150 - remainingLength))
                    );

            const initialLength = round2(
                remainingLength + previouslyConsumed
            );

            const rollNumber =
                `${SEED_ROLL_PREFIX}${String(rollCounter).padStart(5, "0")}`;

            rollCounter += 1;

            const rollStatus =
                remainingLength === 0 ? "exhausted" : "available";

            const roll = {
                _id: new mongoose.Types.ObjectId(),
                rollNumber,
                product: product._id,
                vendor: vendor._id,
                initialLength,
                remainingLength,
                purchasePricePerMetre: product.purchasePrice,
                purchaseDate,
                invoiceNumber:
                    `DEMO-INV-${purchaseDate.getFullYear()}-${String(randomInt(1000, 9999))}`,
                status: rollStatus
            };

            rolls.push(roll);

            transactions.push({
                transactionType: "received",
                product: product._id,
                roll: roll._id,
                vendor: vendor._id,
                length: initialLength,
                notes: "Stock received and added to inventory.",
                performedBy: SAMPLE_EMPLOYEES[
                    randomInt(0, SAMPLE_EMPLOYEES.length - 1)
                ],
                createdAt: purchaseDate,
                updatedAt: purchaseDate
            });

            if (previouslyConsumed > 0) {
                const cuttingDate = new Date(
                    purchaseDate.getTime() + 60 * 60 * 1000
                );

                transactions.push({
                    transactionType: "consumed",
                    product: product._id,
                    roll: roll._id,
                    vendor: vendor._id,
                    length: previouslyConsumed,
                    notes: "Material issued for production use.",
                    performedBy: SAMPLE_EMPLOYEES[
                        randomInt(0, SAMPLE_EMPLOYEES.length - 1)
                    ],
                    createdAt: cuttingDate,
                    updatedAt: cuttingDate
                });
            }
        });
    });

    return { rolls, transactions };
}

// ============================================================
// VALIDATE SEED DATA
// ============================================================

function validatePlan(products, inventory, vendors) {
    const errors = [];

    const skuSet = new Set();
    const nameSet = new Set();
    const rollNumberSet = new Set();

    if (products.length !== TARGET_TOTAL_PRODUCTS) {
        errors.push("Product count is not 230.");
    }

    if (vendors.length !== 50) {
        errors.push("Vendor count is not 50.");
    }

    products.forEach((product) => {
        if (skuSet.has(product.sku)) {
            errors.push(`Duplicate SKU: ${product.sku}`);
        }

        if (nameSet.has(product.productName)) {
            errors.push(`Duplicate product name: ${product.productName}`);
        }

        skuSet.add(product.sku);
        nameSet.add(product.productName);

        if (
            !product.productName ||
            !product.sku ||
            !product.category ||
            !product.tapeType
        ) {
            errors.push(`Required product field missing: ${product.sku}`);
        }

        if (product.minimumStock !== MINIMUM_STOCK_METRES) {
            errors.push(`Invalid minimum stock: ${product.sku}`);
        }

        if (product.sellingPrice < product.purchasePrice) {
            errors.push(`Selling price below purchase price: ${product.sku}`);
        }
    });

    inventory.rolls.forEach((roll) => {
        if (rollNumberSet.has(roll.rollNumber)) {
            errors.push(`Duplicate roll number: ${roll.rollNumber}`);
        }

        rollNumberSet.add(roll.rollNumber);

        if (roll.remainingLength > roll.initialLength) {
            errors.push(
                `Remaining length exceeds initial length: ${roll.rollNumber}`
            );
        }
    });

    const totalByProduct = new Map();

    inventory.rolls.forEach((roll) => {
        const key = String(roll.product);

        totalByProduct.set(
            key,
            (totalByProduct.get(key) || 0) + roll.remainingLength
        );
    });

    let healthy = 0;
    let low = 0;
    let out = 0;

    products.forEach((product) => {
        const total =
            round2(totalByProduct.get(String(product._id)) || 0);

        if (total > MINIMUM_STOCK_METRES) {
            healthy += 1;
        } else if (total > 0) {
            low += 1;
        } else {
            out += 1;
        }
    });

    if (healthy !== HEALTHY_COUNT) {
        errors.push(`Healthy count mismatch: ${healthy}`);
    }

    if (low !== LOW_STOCK_COUNT) {
        errors.push(`Low-stock count mismatch: ${low}`);
    }

    if (out !== OUT_OF_STOCK_COUNT) {
        errors.push(`Out-of-stock count mismatch: ${out}`);
    }

    products.forEach((product) => {
        const hasRoll = inventory.rolls.some(
            (roll) => String(roll.product) === String(product._id)
        );

        if (!hasRoll) {
            errors.push(`No roll records for ${product.sku}`);
        }
    });

    const receivedMetres = inventory.transactions
        .filter((t) => t.transactionType === "received")
        .reduce((sum, t) => sum + t.length, 0);

    const consumedMetres = inventory.transactions
        .filter((t) => t.transactionType === "consumed")
        .reduce((sum, t) => sum + t.length, 0);

    const availableMetres = inventory.rolls.reduce(
        (sum, roll) => sum + roll.remainingLength,
        0
    );

    if (
        round2(receivedMetres - consumedMetres) !==
        round2(availableMetres)
    ) {
        errors.push("Stock transaction reconciliation failed.");
    }

    return {
        errors,
        healthy,
        low,
        out,
        rollCount: inventory.rolls.length,
        transactionCount: inventory.transactions.length,
        totalAvailableMetres: round2(availableMetres),
        receivedMetres: round2(receivedMetres),
        consumedMetres: round2(consumedMetres)
    };
}

// ============================================================
// DATABASE EXECUTION
// ============================================================

async function run() {
    const execute = process.argv.includes("--execute");

    const dryRun =
        process.argv.includes("--dry-run") || !execute;

    if (execute && dryRun) {
        throw new Error(
            "Choose either --dry-run or --execute, not both."
        );
    }

    const mongoUri =
        process.env.MONGODB_URI || process.env.MONGO_URI;

    if (!mongoUri) {
        throw new Error(
            "MongoDB connection string not found. Check server/.env."
        );
    }

    await mongoose.connect(mongoUri);

    console.log("MongoDB connected successfully.");

    const vendors = buildDemoVendors();

    const rawCatalogue = makeProductCatalogue();

    const products = rawCatalogue.map((product) => ({
        ...product,
        _id: new mongoose.Types.ObjectId()
    }));

    const inventory = buildInventory(products, vendors);

    const validation = validatePlan(
        products,
        inventory,
        vendors
    );

    console.log("\n========== MOTOBOND INVENTORY SEED PREVIEW ==========");

    console.log(`Products planned: ${products.length}`);

    console.log(
        `Manufacturer product-name references: ${REAL_NAME_REFERENCE_COUNT}`
    );

    console.log(
        `Internal catalogue entries: ${DEMO_ENTRY_COUNT}`
    );

    console.log(
        `Healthy products: ${validation.healthy}`
    );

    console.log(
        `Low-stock products: ${validation.low}`
    );

    console.log(
        `Out-of-stock products: ${validation.out}`
    );

    console.log(
        `Individual roll records: ${validation.rollCount}`
    );

    console.log(
        `Stock transactions: ${validation.transactionCount}`
    );

    console.log(
        `Received metres: ${validation.receivedMetres}`
    );

    console.log(
        `Consumed metres: ${validation.consumedMetres}`
    );

    console.log(
        `Available metres: ${validation.totalAvailableMetres}`
    );

    console.log(
        `Vendors planned: ${vendors.length}`
    );

    console.log(
        `Employee names available: ${SAMPLE_EMPLOYEES.length}`
    );

    console.log("Existing enquiries: preserved");

    console.log("=====================================================\n");

    if (validation.errors.length > 0) {
        console.error("VALIDATION FAILED:");

        validation.errors.forEach((error) => {
            console.error(`- ${error}`);
        });

        throw new Error(
            "Seed validation failed. Database was not changed."
        );
    }

    console.log("All validations passed.");

    if (!execute) {
        console.log("\nDRY RUN ONLY.");

        console.log(
            "No database records were inserted, updated or deleted."
        );

        console.log(
            "Run with --execute only after checking the preview."
        );

        return;
    }

    console.log("\nEXECUTE MODE STARTED.");

    console.log(
        "Replacing Products, Rolls, StockTransactions and Vendors."
    );

    console.log(
        "Existing Enquiries will be preserved."
    );

    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            await StockTransaction.deleteMany({}, { session });

            await Roll.deleteMany({}, { session });

            await Product.deleteMany({}, { session });

            await Vendor.deleteMany({}, { session });

            await Vendor.insertMany(vendors, { session });

            const insertedProducts = await Product.insertMany(
                products,
                { session }
            );

            const insertedRolls = await Roll.insertMany(
                inventory.rolls,
                { session }
            );

            const insertedTransactions =
                await StockTransaction.insertMany(
                    inventory.transactions,
                    { session }
                );

            if (insertedProducts.length !== TARGET_TOTAL_PRODUCTS) {
                throw new Error(
                    "Product insertion count verification failed."
                );
            }

            if (insertedRolls.length !== inventory.rolls.length) {
                throw new Error(
                    "Roll insertion count verification failed."
                );
            }

            if (
                insertedTransactions.length !==
                validation.transactionCount
            ) {
                throw new Error(
                    "Transaction insertion count verification failed."
                );
            }

            if (vendors.length !== 50) {
                throw new Error(
                    "Vendor count verification failed."
                );
            }
        }, {
            readConcern: { level: "snapshot" },
            writeConcern: { w: "majority" }
        });

        console.log("\nSEED COMPLETED SUCCESSFULLY.");

        console.log(`Products inserted: ${products.length}`);

        console.log(`Rolls inserted: ${inventory.rolls.length}`);

        console.log(
            `Transactions inserted: ${validation.transactionCount}`
        );

        console.log(`Vendors inserted: ${vendors.length}`);

        console.log("Existing enquiries preserved.");

    } finally {
        await session.endSession();
    }
}

run()
    .catch((error) => {
        console.error("\nSEED FAILED:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect().catch(() => {});
    });

