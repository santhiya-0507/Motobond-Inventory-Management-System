import { useState } from "react";
import { Send, CheckCircle, MessageSquare } from "lucide-react";
import API from "../services/api";

function Enquiry() {
    const [formData, setFormData] = useState({
        customerName: "",
        companyName: "",
        email: "",
        phone: "",
        productInterested: "",
        message: ""
    });

    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState("");
    const [error, setError] = useState("");

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setLoading(true);
        setSuccess("");
        setError("");

        try {
            const response = await API.post("/enquiries", formData);

            if (response.data.success) {
                setSuccess("Your enquiry has been submitted successfully!");

                setFormData({
                    customerName: "",
                    companyName: "",
                    email: "",
                    phone: "",
                    productInterested: "",
                    message: ""
                });
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to submit your enquiry. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="enquiry-page">

            <div className="enquiry-heading">
                <MessageSquare size={38} />
                <p className="eyebrow">GET IN TOUCH</p>
                <h1>Send Us an Enquiry</h1>
                <p>
                    Tell us about your requirements.
                    Our team will get in touch with you.
                </p>
            </div>

            <form className="enquiry-form" onSubmit={handleSubmit}>

                <div className="form-group">
                    <label>Customer Name *</label>
                    <input
                        type="text"
                        name="customerName"
                        value={formData.customerName}
                        onChange={handleChange}
                        placeholder="Enter your name"
                        required
                    />
                </div>

                <div className="form-group">
                    <label>Company Name *</label>
                    <input
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        placeholder="Enter your company name"
                        required
                    />
                </div>

                <div className="form-row">

                    <div className="form-group">
                        <label>Email Address *</label>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="example@email.com"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Phone Number *</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            placeholder="Enter phone number"
                            required
                            pattern="(?:[0-9]|\+|\s|\(|\)|-){7,20}"
                            title="Please enter a valid phone number"
                        />
                    </div>

                </div>

                <div className="form-group">
                    <label>Product Interested In</label>
                    <select
                        name="productInterested"
                        value={formData.productInterested}
                        onChange={handleChange}
                    >
                        <option value="">Select a product</option>
                        <option value="BOPP Packing Tape">BOPP Packing Tape</option>
                        <option value="Masking Tape">Masking Tape</option>
                        <option value="Double Sided Tape">Double Sided Tape</option>
                        <option value="Industrial Specialty Tape">
                            Industrial Specialty Tape
                        </option>
                        <option value="Other">Other</option>
                    </select>
                </div>

                <div className="form-group">
                    <label>Your Message *</label>
                    <textarea
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder="Describe your requirements..."
                        rows="5"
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
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="primary-button submit-button"
                    disabled={loading}
                >
                    {loading ? "Submitting..." : "Submit Enquiry"}
                    <Send size={17} />
                </button>

            </form>

        </div>
    );
}

export default Enquiry;