import api from "./axios";

const API_URL = "/api/saved-places";

export const getSavedPlaces = async () => {
    const response = await api.get(API_URL);
    return response.data;
};
