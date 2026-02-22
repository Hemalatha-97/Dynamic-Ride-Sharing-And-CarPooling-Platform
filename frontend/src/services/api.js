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
    getCurrentUser: () => api.get('/user/profile'),
    getProfile: () => api.get('/user/profile'), // Correction: singular /user/profile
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
    searchRides: (sourceCity, destinationCity) => api.get(`/rides/search?source=${sourceCity}&destination=${destinationCity}`),
    calculateFare: (sourceLat, sourceLng, destLat, destLng) =>
        api.get(`/rides/calculate-fare?sourceLat=${sourceLat}&sourceLng=${sourceLng}&destLat=${destLat}&destLng=${destLng}`),
    bookRide: (rideId, seats) => api.post(`/rides/${rideId}/book?seats=${seats}`),
    searchLocations: (query) => api.get('/locations/search', { params: { query } })
};

export default api;
