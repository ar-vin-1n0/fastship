import { Api } from "./client";

const api = new Api({
    baseURL: import.meta.env.VITE_API_URL?.trim() || "http://localhost:8000",
    securityWorker: (token) => {
        if (token) {
            return {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            }
        }
        return {}
    }
})

export default api