import api from "./axios";

export const getWalletBalance = async () => {
    const response = await api.get("/api/wallet/balance");
    return response.data;
};

export const addMoney = async (amount) => {
    const response = await api.post("/api/wallet/add", { amount });
    return response.data;
};
