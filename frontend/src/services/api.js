import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:9595/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Only auto-logout if it's not a login request itself
        // This prevents a "glitchy" reload loop or disruptive redirect when wrong credentials are entered
        const isLoginRequest = error.config && error.config.url && error.config.url.includes('/auth/login');

        if (error.response && error.response.status === 401 && !isLoginRequest) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authService = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    registerPassenger: (data) => api.post('/auth/register/user', data),
    registerDriver: (data) => api.post('/auth/register/driver', data),
    getCurrentUser: () => api.get('/auth/profile'),
    getProfile: () => api.get('/auth/profile'),
    updateProfile: (data) => api.put('/user/profile', data),
    changePassword: (data) => api.post('/auth/change-password', data),
};

export const driverService = {
    getProfile: () => api.get('/driver/profile'),
    updateProfile: (data) => api.put('/driver/profile', data),
    uploadDocuments: (formData) => api.post('/driver/documents', formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
};

export const vehicleService = {
    addVehicle: (data) => api.post('/vehicles', null, { params: data }),
    uploadDocuments: (id, formData) => api.post(`/vehicles/${id}/documents`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    }),
    getMyVehicles: () => api.get('/vehicles'),
    deleteVehicle: (id) => api.delete(`/vehicles/${id}`),
};

export const paymentService = {
    confirmDemoPayment: (bookingId) => api.post(`/payments/demo/confirm?bookingId=${bookingId}`),
    createRazorpayOrder: (bookingId) => api.post(`/payments/razorpay/create-order?bookingId=${bookingId}`),
    verifyRazorpayPayment: (data) => api.post('/payments/razorpay/verify', data),
};

export const adminService = {
    getStats: () => api.get('/admin/stats'),
    getUsers: () => api.get('/admin/users'),
    updateUser: (id, role, data) => api.put(`/admin/users/${id}?role=${role}`, data),
    getPendingApprovals: () => api.get('/admin/approvals/pending'),
    getRecentActivity: () => api.get('/admin/activity'),
    approveRequest: (id, data) => api.post(`/admin/approve/${id}`, data),
};

export const rideService = {
    createRide: (data) => api.post('/rides', data),
    getDriverRides: () => api.get('/rides/driver'),
    getUpcomingRides: () => api.get('/rides/upcoming'),
    getCompletedRides: () => api.get('/rides/completed'),
    getCompletedDriverRides: () => api.get('/rides/driver/completed'),
    getDriverBookings: () => api.get('/rides/bookings/driver'),
    searchRides: (sourceCity, destinationCity) => api.get('/rides/search', {
        params: {
            source: sourceCity,
            destination: destinationCity
        }
    }),
    calculateFare: (sourceLat, sourceLng, destLat, destLng) =>
        api.get(`/rides/calculate-fare?sourceLat=${sourceLat}&sourceLng=${sourceLng}&destLat=${destLat}&destLng=${destLng}`),
    bookRide: (rideId, bookingData) => api.post(`/rides/${rideId}/book`, bookingData),
    getBookingHistory: () => api.get('/rides/bookings/history'),
    approveBooking: (bookingId) => api.patch(`/rides/bookings/${bookingId}/approve`),
    rejectBooking: (bookingId) => api.patch(`/rides/bookings/${bookingId}/reject`),
    cancelBooking: (bookingId) => api.delete(`/rides/bookings/${bookingId}/cancel`),
    cancelRide: (rideId) => api.delete(`/rides/${rideId}/cancel`),
    searchLocations: (query) => api.get('/locations/search', { params: { query } })
};

export default api;
