import { useEffect, useState } from "react";
import {
    LayoutDashboard,
    Package,
    Truck,
    History,
    Search,
    RefreshCw,
    ArrowDownCircle,
    ArrowUpCircle,
    AlertCircle,
    X
} from "lucide-react";

import API from "../services/api";

function AdminStockHistory() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [type, setType] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // FETCH TRANSACTIONS
    const fetchTransactions = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {};

            if (type) params.type = type;
            if (startDate) params.startDate = startDate;
            if (endDate) params.endDate = endDate;

            const response = await API.get("/transactions", { params });

            setTransactions(response.data.transactions || []);

        } catch (err) {
            console.error("Transaction fetch error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load stock history."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [type, startDate, endDate]);

    // SEARCH TRANSACTIONS
    const filteredTransactions = transactions.filter((item) => {
        const keyword = search.toLowerCase();

        return (
            item.product?.productName?.toLowerCase().includes(keyword) ||
            item.product?.sku?.toLowerCase().includes(keyword) ||
            item.roll?.rollNumber?.toLowerCase().includes(keyword) ||
            item.transactionType?.toLowerCase().includes(keyword) ||
            item.vendor?.vendorName?.toLowerCase().includes(keyword)
        );
    });

    // FORMAT DATE
    const formatDate = (date) => {
        return new Date(date).toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    // SUMMARY COUNTS
    const receivedCount = transactions.filter(
        item => item.transactionType === "received"
    ).length;

    const consumedCount = transactions.filter(
        item => item.transactionType === "consumed"
    ).length;

    const totalReceived = transactions
        .filter(item => item.transactionType === "received")
        .reduce((total, item) => total + Number(item.length || 0), 0);

    const totalConsumed = transactions
        .filter(item => item.transactionType === "consumed")
        .reduce((total, item) => total + Number(item.length || 0), 0);

    // RESET FILTERS
    const resetFilters = () => {
        setSearch("");
        setType("");
        setStartDate("");
        setEndDate("");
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

                <a href="/admin/vendors" className="sidebar-link">
                    <Truck size={19} />
                    Vendors
                </a>

                <a href="/admin/history" className="sidebar-link active">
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

                        <h1>Stock History</h1>

                        <p>
                            Monitor all inventory receiving and consumption activities.
                        </p>
                    </div>

                    <button
                        className="refresh-button"
                        onClick={fetchTransactions}
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>

                </header>

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="product-error">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {/* SUMMARY CARDS */}
                <section className="history-summary-grid">

                    <div className="history-summary-card">
                        <p>Total Transactions</p>
                        <h2>{transactions.length}</h2>
                    </div>

                    <div className="history-summary-card">
                        <p>Stock Received</p>
                        <h2>{receivedCount}</h2>
                        <small>{totalReceived} metres</small>
                    </div>

                    <div className="history-summary-card">
                        <p>Stock Consumed</p>
                        <h2>{consumedCount}</h2>
                        <small>{totalConsumed} metres</small>
                    </div>

                </section>

                {/* FILTERS */}
                <section className="admin-content-card history-filter-card">

                    <div className="history-filter-heading">
                        <h2>Filter Transactions</h2>

                        <button
                            className="history-reset-button"
                            onClick={resetFilters}
                        >
                            <X size={15} />
                            Clear Filters
                        </button>
                    </div>

                    <div className="history-filter-grid">

                        <div className="product-search">
                            <Search size={18} />

                            <input
                                type="text"
                                placeholder="Search product, SKU, roll or vendor..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                        >
                            <option value="">All Transactions</option>
                            <option value="received">Stock Received</option>
                            <option value="consumed">Stock Consumed</option>
                            <option value="damaged">Damaged</option>
                            <option value="adjusted">Adjusted</option>
                        </select>

                        <div className="history-date-filter">
                            <label>From</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                            />
                        </div>

                        <div className="history-date-filter">
                            <label>To</label>
                            <input
                                type="date"
                                value={endDate}
                                min={startDate || undefined}
                                onChange={(e) => setEndDate(e.target.value)}
                            />
                        </div>

                    </div>

                </section>

                {/* TRANSACTION TABLE */}
                <section className="admin-content-card product-list-card">

                    <div className="product-list-heading">

                        <div>
                            <h2>All Stock Movements</h2>

                            <p>
                                {filteredTransactions.length} transactions found
                            </p>
                        </div>

                    </div>

                    {loading ? (

                        <div className="inventory-message">
                            Loading stock history...
                        </div>

                    ) : (

                        <div className="admin-table-wrapper">

                            <table className="admin-table">

                                <thead>
                                    <tr>
                                        <th>Transaction</th>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Roll Number</th>
                                        <th>Quantity</th>
                                        <th>Vendor</th>
                                        <th>Date & Time</th>
                                        <th>Details</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredTransactions.length > 0 ? (

                                        filteredTransactions.map((item) => (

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
                                                    <strong>
                                                        {item.product?.productName || "N/A"}
                                                    </strong>
                                                </td>

                                                <td>
                                                    {item.product?.sku || "N/A"}
                                                </td>

                                                <td>
                                                    {item.roll?.rollNumber || "N/A"}
                                                </td>

                                                <td>
                                                    <strong>{item.length} m</strong>
                                                </td>

                                                <td>
                                                    {item.vendor?.vendorName || "—"}
                                                </td>

                                                <td>
                                                    {formatDate(item.createdAt)}
                                                </td>

                                                <td>
                                                    <button
                                                        className="history-view-button"
                                                        onClick={() => setSelectedTransaction(item)}
                                                    >
                                                        View
                                                    </button>
                                                </td>

                                            </tr>

                                        ))

                                    ) : (

                                        <tr>
                                            <td
                                                colSpan="8"
                                                className="admin-empty-message"
                                            >
                                                No transactions found.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

                {/* TRANSACTION DETAILS */}
                {selectedTransaction && (

                    <div className="history-modal-overlay">

                        <div className="history-modal">

                            <div className="history-modal-heading">

                                <h2>Transaction Details</h2>

                                <button
                                    onClick={() => setSelectedTransaction(null)}
                                >
                                    <X size={20} />
                                </button>

                            </div>

                            <div className="history-detail-list">

                                <p>
                                    <strong>Transaction Type:</strong>
                                    {selectedTransaction.transactionType}
                                </p>

                                <p>
                                    <strong>Product:</strong>
                                    {selectedTransaction.product?.productName || "N/A"}
                                </p>

                                <p>
                                    <strong>SKU:</strong>
                                    {selectedTransaction.product?.sku || "N/A"}
                                </p>

                                <p>
                                    <strong>Roll Number:</strong>
                                    {selectedTransaction.roll?.rollNumber || "N/A"}
                                </p>

                                <p>
                                    <strong>Quantity:</strong>
                                    {selectedTransaction.length} metres
                                </p>

                                <p>
                                    <strong>Vendor:</strong>
                                    {selectedTransaction.vendor?.vendorName || "N/A"}
                                </p>

                                <p>
                                    <strong>Performed By:</strong>
                                    {selectedTransaction.performedBy || "N/A"}
                                </p>

                                <p>
                                    <strong>Notes:</strong>
                                    {selectedTransaction.notes || "No additional notes"}
                                </p>

                                <p>
                                    <strong>Date:</strong>
                                    {formatDate(selectedTransaction.createdAt)}
                                </p>

                            </div>

                        </div>

                    </div>

                )}

            </main>

        </div>
    );
}

export default AdminStockHistory;