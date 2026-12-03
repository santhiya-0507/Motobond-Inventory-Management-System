import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    Scissors,
    History,
    CheckCircle,
    AlertCircle,
    Ruler
} from "lucide-react";

import API from "../services/api";

function TapeCutting() {
    const [products, setProducts] = useState([]);
    const [rolls, setRolls] = useState([]);

    const [selectedProduct, setSelectedProduct] = useState("");
    const [selectedRoll, setSelectedRoll] = useState("");
    const [cuttingLength, setCuttingLength] = useState("");
    const [performedBy, setPerformedBy] = useState("");

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    // Fetch products and available rolls
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [productResponse, rollResponse] = await Promise.all([
                API.get("/products"),
                API.get("/rolls")
            ]);

            setProducts(productResponse.data.products);

            const availableRolls = rollResponse.data.rolls.filter(
                roll =>
                    roll.status === "available" &&
                    roll.remainingLength > 0
            );

            setRolls(availableRolls);

        } catch (err) {
            setError("Unable to load products and rolls.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Rolls belonging to selected product
    const productRolls = rolls.filter(
        roll => roll.product?._id === selectedProduct
    );

    // Selected roll details
    const currentRoll = rolls.find(
        roll => roll._id === selectedRoll
    );

    // Handle product selection
    const handleProductChange = (e) => {
        setSelectedProduct(e.target.value);
        setSelectedRoll("");
        setCuttingLength("");
        setSuccess("");
        setError("");
    };

    // Handle tape cutting
    const handleSubmit = async (e) => {
        e.preventDefault();

        setSuccess("");
        setError("");

        const length = Number(cuttingLength);

        if (!selectedProduct || !selectedRoll) {
            setError("Please select a product and roll.");
            return;
        }

        if (!Number.isFinite(length) || length <= 0) {
            setError("Enter a valid cutting length.");
            return;
        }

        if (length > currentRoll.remainingLength) {
            setError(
                `Only ${currentRoll.remainingLength} metres are available in this roll.`
            );
            return;
        }

        try {
            setSubmitting(true);

            const response = await API.post(
                `/rolls/${selectedRoll}/cut`,
                {
                    cuttingLength: length,
                    performedBy: performedBy.trim() || "Employee"
                }
            );

            if (response.data.success) {
                setSuccess(
                    `Successfully cut ${length} metres! Remaining length: ${response.data.roll.remainingLength} metres.`
                );

                setCuttingLength("");
                setSelectedRoll("");

                await fetchData();
            }

        } catch (err) {
            const errorMessage =
                err.response?.data?.message ||
                "Tape cutting failed. Please try again.";
            await fetchData();
            setError(errorMessage);

        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="employee-layout">

            {/* SIDEBAR */}
            <aside className="employee-sidebar">

                <div className="employee-brand">
                    <h2>MOTOBOND</h2>
                    <span>INDUSTRIES</span>
                </div>

                <p className="sidebar-label">WORKSPACE</p>

                <a href="/employee" className="sidebar-link">
                    <LayoutDashboard size={19} />
                    Inventory Overview
                </a>

                <a href="/employee/receive" className="sidebar-link">
                    <Package size={19} />
                    Receive Stock
                </a>

                <a href="/employee/cut" className="sidebar-link active">
                    <Scissors size={19} />
                    Tape Cutting
                </a>

                <a href="/employee/history" className="sidebar-link">
                    <History size={19} />
                    Stock History
                </a>

                <div className="sidebar-bottom">
                    <a href="/" className="back-home">
                        ← Back to Website
                    </a>
                </div>

            </aside>

            {/* MAIN CONTENT */}
            <main className="employee-main">

                <header className="employee-header">
                    <div>
                        <p className="dashboard-label">
                            EMPLOYEE WORKSPACE
                        </p>

                        <h1>Tape Cutting</h1>

                        <p>
                            Record tape cutting and update remaining roll length.
                        </p>
                    </div>

                    <a href="/employee" className="refresh-button">
                        ← Back to Inventory
                    </a>
                </header>

                <section className="cutting-section">

                    <div className="cutting-heading">
                        <Scissors size={25} />

                        <div>
                            <h2>Cut Tape from Roll</h2>
                            <p>
                                Select a product and available roll to record
                                a cutting operation.
                            </p>
                        </div>
                    </div>

                    {loading ? (
                        <p>Loading products and rolls...</p>
                    ) : (
                        <form
                            className="cutting-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="form-group">
                                <label>Select Product *</label>

                                <select
                                    value={selectedProduct}
                                    onChange={handleProductChange}
                                    required
                                >
                                    <option value="">
                                        Choose a tape product
                                    </option>

                                    {products.map(product => (
                                        <option
                                            key={product._id}
                                            value={product._id}
                                        >
                                            {product.productName} ({product.sku})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Select Available Roll *</label>

                                <select
                                    value={selectedRoll}
                                    onChange={(e) => {
                                        setSelectedRoll(e.target.value);
                                        setCuttingLength("");
                                        setSuccess("");
                                        setError("");
                                    }}
                                    disabled={!selectedProduct}
                                    required
                                >
                                    <option value="">
                                        Choose an available roll
                                    </option>

                                    {productRolls.map(roll => (
                                        <option
                                            key={roll._id}
                                            value={roll._id}
                                        >
                                            {roll.rollNumber} — {roll.remainingLength} m remaining
                                        </option>
                                    ))}
                                </select>

                                {selectedProduct && productRolls.length === 0 && (
                                    <small>
                                        No available rolls for this product.
                                    </small>
                                )}
                            </div>

                            {currentRoll && (
                                <div className="roll-info-card">
                                    <Ruler size={23} />

                                    <div>
                                        <p>Current Remaining Length</p>
                                        <h2>
                                            {currentRoll.remainingLength} m
                                        </h2>
                                    </div>
                                </div>
                            )}

                            <div className="form-group">
                                <label>Cutting Length (Metres) *</label>

                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    max={currentRoll?.remainingLength || undefined}
                                    value={cuttingLength}
                                    onChange={(e) => {
                                        setCuttingLength(e.target.value);
                                        setSuccess("");
                                        setError("");
                                    }}
                                    placeholder="Enter cutting length"
                                    disabled={!selectedRoll}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>Employee Name</label>

                                <input
                                    type="text"
                                    value={performedBy}
                                    onChange={(e) =>
                                        setPerformedBy(e.target.value)
                                    }
                                    placeholder="Enter employee name"
                                />
                            </div>

                            {currentRoll && Number(cuttingLength) > 0 &&
                                Number(cuttingLength) <= currentRoll.remainingLength && (
                                    <div className="remaining-preview">
                                        Remaining after cutting:
                                        <strong>
                                            {" "}
                                            {(currentRoll.remainingLength -
                                                Number(cuttingLength)).toFixed(2)} m
                                        </strong>
                                    </div>
                                )}

                            {success && (
                                <div className="success-message">
                                    <CheckCircle size={20} />
                                    {success}
                                </div>
                            )}

                            {error && (
                                <div className="error-message">
                                    <AlertCircle size={20} />
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="primary-button submit-button"
                                disabled={submitting || loading}
                            >
                                <Scissors size={18} />
                                {submitting ? "Processing..." : "Confirm Tape Cutting"}
                            </button>

                        </form>
                    )}

                </section>

            </main>

        </div>
    );
}

export default TapeCutting;