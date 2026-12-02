import { useEffect, useState } from "react";

import {
    LayoutDashboard,
    Package,
    Truck,
    History,
    RefreshCw,
    Ruler,
    IndianRupee,
    AlertTriangle,
    ArrowDownCircle,
    ArrowUpCircle,
    CircleX
} from "lucide-react";

import API from "../services/api";

function AdminDashboard() {

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/dashboard");

            if (response.data.success) {
                setDashboard(response.data.dashboard);
            }

        } catch (err) {
            console.error("Dashboard error:", err);
            setError("Unable to load dashboard. Please try again.");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        }).format(amount || 0);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // Reusable product table
    const renderProductTable = (products, type) => {

        if (!products || products.length === 0) {
            return (
                <p className="admin-empty-message">
                    {type === "low"
                        ? "No low-stock products found."
                        : "No out-of-stock products found."}
                </p>
            );
        }

        return (
            <div className="admin-table-wrapper">

                <table className="admin-table">

                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Available Metres</th>
                            <th>Minimum Stock</th>

                            {type === "low" && (
                                <th>Shortage</th>
                            )}
                        </tr>
                    </thead>

                    <tbody>
                        {products.map(item => (

                            <tr key={item.productId}>

                                <td>
                                    <strong>{item.productName}</strong>
                                </td>

                                <td>{item.sku}</td>

                                <td>
                                    {item.availableMetres} m
                                </td>

                                <td>
                                    {item.minimumStock} m
                                </td>

                                {type === "low" && (
                                    <td>
                                        <span className="shortage-badge">
                                            {item.shortage} m
                                        </span>
                                    </td>
                                )}

                            </tr>

                        ))}
                    </tbody>

                </table>

            </div>
        );
    };

    return (

        <div className="employee-layout">

            {/* ADMIN SIDEBAR */}

            <aside className="employee-sidebar">

                <div className="employee-brand">
                    <h2>MOTOBOND</h2>
                    <span>INDUSTRIES</span>
                </div>

                <p className="sidebar-label">
                    ADMINISTRATION
                </p>

                <a href="/admin" className="sidebar-link active">
                    <LayoutDashboard size={19} />
                    Dashboard
                </a>

                <a href="/admin/products" className="sidebar-link">
                    <Package size={19} />
                    Products
                </a>

                <a href="/admin/vendors" className="sidebar-link">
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

                        <h1>Dashboard Overview</h1>

                        <p>
                            Monitor inventory performance and stock movements.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchDashboard}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {loading ? (

                    <div className="inventory-message">
                        Loading dashboard information...
                    </div>

                ) : error ? (

                    <div className="inventory-error">
                        <AlertTriangle size={18} />
                        {error}
                    </div>

                ) : dashboard && (

                    <>

                        {/* DASHBOARD STATISTICS */}

                        <section className="admin-stat-grid">

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon blue">
                                    <Package size={22} />
                                </div>

                                <p>Total Products</p>
                                <h2>{dashboard.totalProducts}</h2>
                                <small>Active products</small>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon orange">
                                    <Truck size={22} />
                                </div>

                                <p>Available Rolls</p>
                                <h2>{dashboard.availableRolls}</h2>
                                <small>Usable inventory rolls</small>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon green">
                                    <Ruler size={22} />
                                </div>

                                <p>Available Metres</p>

                                <h2>
                                    {dashboard.totalAvailableMetres.toLocaleString("en-IN")} m
                                </h2>

                                <small>Total usable tape length</small>
                            </div>

                            <div className="admin-stat-card">
                                <div className="admin-stat-icon purple">
                                    <IndianRupee size={22} />
                                </div>

                                <p>Inventory Value</p>

                                <h2>
                                    {formatCurrency(dashboard.inventoryValue)}
                                </h2>

                                <small>Based on remaining stock</small>
                            </div>

                        </section>


                        {/* LOW STOCK PRODUCTS */}

                        <section className="admin-content-card">

                            <div className="admin-section-heading">

                                <div>
                                    <h2>
                                        <AlertTriangle size={19} />
                                        Low Stock Products
                                    </h2>

                                    <p>
                                        Products with stock at or below minimum stock level.
                                    </p>
                                </div>

                                <span className="low-stock-count">
                                    {dashboard.lowStockCount} Products
                                </span>

                            </div>

                            {renderProductTable(
                                dashboard.lowStockProducts,
                                "low"
                            )}

                        </section>


                        {/* OUT OF STOCK PRODUCTS */}

                        <section className="admin-content-card">

                            <div className="admin-section-heading">

                                <div>
                                    <h2>
                                        <CircleX size={19} />
                                        Out of Stock Products
                                    </h2>

                                    <p>
                                        Products with no usable inventory available.
                                    </p>
                                </div>

                                <span className="low-stock-count">
                                    {dashboard.outOfStockCount} Products
                                </span>

                            </div>

                            {renderProductTable(
                                dashboard.outOfStockProducts,
                                "out"
                            )}

                        </section>


                        {/* RECENT STOCK MOVEMENTS */}

                        <section className="admin-content-card">

                            <div className="admin-section-heading">

                                <div>
                                    <h2>Recent Stock Movements</h2>

                                    <p>
                                        Latest inventory receiving and consumption activities.
                                    </p>
                                </div>

                                <a
                                    href="/admin/history"
                                    className="view-all-link"
                                >
                                    View All →
                                </a>

                            </div>

                            <div className="admin-table-wrapper">

                                <table className="admin-table">

                                    <thead>
                                        <tr>
                                            <th>Transaction</th>
                                            <th>Product</th>
                                            <th>Roll Number</th>
                                            <th>Quantity</th>
                                            <th>Date & Time</th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {dashboard.recentMovements.length > 0 ? (

                                            dashboard.recentMovements.map(item => (

                                                <tr key={item._id}>

                                                    <td>
                                                        <span className={
                                                            item.transactionType === "received"
                                                                ? "transaction-badge received"
                                                                : item.transactionType === "consumed"
                                                                    ? "transaction-badge consumed"
                                                                    : "transaction-badge other"
                                                        }>

                                                            {item.transactionType === "received" ? (
                                                                <ArrowDownCircle size={14} />
                                                            ) : (
                                                                <ArrowUpCircle size={14} />
                                                            )}

                                                            {item.transactionType}

                                                        </span>
                                                    </td>

                                                    <td>
                                                        {item.product?.productName || "N/A"}
                                                    </td>

                                                    <td>
                                                        {item.roll?.rollNumber || "N/A"}
                                                    </td>

                                                    <td>
                                                        <strong>{item.length} m</strong>
                                                    </td>

                                                    <td>
                                                        {formatDate(item.createdAt)}
                                                    </td>

                                                </tr>

                                            ))

                                        ) : (

                                            <tr>
                                                <td
                                                    colSpan="5"
                                                    className="admin-empty-message"
                                                >
                                                    No stock movements found.
                                                </td>
                                            </tr>

                                        )}

                                    </tbody>

                                </table>

                            </div>

                        </section>

                    </>

                )}

            </main>

        </div>
    );
}

export default AdminDashboard;