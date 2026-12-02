import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    Scissors,
    History,
    Search,
    RefreshCw,
    Boxes,
    Ruler,
    AlertCircle
} from "lucide-react";

import API from "../services/api";

function Employee() {
    const [rolls, setRolls] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchInventory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/rolls");

            if (response.data.success) {
                setRolls(response.data.rolls);
            }
        } catch (err) {
            setError("Unable to load inventory. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const availableRolls = rolls.filter(
        roll => roll.status === "available" && roll.remainingLength > 0
    );

    const totalMetres = availableRolls.reduce(
        (total, roll) => total + roll.remainingLength,
        0
    );

    const filteredRolls = availableRolls.filter(roll => {
        const productName = roll.product?.productName || "";
        const sku = roll.product?.sku || "";
        const rollNumber = roll.rollNumber || "";

        return (
            productName.toLowerCase().includes(search.toLowerCase()) ||
            sku.toLowerCase().includes(search.toLowerCase()) ||
            rollNumber.toLowerCase().includes(search.toLowerCase())
        );
    });

    return (
        <div className="employee-layout">

            {/* SIDEBAR */}
            <aside className="employee-sidebar">

                <div className="employee-brand">
                    <h2>MOTOBOND</h2>
                    <span>INDUSTRIES</span>
                </div>

                <p className="sidebar-label">WORKSPACE</p>

                <a href="/employee" className="sidebar-link active">
                    <LayoutDashboard size={19} />
                    Inventory Overview
                </a>

                <a href="/employee/receive" className="sidebar-link">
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
                        <p className="dashboard-label">EMPLOYEE WORKSPACE</p>
                        <h1>Inventory Overview</h1>
                        <p>Monitor available tape rolls and stock levels.</p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchInventory}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </header>

                {/* SUMMARY CARDS */}
                <section className="employee-stats">

                    <div className="employee-stat-card">
                        <div className="stat-icon">
                            <Boxes size={23} />
                        </div>

                        <p>Available Rolls</p>

                        <h2>
                            {loading ? "..." : availableRolls.length}
                        </h2>
                    </div>

                    <div className="employee-stat-card">
                        <div className="stat-icon orange">
                            <Ruler size={23} />
                        </div>

                        <p>Total Available Metres</p>

                        <h2>
                            {loading ? "..." : `${totalMetres} m`}
                        </h2>
                    </div>

                </section>

                {/* INVENTORY TABLE */}
                <section className="inventory-section">

                    <div className="inventory-heading">
                        <div>
                            <h2>Available Inventory</h2>
                            <p>View individual tape roll details.</p>
                        </div>

                        <div className="inventory-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search product, SKU or roll..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {loading ? (
                        <p className="inventory-message">
                            Loading inventory...
                        </p>
                    ) : error ? (
                        <p className="inventory-error">
                            <AlertCircle size={18} />
                            {error}
                        </p>
                    ) : (
                        <div className="inventory-table-wrapper">

                            <table className="inventory-table">

                                <thead>
                                    <tr>
                                        <th>Roll Number</th>
                                        <th>Product Name</th>
                                        <th>SKU</th>
                                        <th>Initial Length</th>
                                        <th>Remaining Length</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredRolls.length > 0 ? (
                                        filteredRolls.map(roll => (
                                            <tr key={roll._id}>
                                                <td>{roll.rollNumber}</td>

                                                <td>
                                                    {roll.product?.productName || "N/A"}
                                                </td>

                                                <td>
                                                    {roll.product?.sku || "N/A"}
                                                </td>

                                                <td>
                                                    {roll.initialLength} m
                                                </td>

                                                <td className="remaining-length">
                                                    {roll.remainingLength} m
                                                </td>

                                                <td>
                                                    <span className="status-badge">
                                                        Available
                                                    </span>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="empty-table">
                                                No inventory records found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                    {!loading && !error && (
                        <div className="table-footer">
                            Showing {filteredRolls.length} available rolls
                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}

export default Employee;