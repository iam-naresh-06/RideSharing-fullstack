import api from "./axios";

export const submitUserRating = async (rideId, ratingData) => {
    const response = await api.post(`/ratings/user/${rideId}`, ratingData);
    return response.data;
};

export const submitDriverRating = async (rideId, ratingData) => {
    const response = await api.post(`/ratings/driver/${rideId}`, ratingData);
    return response.data;
};

export const getUserRatings = async (userId) => {
    const response = await api.get(`/ratings/user/${userId}`);
    return response.data;
};

export const getDriverRatings = async (driverId) => {
    const response = await api.get(`/ratings/driver/${driverId}`);
    return response.data;
};

export const checkRideRatingStatus = async (rideId) => {
    const response = await api.get(`/ratings/ride/${rideId}/check`);
    return response.data;
};
