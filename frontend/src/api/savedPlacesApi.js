import axios from "axios";

const API_URL = "http://localhost:8080/api/saved-places";

const getConfig = () => ({
    headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
});

export const getSavedPlaces = async () => {
    const response = await axios.get(API_URL, getConfig());
    return response.data;
};

export const addSavedPlace = async (place) => {
    const response = await axios.post(API_URL, place, getConfig());
    return response.data;
};

export const deleteSavedPlace = async (id) => {
    await axios.delete(`${API_URL}/${id}`, getConfig());
};
