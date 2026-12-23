import api from "./axios";

const API_URL = "/api/saved-places";

export const getSavedPlaces = async () => {
    const response = await api.get(API_URL);
    return response.data;
};

export const addSavedPlace = async (place) => {
    const response = await api.post(API_URL, place);
    return response.data;
};

export const deleteSavedPlace = async (id) => {
    await api.delete(`${API_URL}/${id}`);
};
