import axios from "axios";

const baseURL =
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? "http://localhost:5000/api" : undefined);

if (!baseURL) {
    throw new Error("VITE_API_URL must be set for production.");
}

const API = axios.create({
    baseURL,
    headers: {
        "Content-Type": "application/json"
    }
});

export default API;