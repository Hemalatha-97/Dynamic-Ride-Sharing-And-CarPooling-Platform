// Mock Location Service to simulate API calls
const CITIES = {
    'Hyderabad': ['Gachibowli', 'Hitech City', 'Kukatpally', 'Secunderabad', 'Charminar', 'Jubilee Hills', 'Banjara Hills', 'Mehdipatnam', 'Uppal', 'LB Nagar'],
    'Mumbai': ['Andheri', 'Bandra', 'Dadar', 'Juhu', 'Goregaon', 'Borivali', 'Colaba', 'Powai', 'Chembur', 'Thane'],
    'Bangalore': ['Koramangala', 'Indiranagar', 'Whitefield', 'Electronic City', 'Jayanagar', 'Malleswaram', 'Hebbal', 'Yelahanka', 'Marathahalli', 'HSR Layout'],
    'Chennai': ['Adyar', 'Anna Nagar', 'T. Nagar', 'Velachery', 'Guindy', 'Mylapore', 'Tambaram', 'Chromepet', 'Porur', 'Vadapalani'],
    'Delhi': ['Connaught Place', 'Dwarka', 'Saket', 'Vasant Kunj', 'Karol Bagh', 'Lajpat Nagar', 'Hauz Khas', 'Rohini', 'Pitampura', 'Janakpuri']
};

export const locationService = {
    // Simulate fetching locations for a city
    getLocationsByCity: async (city) => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Case-insensitive search
                const cityKey = Object.keys(CITIES).find(c => c.toLowerCase() === city.toLowerCase());
                resolve(cityKey ? CITIES[cityKey] : []);
            }, 500); // Simulate network delay
        });
    },

    // Get list of supported cities
    getSupportedCities: async () => {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(Object.keys(CITIES));
            }, 300);
        });
    }
};
