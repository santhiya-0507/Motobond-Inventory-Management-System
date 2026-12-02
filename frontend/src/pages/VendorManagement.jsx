import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    Truck,
    History,
    Plus,
    Search,
    Edit,
    X,
    Save,
    Eye,
    AlertCircle,
    ArrowLeft
} from "lucide-react";

import API from "../services/api";

function VendorManagement() {
    const [vendors, setVendors] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [showPurchases, setShowPurchases] = useState(false);
    const [purchases, setPurchases] = useState([]);
    const [selectedVendor, setSelectedVendor] = useState("");

    const initialForm = {
        vendorName: "",
        contactPerson: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        state: ""
    };

    const [form, setForm] = useState(initialForm);

    // FETCH VENDORS
    const fetchVendors = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/vendors");

            setVendors(response.data.vendors || []);

        } catch (err) {
            console.error("Vendor fetch error:", err);
            setError("Unable to load vendors. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVendors();
    }, []);

    // SEARCH VENDORS
    const filteredVendors = vendors.filter((vendor) => {
        const keyword = search.toLowerCase();

        return (
            vendor.vendorName?.toLowerCase().includes(keyword) ||
            vendor.contactPerson?.toLowerCase().includes(keyword) ||
            vendor.email?.toLowerCase().includes(keyword) ||
            vendor.city?.toLowerCase().includes(keyword)
        );
    });

    // HANDLE INPUT CHANGE
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm({
            ...form,
            [name]: value
        });
    };

    // OPEN ADD FORM
    const handleAdd = () => {
        setForm(initialForm);
        setEditingId(null);
        setError("");
        setMessage("");
        setShowForm(true);
        setShowPurchases(false);
    };

    // OPEN EDIT FORM
    const handleEdit = (vendor) => {
        setForm({
            vendorName: vendor.vendorName || "",
            contactPerson: vendor.contactPerson || "",
            email: vendor.email || "",
            phone: vendor.phone || "",
            address: vendor.address || "",
            city: vendor.city || "",
            state: vendor.state || ""
        });

        setEditingId(vendor._id);
        setError("");
        setMessage("");
        setShowForm(true);
        setShowPurchases(false);
    };

    // SAVE VENDOR
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            if (editingId) {
                await API.put(`/vendors/${editingId}`, form);
                setMessage("Vendor updated successfully.");
            } else {
                await API.post("/vendors", form);
                setMessage("Vendor added successfully.");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchVendors();

        } catch (err) {
            console.error("Vendor save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save vendor. Please check the details."
            );
        }
    };

    // DEACTIVATE VENDOR
    const handleDeactivate = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${name}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            await API.patch(`/vendors/${id}/deactivate`);

            setMessage("Vendor deactivated successfully.");
            await fetchVendors();

        } catch (err) {
            console.error("Vendor deactivate error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to deactivate vendor."
            );
        }
    };

    // VIEW PURCHASE HISTORY
    const handlePurchases = async (vendor) => {
        try {
            setError("");
            setMessage("");
            setLoading(true);

            const response = await API.get(
                `/vendors/${vendor._id}/purchases`
            );

            setPurchases(response.data.purchases || []);
            setSelectedVendor(vendor.vendorName);
            setShowPurchases(true);
            setShowForm(false);

        } catch (err) {
            console.error("Purchase history error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load purchase history."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (date) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    return (
        <div className="employee-layout">

            {/* ADMIN SIDEBAR */}
            <aside className="employee-sidebar">

                <div className="employee-brand">
                    <h2>MOTOBOND</h2>
                    <span>INDUSTRIES</span>
                </div>

                <p className="sidebar-label">ADMINISTRATION</p>

                <a href="/admin" className="sidebar-link">
                    <LayoutDashboard size={19} />
                    Dashboard
                </a>

                <a href="/admin/products" className="sidebar-link">
                    <Package size={19} />
                    Products
                </a>

                <a href="/admin/vendors" className="sidebar-link active">
                    <Truck size={19} />
                    Vendors
                </a>

                <a href="/admin/history" className="sidebar-link">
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
                            ADMINISTRATOR WORKSPACE
                        </p>

                        <h1>Vendor Management</h1>

                        <p>
                            Manage suppliers and monitor their purchase history.
                        </p>
                    </div>

                    <button
                        className="add-product-button"
                        onClick={handleAdd}
                    >
                        <Plus size={18} />
                        Add Vendor
                    </button>

                </header>

                {/* MESSAGES */}
                {error && (
                    <div className="product-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {message && (
                    <div className="product-success">
                        {message}
                    </div>
                )}

                {/* ADD / EDIT VENDOR FORM */}
                {showForm && (

                    <section className="product-form-card">

                        <div className="product-form-heading">

                            <h2>
                                {editingId ? "Edit Vendor" : "Add New Vendor"}
                            </h2>

                            <button
                                className="product-close-button"
                                onClick={() => setShowForm(false)}
                            >
                                <X size={20} />
                            </button>

                        </div>

                        <form onSubmit={handleSubmit}>

                            <div className="product-form-grid">

                                <div className="form-group">
                                    <label>Vendor Name *</label>
                                    <input
                                        name="vendorName"
                                        value={form.vendorName}
                                        onChange={handleChange}
                                        placeholder="Enter vendor name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Contact Person *</label>
                                    <input
                                        name="contactPerson"
                                        value={form.contactPerson}
                                        onChange={handleChange}
                                        placeholder="Enter contact person"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="example@email.com"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Phone *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="Enter phone number"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Address *</label>
                                    <input
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        placeholder="Enter address"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>City *</label>
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        placeholder="Enter city"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>State *</label>
                                    <input
                                        name="state"
                                        value={form.state}
                                        onChange={handleChange}
                                        placeholder="Enter state"
                                        required
                                    />
                                </div>

                            </div>

                            <div className="product-form-actions">

                                <button
                                    type="button"
                                    className="product-cancel-button"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="add-product-button"
                                >
                                    <Save size={17} />
                                    {editingId ? "Update Vendor" : "Save Vendor"}
                                </button>

                            </div>

                        </form>

                    </section>
                )}

                {/* VENDOR LIST */}
                {!showPurchases && (

                    <section className="admin-content-card product-list-card">

                        <div className="product-list-heading">

                            <div>
                                <h2>All Vendors</h2>

                                <p>
                                    {vendors.length} active vendors available
                                </p>
                            </div>

                            <div className="product-search">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search vendor, contact or city..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                        </div>

                        {loading ? (

                            <div className="inventory-message">
                                Loading vendors...
                            </div>

                        ) : (

                            <div className="admin-table-wrapper">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Vendor Name</th>
                                            <th>Contact Person</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                            <th>City</th>
                                            <th>State</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {filteredVendors.length > 0 ? (

                                            filteredVendors.map((vendor) => (

                                                <tr key={vendor._id}>

                                                    <td>
                                                        <strong>{vendor.vendorName}</strong>
                                                    </td>

                                                    <td>{vendor.contactPerson}</td>

                                                    <td>{vendor.email}</td>

                                                    <td>{vendor.phone}</td>

                                                    <td>{vendor.city}</td>

                                                    <td>{vendor.state}</td>

                                                    <td>
                                                        <div className="product-action-buttons">

                                                            <button
                                                                className="product-edit-button"
                                                                title="Edit Vendor"
                                                                onClick={() => handleEdit(vendor)}
                                                            >
                                                                <Edit size={16} />
                                                            </button>

                                                            <button
                                                                className="vendor-history-button"
                                                                title="Purchase History"
                                                                onClick={() => handlePurchases(vendor)}
                                                            >
                                                                <Eye size={16} />
                                                            </button>

                                                            <button
                                                                className="product-deactivate-button"
                                                                title="Deactivate Vendor"
                                                                onClick={() =>
                                                                    handleDeactivate(
                                                                        vendor._id,
                                                                        vendor.vendorName
                                                                    )
                                                                }
                                                            >
                                                                <X size={16} />
                                                            </button>

                                                        </div>
                                                    </td>

                                                </tr>

                                            ))

                                        ) : (

                                            <tr>
                                                <td
                                                    colSpan="7"
                                                    className="admin-empty-message"
                                                >
                                                    No vendors found.
                                                </td>
                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        )}

                    </section>
                )}

                {/* PURCHASE HISTORY */}
                {showPurchases && (

                    <section className="admin-content-card product-list-card">

                        <div className="product-list-heading">

                            <div>
                                <h2>Purchase History</h2>
                                <p>{selectedVendor}</p>
                            </div>

                            <button
                                className="product-cancel-button"
                                onClick={() => setShowPurchases(false)}
                            >
                                <ArrowLeft size={16} />
                                Back to Vendors
                            </button>

                        </div>

                        <div className="admin-table-wrapper">

                            <table className="admin-table">

                                <thead>
                                    <tr>
                                        <th>Roll Number</th>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Initial Length</th>
                                        <th>Purchase Price / m</th>
                                        <th>Invoice Number</th>
                                        <th>Purchase Date</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {purchases.length > 0 ? (

                                        purchases.map((purchase) => (

                                            <tr key={purchase._id}>

                                                <td>
                                                    <strong>{purchase.rollNumber}</strong>
                                                </td>

                                                <td>
                                                    {purchase.product?.productName || "N/A"}
                                                </td>

                                                <td>
                                                    {purchase.product?.sku || "N/A"}
                                                </td>

                                                <td>{purchase.initialLength} m</td>

                                                <td>₹{purchase.purchasePricePerMetre}</td>

                                                <td>{purchase.invoiceNumber || "N/A"}</td>

                                                <td>{formatDate(purchase.purchaseDate)}</td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td
                                                colSpan="7"
                                                className="admin-empty-message"
                                            >
                                                No purchase history found for this vendor.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    </section>
                )}

            </main>

        </div>
    );
}

export default VendorManagement;