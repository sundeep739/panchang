/**
 * A city database for the location picker.
 *
 * Coordinates are city-centre values — good enough for sunrise/sunset to
 * within a minute or so, and the app lets you refine them with the
 * browser's geolocation or by entering a coordinate directly.
 */

export interface City {
  name: string
  state?: string
  country: string
  latitude: number
  longitude: number
  /** IANA timezone, where it differs from the country default. */
  zone?: string
  /** Popularity weight for the search list. */
  weight?: number
}

export const CITIES: City[] = [
  // --- India ---
  { name: 'New Delhi', state: 'Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, weight: 100 },
  { name: 'Mumbai', state: 'Maharashtra', country: 'India', latitude: 19.076, longitude: 72.8777, weight: 95 },
  { name: 'Kolkata', state: 'West Bengal', country: 'India', latitude: 22.5726, longitude: 88.3639, weight: 92 },
  { name: 'Chennai', state: 'Tamil Nadu', country: 'India', latitude: 13.0827, longitude: 80.2707, weight: 90 },
  { name: 'Bengaluru', state: 'Karnataka', country: 'India', latitude: 12.9716, longitude: 77.5946, weight: 90 },
  { name: 'Hyderabad', state: 'Telangana', country: 'India', latitude: 17.385, longitude: 78.4867, weight: 88 },
  { name: 'Ahmedabad', state: 'Gujarat', country: 'India', latitude: 23.0225, longitude: 72.5714, weight: 86 },
  { name: 'Pune', state: 'Maharashtra', country: 'India', latitude: 18.5204, longitude: 73.8567, weight: 85 },
  { name: 'Jaipur', state: 'Rajasthan', country: 'India', latitude: 26.9124, longitude: 75.7873, weight: 84 },
  { name: 'Lucknow', state: 'Uttar Pradesh', country: 'India', latitude: 26.8467, longitude: 80.9462, weight: 83 },
  { name: 'Varanasi', state: 'Uttar Pradesh', country: 'India', latitude: 25.3176, longitude: 82.9739, weight: 88 },
  { name: 'Ujjain', state: 'Madhya Pradesh', country: 'India', latitude: 23.1765, longitude: 75.7885, weight: 82 },
  { name: 'Amritsar', state: 'Punjab', country: 'India', latitude: 31.634, longitude: 74.8723, weight: 84 },
  { name: 'Bhopal', state: 'Madhya Pradesh', country: 'India', latitude: 23.2599, longitude: 77.4126, weight: 80 },
  { name: 'Patna', state: 'Bihar', country: 'India', latitude: 25.5941, longitude: 85.1376, weight: 80 },
  { name: 'Nagpur', state: 'Maharashtra', country: 'India', latitude: 21.1458, longitude: 79.0882, weight: 78 },
  { name: 'Surat', state: 'Gujarat', country: 'India', latitude: 21.1702, longitude: 72.8311, weight: 78 },
  { name: 'Kochi', state: 'Kerala', country: 'India', latitude: 9.9312, longitude: 76.2673, weight: 82 },
  { name: 'Thiruvananthapuram', state: 'Kerala', country: 'India', latitude: 8.5241, longitude: 76.9366, weight: 78 },
  { name: 'Kozhikode', state: 'Kerala', country: 'India', latitude: 11.2588, longitude: 75.7804, weight: 76 },
  { name: 'Coimbatore', state: 'Tamil Nadu', country: 'India', latitude: 11.0168, longitude: 76.9558, weight: 76 },
  { name: 'Madurai', state: 'Tamil Nadu', country: 'India', latitude: 9.9252, longitude: 78.1198, weight: 76 },
  { name: 'Tiruchirappalli', state: 'Tamil Nadu', country: 'India', latitude: 10.7905, longitude: 78.7047, weight: 74 },
  { name: 'Tirupati', state: 'Andhra Pradesh', country: 'India', latitude: 13.6288, longitude: 79.4192, weight: 82 },
  { name: 'Shirdi', state: 'Maharashtra', country: 'India', latitude: 19.7, longitude: 74.4, weight: 76 },
  { name: 'Haridwar', state: 'Uttarakhand', country: 'India', latitude: 29.9457, longitude: 78.1642, weight: 80 },
  { name: 'Rishikesh', state: 'Uttarakhand', country: 'India', latitude: 30.0869, longitude: 78.2676, weight: 78 },
  { name: 'Ayodhya', state: 'Uttar Pradesh', country: 'India', latitude: 26.7922, longitude: 82.1998, weight: 80 },
  { name: 'Mathura', state: 'Uttar Pradesh', country: 'India', latitude: 27.4924, longitude: 77.6737, weight: 78 },
  { name: 'Dwarka', state: 'Gujarat', country: 'India', latitude: 22.2396, longitude: 68.8628, weight: 74 },
  { name: 'Bhubaneswar', state: 'Odisha', country: 'India', latitude: 20.2961, longitude: 85.8245, weight: 76 },
  { name: 'Guwahati', state: 'Assam', country: 'India', latitude: 26.1445, longitude: 91.7362, weight: 78 },
  { name: 'Siliguri', state: 'West Bengal', country: 'India', latitude: 26.7271, longitude: 88.3953, weight: 72 },
  { name: 'Dehradun', state: 'Uttarakhand', country: 'India', latitude: 30.3165, longitude: 78.0322, weight: 74 },
  { name: 'Chandigarh', state: 'Chandigarh', country: 'India', latitude: 30.7333, longitude: 76.7794, weight: 78 },
  { name: 'Indore', state: 'Madhya Pradesh', country: 'India', latitude: 22.7196, longitude: 75.8577, weight: 76 },
  { name: 'Vadodara', state: 'Gujarat', country: 'India', latitude: 22.3072, longitude: 73.1812, weight: 72 },
  { name: 'Rajkot', state: 'Gujarat', country: 'India', latitude: 22.3039, longitude: 70.8022, weight: 72 },
  { name: 'Ludhiana', state: 'Punjab', country: 'India', latitude: 30.901, longitude: 75.8573, weight: 74 },
  { name: 'Jalandhar', state: 'Punjab', country: 'India', latitude: 31.326, longitude: 75.5762, weight: 72 },
  { name: 'Nashik', state: 'Maharashtra', country: 'India', latitude: 19.9975, longitude: 73.7898, weight: 72 },
  { name: 'Mysuru', state: 'Karnataka', country: 'India', latitude: 12.2958, longitude: 76.6394, weight: 72 },
  { name: 'Hubballi', state: 'Karnataka', country: 'India', latitude: 15.3647, longitude: 75.124, weight: 70 },
  { name: 'Solapur', state: 'Maharashtra', country: 'India', latitude: 17.6599, longitude: 75.9064, weight: 70 },
  { name: 'Mangaluru', state: 'Karnataka', country: 'India', latitude: 12.9141, longitude: 74.856, weight: 72 },
  { name: 'Thanjavur', state: 'Tamil Nadu', country: 'India', latitude: 10.787, longitude: 79.1378, weight: 70 },
  { name: 'Tirunelveli', state: 'Tamil Nadu', country: 'India', latitude: 8.7139, longitude: 77.7567, weight: 70 },
  { name: 'Salem', state: 'Tamil Nadu', country: 'India', latitude: 11.6643, longitude: 78.146, weight: 68 },
  { name: 'Kollam', state: 'Kerala', country: 'India', latitude: 8.8932, longitude: 76.6141, weight: 70 },
  { name: 'Thrissur', state: 'Kerala', country: 'India', latitude: 10.5276, longitude: 76.2144, weight: 70 },
  { name: 'Aligarh', state: 'Uttar Pradesh', country: 'India', latitude: 27.8974, longitude: 78.088, weight: 70 },
  { name: 'Agra', state: 'Uttar Pradesh', country: 'India', latitude: 27.1767, longitude: 78.0081, weight: 76 },
  { name: 'Meerut', state: 'Uttar Pradesh', country: 'India', latitude: 28.9845, longitude: 77.7064, weight: 70 },
  { name: 'Vijayawada', state: 'Andhra Pradesh', country: 'India', latitude: 16.5062, longitude: 80.648, weight: 70 },
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India', latitude: 17.6868, longitude: 83.2185, weight: 70 },
  { name: 'Coimbatore Rural', country: 'India', latitude: 11.02, longitude: 76.95, weight: 50 },
  { name: 'Karachi', state: 'Sindh', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, weight: 82 },
  { name: 'Lahore', state: 'Punjab', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587, weight: 80 },
  { name: 'Islamabad', state: 'Islamabad', country: 'Pakistan', latitude: 33.6844, longitude: 73.0479, weight: 78 },
  { name: 'Dhaka', state: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, weight: 82 },
  { name: 'Colombo', state: 'Western', country: 'Sri Lanka', latitude: 6.9271, longitude: 79.8612, weight: 78 },
  { name: 'Kathmandu', state: 'Bagmati', country: 'Nepal', latitude: 27.7172, longitude: 85.324, weight: 80 },
  { name: 'Thimphu', country: 'Bhutan', latitude: 27.4728, longitude: 89.639, weight: 70 },

  // --- East & Southeast Asia ---
  { name: 'Singapore', country: 'Singapore', latitude: 1.28967, longitude: 103.85007, weight: 92 },
  { name: 'Kuala Lumpur', state: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869, weight: 82 },
  { name: 'Bangkok', state: 'Bangkok', country: 'Thailand', latitude: 13.7563, longitude: 100.5018, weight: 82 },
  { name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456, weight: 80 },
  { name: 'Bali', country: 'Indonesia', latitude: -8.4095, longitude: 115.1889, weight: 74 },
  { name: 'Manila', country: 'Philippines', latitude: 14.5995, longitude: 120.9842, weight: 78 },
  { name: 'Ho Chi Minh City', country: 'Vietnam', latitude: 10.8231, longitude: 106.6297, weight: 74 },
  { name: 'Hanoi', country: 'Vietnam', latitude: 21.0278, longitude: 105.8342, weight: 74 },
  { name: 'Yangon', country: 'Myanmar', latitude: 16.8661, longitude: 96.1951, weight: 72 },
  { name: 'Hong Kong', country: 'Hong Kong', latitude: 22.3193, longitude: 114.1694, weight: 84 },
  { name: 'Macau', country: 'Macau', latitude: 22.1987, longitude: 113.5439, weight: 72 },
  { name: 'Taipei', country: 'Taiwan', latitude: 25.033, longitude: 121.5654, weight: 78 },
  { name: 'Beijing', country: 'China', latitude: 39.9042, longitude: 116.4074, weight: 84 },
  { name: 'Shanghai', country: 'China', latitude: 31.2304, longitude: 121.4737, weight: 80 },
  { name: 'Guangzhou', country: 'China', latitude: 23.1291, longitude: 113.2644, weight: 76 },
  { name: 'Shenzhen', country: 'China', latitude: 22.5431, longitude: 114.0579, weight: 74 },
  { name: 'Chengdu', country: 'China', latitude: 30.5728, longitude: 104.0668, weight: 72 },
  { name: 'Ulaanbaatar', country: 'Mongolia', latitude: 47.8864, longitude: 106.9057, weight: 68 },
  { name: 'Seoul', country: 'South Korea', latitude: 37.5665, longitude: 126.978, weight: 82 },
  { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, weight: 86 },
  { name: 'Osaka', country: 'Japan', latitude: 34.6937, longitude: 135.5023, weight: 78 },
  { name: 'Kyoto', country: 'Japan', latitude: 35.0116, longitude: 135.7681, weight: 78 },

  // --- Middle East & Central Asia ---
  { name: 'Dubai', country: 'United Arab Emirates', latitude: 25.0657, longitude: 55.17128, weight: 86 },
  { name: 'Abu Dhabi', country: 'United Arab Emirates', latitude: 24.4539, longitude: 54.3773, weight: 76 },
  { name: 'Doha', country: 'Qatar', latitude: 25.2854, longitude: 51.531, weight: 76 },
  { name: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753, weight: 78 },
  { name: 'Jeddah', country: 'Saudi Arabia', latitude: 21.4858, longitude: 39.1925, weight: 74 },
  { name: 'Kuwait City', country: 'Kuwait', latitude: 29.3759, longitude: 47.9774, weight: 72 },
  { name: 'Muscat', country: 'Oman', latitude: 23.588, longitude: 58.3829, weight: 72 },
  { name: 'Tel Aviv', country: 'Israel', latitude: 32.0853, longitude: 34.7818, weight: 76 },
  { name: 'Jerusalem', country: 'Israel', latitude: 31.7683, longitude: 35.2137, weight: 78 },
  { name: 'Istanbul', country: 'Türkiye', latitude: 41.0082, longitude: 28.9784, weight: 82 },
  { name: 'Ankara', country: 'Türkiye', latitude: 39.9334, longitude: 32.8597, weight: 74 },
  { name: 'Tehran', country: 'Iran', latitude: 35.6892, longitude: 51.389, weight: 76 },
  { name: 'Baku', country: 'Azerbaijan', latitude: 40.4093, longitude: 49.8671, weight: 70 },
  { name: 'Tashkent', country: 'Uzbekistan', latitude: 41.2995, longitude: 69.2401, weight: 70 },
  { name: 'Almaty', country: 'Kazakhstan', latitude: 43.222, longitude: 76.8512, weight: 68 },
  { name: 'Kabul', country: 'Afghanistan', latitude: 34.5553, longitude: 69.2075, weight: 68 },

  // --- Europe ---
  { name: 'London', country: 'United Kingdom', latitude: 51.50853, longitude: -0.12574, weight: 92 },
  { name: 'Manchester', country: 'United Kingdom', latitude: 53.4808, longitude: -2.2426, weight: 78 },
  { name: 'Birmingham', country: 'United Kingdom', latitude: 52.4862, longitude: -1.8904, weight: 76 },
  { name: 'Edinburgh', country: 'United Kingdom', latitude: 55.9533, longitude: -3.1883, weight: 74 },
  { name: 'Dublin', country: 'Ireland', latitude: 53.3498, longitude: -6.2603, weight: 76 },
  { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, weight: 88 },
  { name: 'Lyon', country: 'France', latitude: 45.764, longitude: 4.8357, weight: 72 },
  { name: 'Marseille', country: 'France', latitude: 43.2965, longitude: 5.3698, weight: 72 },
  { name: 'Brussels', country: 'Belgium', latitude: 50.8503, longitude: 4.3517, weight: 74 },
  { name: 'Amsterdam', country: 'Netherlands', latitude: 52.3676, longitude: 4.9041, weight: 78 },
  { name: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.405, weight: 86 },
  { name: 'Munich', country: 'Germany', latitude: 48.1351, longitude: 11.582, weight: 76 },
  { name: 'Frankfurt', country: 'Germany', latitude: 50.1109, longitude: 8.6821, weight: 74 },
  { name: 'Cologne', country: 'Germany', latitude: 50.9375, longitude: 6.9603, weight: 72 },
  { name: 'Zurich', country: 'Switzerland', latitude: 47.3769, longitude: 8.5417, weight: 76 },
  { name: 'Geneva', country: 'Switzerland', latitude: 46.2044, longitude: 6.1432, weight: 74 },
  { name: 'Vienna', country: 'Austria', latitude: 48.2082, longitude: 16.3738, weight: 76 },
  { name: 'Milan', country: 'Italy', latitude: 45.4642, longitude: 9.19, weight: 76 },
  { name: 'Rome', country: 'Italy', latitude: 41.9028, longitude: 12.4964, weight: 80 },
  { name: 'Madrid', country: 'Spain', latitude: 40.4168, longitude: -3.7038, weight: 78 },
  { name: 'Barcelona', country: 'Spain', latitude: 41.3851, longitude: 2.1734, weight: 76 },
  { name: 'Lisbon', country: 'Portugal', latitude: 38.7223, longitude: -9.1393, weight: 74 },
  { name: 'Stockholm', country: 'Sweden', latitude: 59.3293, longitude: 18.0686, weight: 74 },
  { name: 'Oslo', country: 'Norway', latitude: 59.9139, longitude: 10.7522, weight: 72 },
  { name: 'Copenhagen', country: 'Denmark', latitude: 55.6761, longitude: 12.5683, weight: 74 },
  { name: 'Helsinki', country: 'Finland', latitude: 60.1699, longitude: 24.9384, weight: 72 },
  { name: 'Reykjavik', country: 'Iceland', latitude: 64.1466, longitude: -21.9426, weight: 70 },
  { name: 'Warsaw', country: 'Poland', latitude: 52.2297, longitude: 21.0122, weight: 74 },
  { name: 'Prague', country: 'Czechia', latitude: 50.0755, longitude: 14.4378, weight: 74 },
  { name: 'Budapest', country: 'Hungary', latitude: 47.4979, longitude: 19.0402, weight: 74 },
  { name: 'Athens', country: 'Greece', latitude: 37.9838, longitude: 23.7275, weight: 74 },
  { name: 'Moscow', country: 'Russia', latitude: 55.7558, longitude: 37.6173, weight: 82 },

  // --- Africa ---
  { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, weight: 80 },
  { name: 'Lagos', state: 'Lagos', country: 'Nigeria', latitude: 6.5244, longitude: 3.3792, weight: 78 },
  { name: 'Nairobi', country: 'Kenya', latitude: -1.2921, longitude: 36.8219, weight: 78 },
  { name: 'Johannesburg', state: 'Gauteng', country: 'South Africa', latitude: -26.2041, longitude: 28.0473, weight: 80 },
  { name: 'Cape Town', state: 'Western Cape', country: 'South Africa', latitude: -33.9249, longitude: 18.4241, weight: 78 },
  { name: 'Durban', state: 'KwaZulu-Natal', country: 'South Africa', latitude: -29.8587, longitude: 31.0218, weight: 74 },
  { name: 'Nouakchott', country: 'Mauritania', latitude: 18.0735, longitude: -15.9582, weight: 68 },
  { name: 'Casablanca', country: 'Morocco', latitude: 33.5731, longitude: -7.5898, weight: 74 },
  { name: 'Marrakesh', country: 'Morocco', latitude: 31.6295, longitude: -7.9811, weight: 72 },
  { name: 'Algiers', country: 'Algeria', latitude: 36.7538, longitude: 3.0588, weight: 72 },
  { name: 'Tunis', country: 'Tunisia', latitude: 36.8065, longitude: 10.1815, weight: 72 },
  { name: 'Addis Ababa', country: 'Ethiopia', latitude: 9.032, longitude: 38.7469, weight: 72 },
  { name: 'Kampala', country: 'Uganda', latitude: 0.3476, longitude: 32.5825, weight: 68 },
  { name: 'Dakar', country: 'Senegal', latitude: 14.7167, longitude: -17.4677, weight: 68 },

  // --- Americas ---
  { name: 'New York', state: 'New York', country: 'United States', latitude: 40.71427, longitude: -74.00597, weight: 94 },
  { name: 'Los Angeles', state: 'California', country: 'United States', latitude: 34.0522, longitude: -118.2437, weight: 90 },
  { name: 'Chicago', state: 'Illinois', country: 'United States', latitude: 41.8781, longitude: -87.6298, weight: 88 },
  { name: 'Houston', state: 'Texas', country: 'United States', latitude: 29.7604, longitude: -95.3698, weight: 84 },
  { name: 'Phoenix', state: 'Arizona', country: 'United States', latitude: 33.4484, longitude: -112.074, weight: 80 },
  { name: 'Philadelphia', state: 'Pennsylvania', country: 'United States', latitude: 39.9526, longitude: -75.1652, weight: 78 },
  { name: 'San Antonio', state: 'Texas', country: 'United States', latitude: 29.4241, longitude: -98.4936, weight: 74 },
  { name: 'San Diego', state: 'California', country: 'United States', latitude: 32.7157, longitude: -117.1611, weight: 78 },
  { name: 'San Jose', state: 'California', country: 'United States', latitude: 37.3382, longitude: -121.8863, weight: 76 },
  { name: 'Dallas', state: 'Texas', country: 'United States', latitude: 32.7767, longitude: -96.797, weight: 80 },
  { name: 'Washington', state: 'District of Columbia', country: 'United States', latitude: 38.9072, longitude: -77.0369, weight: 82 },
  { name: 'Boston', state: 'Massachusetts', country: 'United States', latitude: 42.3601, longitude: -71.0589, weight: 80 },
  { name: 'Seattle', state: 'Washington', country: 'United States', latitude: 47.6062, longitude: -122.3321, weight: 78 },
  { name: 'Denver', state: 'Colorado', country: 'United States', latitude: 39.7392, longitude: -104.9903, weight: 78 },
  { name: 'Atlanta', state: 'Georgia', country: 'United States', latitude: 33.749, longitude: -84.388, weight: 78 },
  { name: 'Miami', state: 'Florida', country: 'United States', latitude: 25.7617, longitude: -80.1918, weight: 80 },
  { name: 'Las Vegas', state: 'Nevada', country: 'United States', latitude: 36.1699, longitude: -115.1398, weight: 76 },
  { name: 'Portland', state: 'Oregon', country: 'United States', latitude: 45.5152, longitude: -122.6784, weight: 74 },
  { name: 'Austin', state: 'Texas', country: 'United States', latitude: 30.2672, longitude: -97.7431, weight: 76 },
  { name: 'San Jose CR', country: 'Costa Rica', latitude: 9.9281, longitude: -84.0907, weight: 66 },
  { name: 'Toronto', state: 'Ontario', country: 'Canada', latitude: 43.70011, longitude: -79.4163, weight: 86 },
  { name: 'Montreal', state: 'Quebec', country: 'Canada', latitude: 45.5017, longitude: -73.5673, weight: 78 },
  { name: 'Vancouver', state: 'British Columbia', country: 'Canada', latitude: 49.2827, longitude: -123.1207, weight: 76 },
  { name: 'Calgary', state: 'Alberta', country: 'Canada', latitude: 51.0447, longitude: -114.0719, weight: 72 },
  { name: 'Mexico City', country: 'Mexico', latitude: 19.4326, longitude: -99.1332, weight: 80 },
  { name: 'Guadalajara', state: 'Jalisco', country: 'Mexico', latitude: 20.6597, longitude: -103.3496, weight: 72 },
  { name: 'Guatemala City', country: 'Guatemala', latitude: 14.6349, longitude: -90.5069, weight: 70 },
  { name: 'Panama City', country: 'Panama', latitude: 8.9824, longitude: -79.5199, weight: 70 },
  { name: 'Bogotá', country: 'Colombia', latitude: 4.711, longitude: -74.0721, weight: 76 },
  { name: 'Lima', country: 'Peru', latitude: -12.0464, longitude: -77.0428, weight: 76 },
  { name: 'Quito', country: 'Ecuador', latitude: -0.1807, longitude: -78.4678, weight: 72 },
  { name: 'Caracas', country: 'Venezuela', latitude: 10.4806, longitude: -66.9036, weight: 70 },
  { name: 'São Paulo', state: 'São Paulo', country: 'Brazil', latitude: -23.5505, longitude: -46.6333, weight: 84 },
  { name: 'Rio de Janeiro', state: 'Rio de Janeiro', country: 'Brazil', latitude: -22.9068, longitude: -43.1729, weight: 80 },
  { name: 'Buenos Aires', country: 'Argentina', latitude: -34.6037, longitude: -58.3816, weight: 82 },
  { name: 'Santiago', country: 'Chile', latitude: -33.4489, longitude: -70.6693, weight: 74 },
  { name: 'Montevideo', country: 'Uruguay', latitude: -34.9011, longitude: -56.1645, weight: 70 },
  { name: 'La Paz', country: 'Bolivia', latitude: -16.4897, longitude: -68.1193, weight: 68 },

  // --- Oceania ---
  { name: 'Sydney', state: 'New South Wales', country: 'Australia', latitude: -33.86785, longitude: 151.20732, weight: 88 },
  { name: 'Melbourne', state: 'Victoria', country: 'Australia', latitude: -37.8136, longitude: 144.9631, weight: 86 },
  { name: 'Brisbane', state: 'Queensland', country: 'Australia', latitude: -27.4698, longitude: 153.0251, weight: 80 },
  { name: 'Perth', state: 'Western Australia', country: 'Australia', latitude: -31.9505, longitude: 115.8605, weight: 76 },
  { name: 'Adelaide', state: 'South Australia', country: 'Australia', latitude: -34.9285, longitude: 138.6007, weight: 74 },
  { name: 'Hobart', state: 'Tasmania', country: 'Australia', latitude: -42.8821, longitude: 147.3272, weight: 70 },
  { name: 'Darwin', state: 'Northern Territory', country: 'Australia', latitude: -12.4634, longitude: 130.8456, weight: 70 },
  { name: 'Auckland', country: 'New Zealand', latitude: -36.8485, longitude: 174.7633, weight: 80 },
  { name: 'Wellington', country: 'New Zealand', latitude: -41.2865, longitude: 174.7762, weight: 74 },
  { name: 'Christchurch', country: 'New Zealand', latitude: -43.5321, longitude: 172.6362, weight: 72 },
  { name: 'Suva', country: 'Fiji', latitude: -18.1416, longitude: 178.4419, weight: 68 },
  { name: 'Port Moresby', country: 'Papua New Guinea', latitude: -9.4438, longitude: 147.1803, weight: 66 },
  { name: 'Noumea', country: 'New Caledonia', latitude: -22.2758, longitude: 166.458, weight: 64 },
  { name: 'Honolulu', state: 'Hawaii', country: 'United States', latitude: 21.3069, longitude: -157.8583, weight: 74 },
  { name: 'Pago Pago', country: 'American Samoa', latitude: -14.2756, longitude: -170.7020, weight: 60 },
  { name: 'Apia', country: 'Samoa', latitude: -13.8333, longitude: -171.7667, weight: 60 },
]

/**
 * Search the city list.
 *
 * Matches on a prefix of the name first (so "del" finds "Delhi"), then on
 * any substring, then on state/country.
 */
export function searchCities(query: string, limit = 20): City[] {
  const q = query.trim().toLowerCase()
  if (!q) {
    return [...CITIES].sort((a, b) => (b.weight ?? 0) - (a.weight ?? 0)).slice(0, limit)
  }

  const scored: Array<{ city: City; score: number }> = []
  for (const city of CITIES) {
    const name = city.name.toLowerCase()
    let score = -1
    if (name.startsWith(q)) score = 0
    else if (name.includes(q)) score = 1
    else if (city.state?.toLowerCase().includes(q)) score = 2
    else if (city.country.toLowerCase().includes(q)) score = 3
    if (score >= 0) {
      // Popular cities rank higher within the same match class.
      scored.push({ city, score: score * 1000 - (city.weight ?? 0) })
    }
  }

  return scored
    .sort((a, b) => a.score - b.score)
    .slice(0, limit)
    .map((s) => s.city)
}
