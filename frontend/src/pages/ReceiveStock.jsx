import { useEffect, useState } from "react";
import {
    Package,
    LayoutDashboard,
    Scissors,
    History,
    ArrowLeft,
    CheckCircle,
    AlertCircle
} from "lucide-react";

import API from "../services/api";

function ReceiveStock() {

    const [products, setProducts] = useState([]);
    const [vendors, setVendors] = useState([]);

    const [formData, setFormData] = useState({
        product: "",
        numberOfRolls: "",
        lengthPerRoll: "",
        vendor: "",
        purchasePricePerMetre: "",
        invoiceNumber: "",
        performedBy: ""
    });

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    // Fetch products and vendors
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [productResponse, vendorResponse] =
                    await Promise.all([
                        API.get("/products"),
                        API.get("/vendors")
                    ]);

                setProducts(productResponse.data.products);
                setVendors(vendorResponse.data.vendors);

            } catch (err) {
                setError("Unable to load products and vendors.");
            } finally {
                setFetching(false);
            }
        };

        fetchData();
    }, []);

    // Handle form inputs
    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    // Submit stock receiving form
    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setSuccess("");
        setError("");

        try {
            const response = await API.post("/rolls/receive", {
                ...formData,
                numberOfRolls: Number(formData.numberOfRolls),
                lengthPerRoll: Number(formData.lengthPerRoll),
                purchasePricePerMetre: Number(
                    formData.purchasePricePerMetre
                ),
                performedBy: formData.performedBy.trim(),
                vendor: formData.vendor || undefined
            });

            if (response.data.success) {
                setSuccess(
                    `${response.data.count} rolls received successfully!`
                );

                setFormData({
                    product: "",
                    numberOfRolls: "",
                    lengthPerRoll: "",
                    vendor: "",
                    purchasePricePerMetre: "",
                    invoiceNumber: "",
                    performedBy: ""
                });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Failed to receive stock. Please try again."
            );
        } finally {
            setLoading(false);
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

                <a href="/employee/receive" className="sidebar-link active">
                    <Package size={19} />
                    Receive Stock
                </a>

                <a href="/employee/cut" className="sidebar-link">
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

                        <h1>Receive New Stock</h1>

                        <p>
                            Add incoming tape rolls to the inventory.
                        </p>
                    </div>

                    <a href="/employee" className="refresh-button">
                        <ArrowLeft size={17} />
                        Back to Inventory
                    </a>
                </header>

                {/* RECEIVE STOCK FORM */}
                <section className="receive-section">

                    <div className="receive-heading">
                        <Package size={25} />
                        <div>
                            <h2>Stock Receiving Details</h2>
                            <p>
                                Enter the details of the newly received stock.
                            </p>
                        </div>
                    </div>

                    {fetching ? (
                        <p>Loading products and vendors...</p>
                    ) : (
                        <form
                            className="receive-form"
                            onSubmit={handleSubmit}
                        >

                            <div className="form-group">
                                <label>Select Product *</label>

                                <select
                                    name="product"
                                    value={formData.product}
                                    onChange={handleChange}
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

                            <div className="form-row">

                                <div className="form-group">
                                    <label>Number of Rolls *</label>

                                    <input
                                        type="number"
                                        name="numberOfRolls"
                                        min="1"
                                        step="1"
                                        value={formData.numberOfRolls}
                                        onChange={handleChange}
                                        placeholder="Enter number of rolls"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Length per Roll (Metres) *</label>

                                    <input
                                        type="number"
                                        name="lengthPerRoll"
                                        min="0.01"
                                        step="0.01"
                                        value={formData.lengthPerRoll}
                                        onChange={handleChange}
                                        placeholder="Enter length"
                                        required
                                    />
                                </div>

                            </div>

                            <div className="form-group">
                                <label>Select Vendor</label>

                                <select
                                    name="vendor"
                                    value={formData.vendor}
                                    onChange={handleChange}
                                >
                                    <option value="">
                                        Select a vendor (Optional)
                                    </option>

                                    {vendors.map(vendor => (
                                        <option
                                            key={vendor._id}
                                            value={vendor._id}
                                        >
                                            {vendor.vendorName}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-row">

                                <div className="form-group">
                                    <label>
                                        Purchase Price per Metre (₹) *
                                    </label>

                                    <input
                                        type="number"
                                        name="purchasePricePerMetre"
                                        min="0"
                                        step="0.01"
                                        value={formData.purchasePricePerMetre}
                                        onChange={handleChange}
                                        placeholder="Enter price"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Invoice Number</label>

                                    <input
                                        type="text"
                                        name="invoiceNumber"
                                        value={formData.invoiceNumber}
                                        onChange={handleChange}
                                        placeholder="Enter invoice number"
                                    />
                                </div>

                            </div>

                            {/* RECEIVED BY EMPLOYEE */}
                            <div className="form-group">
                                <label>Received By (Employee Name) *</label>

                                <input
                                    type="text"
                                    name="performedBy"
                                    value={formData.performedBy}
                                    onChange={handleChange}
                                    placeholder="Enter employee name"
                                    required
                                />
                            </div>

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
                                disabled={loading}
                            >
                                <Package size={18} />
                                {loading ? "Receiving Stock..." : "Receive Stock"}
                            </button>

                        </form>
                    )}

                </section>

            </main>

        </div>
    );
}

export default ReceiveStock;