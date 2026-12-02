import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    Scissors,
    History,
    Search,
    RefreshCw,
    ArrowDownCircle,
    ArrowUpCircle,
    AlertCircle
} from "lucide-react";

import API from "../services/api";

function StockHistory() {
    const [transactions, setTransactions] = useState([]);
    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch stock history
    const fetchHistory = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/transactions");

            if (response.data.success) {
                setTransactions(response.data.transactions);
            }
        } catch (err) {
            setError("Unable to load stock history. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    // Filter transactions
    const filteredTransactions = transactions.filter(transaction => {
        const productName = transaction.product?.productName || "";
        const sku = transaction.product?.sku || "";
        const rollNumber = transaction.roll?.rollNumber || "";
        const employee = transaction.performedBy || "";

        const matchesSearch =
            productName.toLowerCase().includes(search.toLowerCase()) ||
            sku.toLowerCase().includes(search.toLowerCase()) ||
            rollNumber.toLowerCase().includes(search.toLowerCase()) ||
            employee.toLowerCase().includes(search.toLowerCase());

        const matchesType =
            !type || transaction.transactionType === type;

        return matchesSearch && matchesType;
    });

    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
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

                <a href="/employee/cut" className="sidebar-link">
                    <Scissors size={19} />
                    Tape Cutting
                </a>

                <a href="/employee/history" className="sidebar-link active">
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

                        <h1>Stock History</h1>

                        <p>
                            Track all stock receiving and consumption activities.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchHistory}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </header>

                {/* HISTORY SUMMARY */}
                <section className="history-summary">

                    <div className="history-stat-card">
                        <p>Total Transactions</p>
                        <h2>{loading ? "..." : transactions.length}</h2>
                    </div>

                    <div className="history-stat-card">
                        <p>Stock Received</p>
                        <h2>
                            {loading ? "..." :
                                transactions.filter(
                                    item => item.transactionType === "received"
                                ).length}
                        </h2>
                    </div>

                    <div className="history-stat-card">
                        <p>Stock Consumed</p>
                        <h2>
                            {loading ? "..." :
                                transactions.filter(
                                    item => item.transactionType === "consumed"
                                ).length}
                        </h2>
                    </div>

                </section>

                {/* HISTORY TABLE */}
                <section className="inventory-section">

                    <div className="inventory-heading">

                        <div>
                            <h2>Transaction Records</h2>
                            <p>Complete record of inventory movements.</p>
                        </div>

                        <div className="history-filters">

                            <div className="inventory-search">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search product or roll..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <select
                                className="history-type-filter"
                                value={type}
                                onChange={(e) => setType(e.target.value)}
                            >
                                <option value="">All Transactions</option>
                                <option value="received">Stock Received</option>
                                <option value="consumed">Stock Consumed</option>
                                <option value="damaged">Damaged</option>
                                <option value="adjusted">Adjusted</option>
                            </select>

                        </div>

                    </div>

                    {loading ? (
                        <p className="inventory-message">
                            Loading stock history...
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
                                        <th>Transaction</th>
                                        <th>Product</th>
                                        <th>Roll Number</th>
                                        <th>Quantity</th>
                                        <th>Employee</th>
                                        <th>Date & Time</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredTransactions.length > 0 ? (
                                        filteredTransactions.map(item => (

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
                                                            <ArrowDownCircle size={15} />
                                                        ) : (
                                                            <ArrowUpCircle size={15} />
                                                        )}

                                                        {item.transactionType}
                                                    </span>
                                                </td>

                                                <td>
                                                    <strong>
                                                        {item.product?.productName || "N/A"}
                                                    </strong>

                                                    <small className="history-sku">
                                                        {item.product?.sku || "N/A"}
                                                    </small>
                                                </td>

                                                <td>
                                                    {item.roll?.rollNumber || "N/A"}
                                                </td>

                                                <td className="history-length">
                                                    {item.length} m
                                                </td>

                                                <td>
                                                    {item.performedBy || "—"}
                                                </td>

                                                <td>
                                                    {formatDate(item.createdAt)}
                                                </td>

                                            </tr>

                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="empty-table">
                                                No transaction records found.
                                            </td>
                                        </tr>
                                    )}

                                </tbody>

                            </table>

                        </div>
                    )}

                    {!loading && !error && (
                        <div className="table-footer">
                            Showing {filteredTransactions.length} transactions
                        </div>
                    )}

                </section>

            </main>

        </div>
    );
}

export default StockHistory;