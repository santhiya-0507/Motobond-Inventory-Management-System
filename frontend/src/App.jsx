import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Enquiry from "./pages/Enquiry";
import Employee from "./pages/Employee";
import ReceiveStock from "./pages/ReceiveStock";
import TapeCutting from "./pages/TapeCutting";
import StockHistory from "./pages/StockHistory";
import AdminDashboard from "./pages/AdminDashboard";
import ProductManagement from "./pages/ProductManagement";
import VendorManagement from "./pages/VendorManagement";
import AdminStockHistory from "./pages/AdminStockHistory";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Routes>

                {/* Public Website */}
                <Route path="/" element={<Home />} />
                <Route path="/enquiry" element={<Enquiry />} />

                {/* Employee Portal */}
                <Route path="/employee" element={<Employee />} />
                <Route path="/employee/receive" element={<ReceiveStock />} />
                <Route path="/employee/cut" element={<TapeCutting />} />
                <Route path="/employee/history" element={<StockHistory />} />

                {/* Admin Portal */}
                <Route path="/admin" element={<AdminDashboard />} />
                <Route path="/admin/products" element={<ProductManagement />} />
                <Route path="/admin/vendors" element={<VendorManagement />} />
                <Route path="/admin/history" element={<AdminStockHistory />} />

            </Routes>
        </BrowserRouter>
    );
}

export default App;