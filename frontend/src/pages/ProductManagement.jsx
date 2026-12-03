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
    ArrowLeft,
    AlertCircle
} from "lucide-react";

import API from "../services/api";

function ProductManagement() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const initialForm = {
        productName: "",
        sku: "",
        category: "",
        tapeType: "",
        width: "",
        thickness: "",
        brand: "",
        manufacturer: "",
        standardRollLength: "",
        purchasePrice: "",
        sellingPrice: "",
        minimumStock: ""
    };

    const [form, setForm] = useState(initialForm);

    // FETCH PRODUCTS
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await API.get("/products");

            setProducts(response.data.products || []);
        } catch (err) {
            console.error("Product fetch error:", err);
            setError("Unable to load products. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const productCategories = [...new Set(
        products.map((product) => product.category).filter(Boolean)
    )].sort((first, second) => first.localeCompare(second));
    const selectedCategory = productCategories.includes(search) ? search : "";

    // SEARCH PRODUCTS
    const filteredProducts = products.filter((product) => {
        if (selectedCategory) {
            return product.category === selectedCategory;
        }

        const keyword = search.toLowerCase();

        return (
            product.productName?.toLowerCase().includes(keyword) ||
            product.sku?.toLowerCase().includes(keyword) ||
            product.category?.toLowerCase().includes(keyword)
        );
    });

    // FORM INPUT CHANGE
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
        setMessage("");
        setShowForm(true);
    };

    // OPEN EDIT FORM
    const handleEdit = (product) => {
        setForm({
            productName: product.productName || "",
            sku: product.sku || "",
            category: product.category || "",
            tapeType: product.tapeType || "",
            width: product.width ?? "",
            thickness: product.thickness ?? "",
            brand: product.brand || "",
            manufacturer: product.manufacturer || "",
            standardRollLength: product.standardRollLength ?? "",
            purchasePrice: product.purchasePrice ?? "",
            sellingPrice: product.sellingPrice ?? "",
            minimumStock: product.minimumStock ?? ""
        });

        setEditingId(product._id);
        setMessage("");
        setShowForm(true);
    };

    // SAVE PRODUCT
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            const productData = {
                ...form,
                width: Number(form.width),
                thickness: Number(form.thickness),
                standardRollLength: Number(form.standardRollLength),
                purchasePrice: Number(form.purchasePrice),
                sellingPrice: Number(form.sellingPrice),
                minimumStock: Number(form.minimumStock)
            };

            if (editingId) {
                await API.put(`/products/${editingId}`, productData);
                setMessage("Product updated successfully.");
            } else {
                await API.post("/products", productData);
                setMessage("Product added successfully.");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchProducts();

        } catch (err) {
            console.error("Product save error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to save product. Please check the details."
            );
        }
    };

    // DEACTIVATE PRODUCT
    const handleDeactivate = async (id, name) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${name}?`
        );

        if (!confirmed) return;

        try {
            await API.patch(`/products/${id}/deactivate`);

            setMessage("Product deactivated successfully.");
            await fetchProducts();

        } catch (err) {
            console.error("Product deactivate error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to deactivate product."
            );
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

                <p className="sidebar-label">ADMINISTRATION</p>

                <a href="/admin" className="sidebar-link">
                    <LayoutDashboard size={19} />
                    Dashboard
                </a>

                <a href="/admin/products" className="sidebar-link active">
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

                        <h1>Product Management</h1>

                        <p>
                            Manage your industrial adhesive tape products.
                        </p>
                    </div>

                    <button
                        className="add-product-button"
                        onClick={handleAdd}
                    >
                        <Plus size={18} />
                        Add Product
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

                {/* ADD / EDIT FORM */}
                {showForm && (

                    <section className="product-form-card">

                        <div className="product-form-heading">
                            <h2>
                                {editingId ? "Edit Product" : "Add New Product"}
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
                                    <label>Product Name *</label>
                                    <input
                                        name="productName"
                                        value={form.productName}
                                        onChange={handleChange}
                                        placeholder="Enter product name"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>SKU *</label>
                                    <input
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleChange}
                                        placeholder="Example: MB-TAPE-002"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Category *</label>
                                    <input
                                        name="category"
                                        value={form.category}
                                        onChange={handleChange}
                                        placeholder="Example: Packaging"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Tape Type *</label>
                                    <input
                                        name="tapeType"
                                        value={form.tapeType}
                                        onChange={handleChange}
                                        placeholder="Example: BOPP"
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Width (mm) *</label>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        name="width"
                                        value={form.width}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Thickness (microns) *</label>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        name="thickness"
                                        value={form.thickness}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Brand *</label>
                                    <input
                                        name="brand"
                                        value={form.brand}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Manufacturer *</label>
                                    <input
                                        name="manufacturer"
                                        value={form.manufacturer}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Standard Roll Length (m) *</label>
                                    <input
                                        type="number"
                                        min="0.01"
                                        step="any"
                                        name="standardRollLength"
                                        value={form.standardRollLength}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Purchase Price (₹/m) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        name="purchasePrice"
                                        value={form.purchasePrice}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Selling Price (₹/m) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        name="sellingPrice"
                                        value={form.sellingPrice}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Minimum Stock (m) *</label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="any"
                                        name="minimumStock"
                                        value={form.minimumStock}
                                        onChange={handleChange}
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
                                    {editingId ? "Update Product" : "Save Product"}
                                </button>

                            </div>

                        </form>

                    </section>
                )}

                {/* PRODUCT LIST */}
                <section className="admin-content-card product-list-card">

                    <div className="product-list-heading">

                        <div>
                            <h2>All Products</h2>
                            <p>
                                {products.length} active products available
                            </p>
                        </div>

                        <div className="product-list-controls">
                            <div className="product-search">
                                <Search size={18} />

                                <input
                                    type="text"
                                    placeholder="Search by name, SKU or category..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>

                            <select
                                aria-label="Filter products by category"
                                value={selectedCategory}
                                onChange={(e) => setSearch(e.target.value)}
                            >
                                <option value="">All categories</option>
                                {productCategories.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                    </div>

                    {loading ? (

                        <div className="inventory-message">
                            Loading products...
                        </div>

                    ) : (

                        <div className="admin-table-wrapper">

                            <table className="admin-table">

                                <thead>
                                    <tr>
                                        <th>Product Name</th>
                                        <th>SKU</th>
                                        <th>Category</th>
                                        <th>Tape Type</th>
                                        <th>Width</th>
                                        <th>Purchase Price</th>
                                        <th>Selling Price</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {filteredProducts.length > 0 ? (

                                        filteredProducts.map((product) => (

                                            <tr key={product._id}>

                                                <td>
                                                    <strong>{product.productName}</strong>
                                                </td>

                                                <td>{product.sku}</td>

                                                <td>{product.category}</td>

                                                <td>{product.tapeType}</td>

                                                <td>{product.width} mm</td>

                                                <td>₹{product.purchasePrice}</td>

                                                <td>₹{product.sellingPrice}</td>

                                                <td>
                                                    <div className="product-action-buttons">

                                                        <button
                                                            className="product-edit-button"
                                                            title="Edit Product"
                                                            onClick={() => handleEdit(product)}
                                                        >
                                                            <Edit size={16} />
                                                        </button>

                                                        <button
                                                            className="product-deactivate-button"
                                                            title="Deactivate Product"
                                                            onClick={() =>
                                                                handleDeactivate(
                                                                    product._id,
                                                                    product.productName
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
                                                colSpan="8"
                                                className="admin-empty-message"
                                            >
                                                No products found.
                                            </td>
                                        </tr>

                                    )}

                                </tbody>

                            </table>

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default ProductManagement;