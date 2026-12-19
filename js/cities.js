
(function (global) {
  'use strict';

  const CITIES = [
    // India & South Asia
    { name: 'Kolkata', region: 'West Bengal', country: 'India', alt: 'Calcutta', lat: 22.5726, lon: 88.3639, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'New Delhi', region: 'Delhi', country: 'India', lat: 28.6139, lon: 77.2090, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Mumbai', region: 'Maharashtra', country: 'India', alt: 'Bombay', lat: 19.0760, lon: 72.8777, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Bengaluru', region: 'Karnataka', country: 'India', alt: 'Bangalore', lat: 12.9716, lon: 77.5946, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Chennai', region: 'Tamil Nadu', country: 'India', alt: 'Madras', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Hyderabad', region: 'Telangana', country: 'India', lat: 17.3850, lon: 78.4867, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Pune', region: 'Maharashtra', country: 'India', lat: 18.5204, lon: 73.8567, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Ahmedabad', region: 'Gujarat', country: 'India', lat: 23.0225, lon: 72.5714, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Jaipur', region: 'Rajasthan', country: 'India', lat: 26.9124, lon: 75.7873, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Guwahati', region: 'Assam', country: 'India', lat: 26.1445, lon: 91.7362, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Leh', region: 'Ladakh', country: 'India', lat: 34.1526, lon: 77.5771, tz: 'Asia/Kolkata', cc: 'IN' },
    { name: 'Dhaka', region: 'Dhaka Division', country: 'Bangladesh', lat: 23.8103, lon: 90.4125, tz: 'Asia/Dhaka', cc: 'BD' },
    { name: 'Kathmandu', region: 'Bagmati', country: 'Nepal', lat: 27.7172, lon: 85.3240, tz: 'Asia/Kathmandu', cc: 'NP' },
    { name: 'Colombo', region: 'Western', country: 'Sri Lanka', lat: 6.9271, lon: 79.8612, tz: 'Asia/Colombo', cc: 'LK' },
    { name: 'Karachi', region: 'Sindh', country: 'Pakistan', lat: 24.8607, lon: 67.0011, tz: 'Asia/Karachi', cc: 'PK' },
    { name: 'Lahore', region: 'Punjab', country: 'Pakistan', lat: 31.5204, lon: 74.3587, tz: 'Asia/Karachi', cc: 'PK' },

    // Asia & Middle East
    { name: 'Tokyo', region: 'Kanto', country: 'Japan', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo', cc: 'JP' },
    { name: 'Osaka', region: 'Kansai', country: 'Japan', lat: 34.6937, lon: 135.5023, tz: 'Asia/Tokyo', cc: 'JP' },
    { name: 'Seoul', region: 'Seoul', country: 'South Korea', lat: 37.5665, lon: 126.9780, tz: 'Asia/Seoul', cc: 'KR' },
    { name: 'Beijing', region: 'Beijing', country: 'China', lat: 39.9042, lon: 116.4074, tz: 'Asia/Shanghai', cc: 'CN' },
    { name: 'Shanghai', region: 'Shanghai', country: 'China', lat: 31.2304, lon: 121.4737, tz: 'Asia/Shanghai', cc: 'CN' },
    { name: 'Hong Kong', region: 'Hong Kong', country: 'China', lat: 22.3193, lon: 114.1694, tz: 'Asia/Hong_Kong', cc: 'HK' },
    { name: 'Taipei', region: 'Taipei', country: 'Taiwan', lat: 25.0330, lon: 121.5654, tz: 'Asia/Taipei', cc: 'TW' },
    { name: 'Singapore', region: 'Singapore', country: 'Singapore', lat: 1.3521, lon: 103.8198, tz: 'Asia/Singapore', cc: 'SG' },
    { name: 'Bangkok', region: 'Bangkok', country: 'Thailand', lat: 13.7563, lon: 100.5018, tz: 'Asia/Bangkok', cc: 'TH' },
    { name: 'Jakarta', region: 'Jakarta', country: 'Indonesia', lat: -6.2088, lon: 106.8456, tz: 'Asia/Jakarta', cc: 'ID' },
    { name: 'Kuala Lumpur', region: 'Federal Territory', country: 'Malaysia', lat: 3.1390, lon: 101.6869, tz: 'Asia/Kuala_Lumpur', cc: 'MY' },
    { name: 'Manila', region: 'Metro Manila', country: 'Philippines', lat: 14.5995, lon: 120.9842, tz: 'Asia/Manila', cc: 'PH' },
    { name: 'Dubai', region: 'Dubai', country: 'UAE', lat: 25.2048, lon: 55.2708, tz: 'Asia/Dubai', cc: 'AE' },
    { name: 'Riyadh', region: 'Riyadh', country: 'Saudi Arabia', lat: 24.7136, lon: 46.6753, tz: 'Asia/Riyadh', cc: 'SA' },
    { name: 'Jerusalem', region: 'Jerusalem', country: 'Israel', lat: 31.7683, lon: 35.2137, tz: 'Asia/Jerusalem', cc: 'IL' },
    { name: 'Istanbul', region: 'Istanbul', country: 'Turkey', lat: 41.0082, lon: 28.9784, tz: 'Europe/Istanbul', cc: 'TR' },

    // Europe
    { name: 'London', region: 'England', country: 'United Kingdom', lat: 51.5074, lon: -0.1278, tz: 'Europe/London', cc: 'GB' },
    { name: 'Edinburgh', region: 'Scotland', country: 'United Kingdom', lat: 55.9533, lon: -3.1883, tz: 'Europe/London', cc: 'GB' },
    { name: 'Dublin', region: 'Leinster', country: 'Ireland', lat: 53.3498, lon: -6.2603, tz: 'Europe/Dublin', cc: 'IE' },
    { name: 'Paris', region: 'Île-de-France', country: 'France', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris', cc: 'FR' },
    { name: 'Berlin', region: 'Berlin', country: 'Germany', lat: 52.5200, lon: 13.4050, tz: 'Europe/Berlin', cc: 'DE' },
    { name: 'Munich', region: 'Bavaria', country: 'Germany', lat: 48.1351, lon: 11.5820, tz: 'Europe/Berlin', cc: 'DE' },
    { name: 'Madrid', region: 'Madrid', country: 'Spain', lat: 40.4168, lon: -3.7038, tz: 'Europe/Madrid', cc: 'ES' },
    { name: 'Barcelona', region: 'Catalonia', country: 'Spain', lat: 41.3874, lon: 2.1686, tz: 'Europe/Madrid', cc: 'ES' },
    { name: 'Lisbon', region: 'Lisbon', country: 'Portugal', lat: 38.7223, lon: -9.1393, tz: 'Europe/Lisbon', cc: 'PT' },
    { name: 'Rome', region: 'Lazio', country: 'Italy', lat: 41.9028, lon: 12.4964, tz: 'Europe/Rome', cc: 'IT' },
    { name: 'Amsterdam', region: 'North Holland', country: 'Netherlands', lat: 52.3676, lon: 4.9041, tz: 'Europe/Amsterdam', cc: 'NL' },
    { name: 'Zurich', region: 'Zurich', country: 'Switzerland', lat: 47.3769, lon: 8.5417, tz: 'Europe/Zurich', cc: 'CH' },
    { name: 'Vienna', region: 'Vienna', country: 'Austria', lat: 48.2082, lon: 16.3738, tz: 'Europe/Vienna', cc: 'AT' },
    { name: 'Prague', region: 'Prague', country: 'Czechia', lat: 50.0755, lon: 14.4378, tz: 'Europe/Prague', cc: 'CZ' },
    { name: 'Warsaw', region: 'Masovian', country: 'Poland', lat: 52.2297, lon: 21.0122, tz: 'Europe/Warsaw', cc: 'PL' },
    { name: 'Stockholm', region: 'Stockholm', country: 'Sweden', lat: 59.3293, lon: 18.0686, tz: 'Europe/Stockholm', cc: 'SE' },
    { name: 'Oslo', region: 'Oslo', country: 'Norway', lat: 59.9139, lon: 10.7522, tz: 'Europe/Oslo', cc: 'NO' },
    { name: 'Tromso', region: 'Troms', country: 'Norway', lat: 69.6492, lon: 18.9553, tz: 'Europe/Oslo', cc: 'NO' },
    { name: 'Reykjavik', region: 'Capital Region', country: 'Iceland', lat: 64.1466, lon: -21.9426, tz: 'Atlantic/Reykjavik', cc: 'IS' },
    { name: 'Athens', region: 'Attica', country: 'Greece', lat: 37.9838, lon: 23.7275, tz: 'Europe/Athens', cc: 'GR' },
    { name: 'Moscow', region: 'Moscow', country: 'Russia', lat: 55.7558, lon: 37.6173, tz: 'Europe/Moscow', cc: 'RU' },

    // North America
    { name: 'New York', region: 'New York', country: 'USA', lat: 40.7128, lon: -74.0060, tz: 'America/New_York', cc: 'US' },
    { name: 'Los Angeles', region: 'California', country: 'USA', lat: 34.0522, lon: -118.2437, tz: 'America/Los_Angeles', cc: 'US' },
    { name: 'Chicago', region: 'Illinois', country: 'USA', lat: 41.8781, lon: -87.6298, tz: 'America/Chicago', cc: 'US' },
    { name: 'Houston', region: 'Texas', country: 'USA', lat: 29.7604, lon: -95.3698, tz: 'America/Chicago', cc: 'US' },
    { name: 'Phoenix', region: 'Arizona', country: 'USA', lat: 33.4484, lon: -112.0740, tz: 'America/Phoenix', cc: 'US' },
    { name: 'Denver', region: 'Colorado', country: 'USA', lat: 39.7392, lon: -104.9903, tz: 'America/Denver', cc: 'US' },
    { name: 'Seattle', region: 'Washington', country: 'USA', lat: 47.6062, lon: -122.3321, tz: 'America/Los_Angeles', cc: 'US' },
    { name: 'San Francisco', region: 'California', country: 'USA', lat: 37.7749, lon: -122.4194, tz: 'America/Los_Angeles', cc: 'US' },
    { name: 'Miami', region: 'Florida', country: 'USA', lat: 25.7617, lon: -80.1918, tz: 'America/New_York', cc: 'US' },
    { name: 'Boston', region: 'Massachusetts', country: 'USA', lat: 42.3601, lon: -71.0589, tz: 'America/New_York', cc: 'US' },
    { name: 'Honolulu', region: 'Hawaii', country: 'USA', lat: 21.3069, lon: -157.8583, tz: 'Pacific/Honolulu', cc: 'US' },
    { name: 'Anchorage', region: 'Alaska', country: 'USA', lat: 61.2181, lon: -149.9003, tz: 'America/Anchorage', cc: 'US' },
    { name: 'Toronto', region: 'Ontario', country: 'Canada', lat: 43.6532, lon: -79.3832, tz: 'America/Toronto', cc: 'CA' },
    { name: 'Vancouver', region: 'British Columbia', country: 'Canada', lat: 49.2827, lon: -123.1207, tz: 'America/Vancouver', cc: 'CA' },
    { name: 'Montreal', region: 'Quebec', country: 'Canada', lat: 45.5017, lon: -73.5673, tz: 'America/Toronto', cc: 'CA' },
    { name: 'Mexico City', region: 'CDMX', country: 'Mexico', lat: 19.4326, lon: -99.1332, tz: 'America/Mexico_City', cc: 'MX' },

    // South America
    { name: 'São Paulo', region: 'São Paulo', country: 'Brazil', lat: -23.5505, lon: -46.6333, tz: 'America/Sao_Paulo', cc: 'BR' },
    { name: 'Rio de Janeiro', region: 'Rio de Janeiro', country: 'Brazil', lat: -22.9068, lon: -43.1729, tz: 'America/Sao_Paulo', cc: 'BR' },
    { name: 'Buenos Aires', region: 'Buenos Aires', country: 'Argentina', lat: -34.6037, lon: -58.3816, tz: 'America/Argentina/Buenos_Aires', cc: 'AR' },
    { name: 'Santiago', region: 'Santiago', country: 'Chile', lat: -33.4489, lon: -70.6693, tz: 'America/Santiago', cc: 'CL' },
    { name: 'San Pedro de Atacama', region: 'Antofagasta', country: 'Chile', lat: -22.9087, lon: -68.1997, tz: 'America/Santiago', cc: 'CL' },
    { name: 'Lima', region: 'Lima', country: 'Peru', lat: -12.0464, lon: -77.0428, tz: 'America/Lima', cc: 'PE' },
    { name: 'Bogotá', region: 'Cundinamarca', country: 'Colombia', lat: 4.7110, lon: -74.0721, tz: 'America/Bogota', cc: 'CO' },

    // Africa
    { name: 'Cairo', region: 'Cairo', country: 'Egypt', lat: 30.0444, lon: 31.2357, tz: 'Africa/Cairo', cc: 'EG' },
    { name: 'Cape Town', region: 'Western Cape', country: 'South Africa', lat: -33.9249, lon: 18.4241, tz: 'Africa/Johannesburg', cc: 'ZA' },
    { name: 'Johannesburg', region: 'Gauteng', country: 'South Africa', lat: -26.2041, lon: 28.0473, tz: 'Africa/Johannesburg', cc: 'ZA' },
    { name: 'Nairobi', region: 'Nairobi', country: 'Kenya', lat: -1.2921, lon: 36.8219, tz: 'Africa/Nairobi', cc: 'KE' },
    { name: 'Lagos', region: 'Lagos', country: 'Nigeria', lat: 6.5244, lon: 3.3792, tz: 'Africa/Lagos', cc: 'NG' },
    { name: 'Casablanca', region: 'Casablanca-Settat', country: 'Morocco', lat: 33.5731, lon: -7.5898, tz: 'Africa/Casablanca', cc: 'MA' },

    // Oceania
    { name: 'Sydney', region: 'New South Wales', country: 'Australia', lat: -33.8688, lon: 151.2093, tz: 'Australia/Sydney', cc: 'AU' },
    { name: 'Melbourne', region: 'Victoria', country: 'Australia', lat: -37.8136, lon: 144.9631, tz: 'Australia/Melbourne', cc: 'AU' },
    { name: 'Perth', region: 'Western Australia', country: 'Australia', lat: -31.9505, lon: 115.8605, tz: 'Australia/Perth', cc: 'AU' },
    { name: 'Auckland', region: 'Auckland', country: 'New Zealand', lat: -36.8485, lon: 174.7633, tz: 'Pacific/Auckland', cc: 'NZ' },
    { name: 'Queenstown', region: 'Otago', country: 'New Zealand', lat: -45.0312, lon: 168.6626, tz: 'Pacific/Auckland', cc: 'NZ' }
  ];

  function sanitizeQuery(query) {
    return String(query || '').replace(/[^\p{L}\p{N}\s,.\-']/gu, '').trim().slice(0, 60);
  }

  function searchLocalCities(query) {
    const q = sanitizeQuery(query).toLowerCase();
    if (!q) return CITIES.slice(0, 10);
    return CITIES.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.country.toLowerCase().includes(q) ||
      (c.region && c.region.toLowerCase().includes(q)) ||
      (c.alt && c.alt.toLowerCase().includes(q))
    ).slice(0, 8);
  }

  // Free Open-Meteo Geocoding API (no key, CORS enabled) with AbortController timeout & strict validation
  async function searchOnlineCities(query) {
    const q = sanitizeQuery(query);
    if (q.length < 2) return [];

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), 5000);

    try {
      const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`;
      const res = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
      if (!res.ok) return [];
      const data = await res.json();
      if (!data || !Array.isArray(data.results)) return [];

      return data.results
        .filter(r =>
          r &&
          typeof r.name === 'string' &&
          typeof r.latitude === 'number' && Number.isFinite(r.latitude) && r.latitude >= -90 && r.latitude <= 90 &&
          typeof r.longitude === 'number' && Number.isFinite(r.longitude) && r.longitude >= -180 && r.longitude <= 180
        )
        .map(r => ({
          name: r.name.slice(0, 64),
          region: typeof r.admin1 === 'string' ? r.admin1.slice(0, 64) : '',
          country: typeof r.country === 'string' ? r.country.slice(0, 64) : '',
          lat: r.latitude,
          lon: r.longitude,
          tz: typeof r.timezone === 'string' && r.timezone.length <= 64 ? r.timezone : 'UTC',
          cc: typeof r.country_code === 'string' ? r.country_code.slice(0, 4).toUpperCase() : 'GL'
        }));
    } catch (_) {
      return [];
    } finally {
      clearTimeout(timerId);
    }
  }

  function formatCityTitle(city) {
    const parts = [city.name];
    if (city.region && city.region !== city.name) parts.push(city.region);
    if (city.country) parts.push(city.country);
    let str = parts.join(', ');
    if (city.alt) str += ` (${city.alt})`;
    return str;
  }

  global.CityDB = {
    CITIES,
    searchLocalCities,
    searchOnlineCities,
    formatCityTitle
  };
})(window);
