
(function (global) {
  'use strict';

  const FORECAST_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
  const TIMEOUT_MS = 5000;

  // Offline / fallback Bortle Dark-Sky Scale lookup for major cities (1 = pristine, 9 = inner-city)
  const BORTLE_LOOKUP = {
    'kolkata': { bortle: 8, label: 'City Sky' },
    'new delhi': { bortle: 9, label: 'Inner-City' },
    'mumbai': { bortle: 9, label: 'Inner-City' },
    'bengaluru': { bortle: 8, label: 'City Sky' },
    'chennai': { bortle: 8, label: 'City Sky' },
    'hyderabad': { bortle: 8, label: 'City Sky' },
    'pune': { bortle: 7, label: 'Suburban/Urban' },
    'ahmedabad': { bortle: 8, label: 'City Sky' },
    'jaipur': { bortle: 7, label: 'Suburban/Urban' },
    'guwahati': { bortle: 6, label: 'Bright Suburban' },
    'leh': { bortle: 2, label: 'Truly Dark Site' },
    'dhaka': { bortle: 9, label: 'Inner-City' },
    'kathmandu': { bortle: 7, label: 'Suburban/Urban' },
    'colombo': { bortle: 7, label: 'Suburban/Urban' },
    'karachi': { bortle: 8, label: 'City Sky' },
    'lahore': { bortle: 8, label: 'City Sky' },
    'tokyo': { bortle: 9, label: 'Inner-City' },
    'osaka': { bortle: 9, label: 'Inner-City' },
    'seoul': { bortle: 9, label: 'Inner-City' },
    'beijing': { bortle: 9, label: 'Inner-City' },
    'shanghai': { bortle: 9, label: 'Inner-City' },
    'hong kong': { bortle: 9, label: 'Inner-City' },
    'taipei': { bortle: 8, label: 'City Sky' },
    'singapore': { bortle: 9, label: 'Inner-City' },
    'bangkok': { bortle: 9, label: 'Inner-City' },
    'jakarta': { bortle: 9, label: 'Inner-City' },
    'kuala lumpur': { bortle: 8, label: 'City Sky' },
    'manila': { bortle: 9, label: 'Inner-City' },
    'dubai': { bortle: 8, label: 'City Sky' },
    'riyadh': { bortle: 8, label: 'City Sky' },
    'jerusalem': { bortle: 7, label: 'Suburban/Urban' },
    'istanbul': { bortle: 8, label: 'City Sky' },
    'london': { bortle: 9, label: 'Inner-City' },
    'edinburgh': { bortle: 7, label: 'Suburban/Urban' },
    'dublin': { bortle: 7, label: 'Suburban/Urban' },
    'paris': { bortle: 9, label: 'Inner-City' },
    'berlin': { bortle: 8, label: 'City Sky' },
    'munich': { bortle: 7, label: 'Suburban/Urban' },
    'madrid': { bortle: 8, label: 'City Sky' },
    'barcelona': { bortle: 8, label: 'City Sky' },
    'lisbon': { bortle: 7, label: 'Suburban/Urban' },
    'rome': { bortle: 8, label: 'City Sky' },
    'amsterdam': { bortle: 8, label: 'City Sky' },
    'zurich': { bortle: 6, label: 'Bright Suburban' },
    'vienna': { bortle: 7, label: 'Suburban/Urban' },
    'prague': { bortle: 7, label: 'Suburban/Urban' },
    'warsaw': { bortle: 8, label: 'City Sky' },
    'stockholm': { bortle: 7, label: 'Suburban/Urban' },
    'oslo': { bortle: 6, label: 'Bright Suburban' },
    'tromso': { bortle: 4, label: 'Rural/Suburban' },
    'reykjavik': { bortle: 5, label: 'Suburban Sky' },
    'athens': { bortle: 8, label: 'City Sky' },
    'moscow': { bortle: 9, label: 'Inner-City' },
    'new york': { bortle: 9, label: 'Inner-City' },
    'los angeles': { bortle: 9, label: 'Inner-City' },
    'chicago': { bortle: 9, label: 'Inner-City' },
    'houston': { bortle: 8, label: 'City Sky' },
    'phoenix': { bortle: 8, label: 'City Sky' },
    'denver': { bortle: 7, label: 'Suburban/Urban' },
    'seattle': { bortle: 8, label: 'City Sky' },
    'san francisco': { bortle: 8, label: 'City Sky' },
    'miami': { bortle: 8, label: 'City Sky' },
    'boston': { bortle: 8, label: 'City Sky' },
    'honolulu': { bortle: 6, label: 'Bright Suburban' },
    'anchorage': { bortle: 5, label: 'Suburban Sky' },
    'toronto': { bortle: 8, label: 'City Sky' },
    'vancouver': { bortle: 7, label: 'Suburban/Urban' },
    'montreal': { bortle: 8, label: 'City Sky' },
    'mexico city': { bortle: 9, label: 'Inner-City' },
    'são paulo': { bortle: 9, label: 'Inner-City' },
    'rio de janeiro': { bortle: 8, label: 'City Sky' },
    'buenos aires': { bortle: 8, label: 'City Sky' },
    'santiago': { bortle: 8, label: 'City Sky' },
    'san pedro de atacama': { bortle: 1, label: 'Pristine Dark Sky' },
    'lima': { bortle: 8, label: 'City Sky' },
    'bogotá': { bortle: 8, label: 'City Sky' },
    'cairo': { bortle: 9, label: 'Inner-City' },
    'cape town': { bortle: 7, label: 'Suburban/Urban' },
    'johannesburg': { bortle: 8, label: 'City Sky' },
    'nairobi': { bortle: 7, label: 'Suburban/Urban' },
    'lagos': { bortle: 9, label: 'Inner-City' },
    'casablanca': { bortle: 8, label: 'City Sky' },
    'sydney': { bortle: 8, label: 'City Sky' },
    'melbourne': { bortle: 8, label: 'City Sky' },
    'perth': { bortle: 7, label: 'Suburban/Urban' },
    'auckland': { bortle: 6, label: 'Bright Suburban' },
    'queenstown': { bortle: 3, label: 'Rural Sky' }
  };

  function validateCoordinates(lat, lon) {
    const numLat = Number(lat);
    const numLon = Number(lon);
    if (!Number.isFinite(numLat) || numLat < -90 || numLat > 90) return null;
    if (!Number.isFinite(numLon) || numLon < -180 || numLon > 180) return null;
    return { lat: numLat, lon: numLon };
  }

  function isFiniteNum(val) {
    return typeof val === 'number' && Number.isFinite(val);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function getBortleInfo(cityName) {
    const key = String(cityName || '').trim().toLowerCase();
    if (BORTLE_LOOKUP[key]) {
      return { ...BORTLE_LOOKUP[key], estimated: false };
    }
    return { bortle: 5, label: 'Suburban (Est.)', estimated: true };
  }

  /**
   * Compute composite "Tonight's Viewing Score" (0.0 - 10.0)
   * Combines Cloud Cover % (primary factor), Moon Illumination %, and Humidity/Dew spread.
   */
  function computeViewingScore(weather, moonIllumPct) {
    const moon = clamp(Number(moonIllumPct) || 0, 0, 100);
    if (!weather || !weather.ok) {
      // Offline estimate using Moon illumination alone
      const moonOnlyScore = clamp(9.5 - (moon / 100) * 3.0, 1.0, 9.5);
      return {
        score: moonOnlyScore.toFixed(1),
        status: 'Offline Est.',
        tone: 'neutral'
      };
    }

    const cloud = clamp(weather.cloudCover, 0, 100);
    const cloudFactor = 1 - cloud / 100; // 1.0 when clear, 0.0 when overcast
    const moonFactor = 1 - (moon / 100) * 0.35; // bright moon reduces score up to 35%

    // Dew point spread transparency adjustment
    const dewSpread = weather.temp !== null && weather.dewPoint !== null
      ? Math.max(0, weather.temp - weather.dewPoint)
      : 5;
    const hazePenalty = dewSpread < 2.0 ? 0.85 : dewSpread < 4.0 ? 0.94 : 1.0;

    let raw = 10 * Math.pow(cloudFactor, 1.15) * moonFactor * hazePenalty;
    raw = clamp(raw, 0, 10);

    let status = 'Overcast';
    let tone = 'poor';
    if (cloud >= 80) {
      status = 'Overcast';
      tone = 'poor';
    } else if (cloud >= 55) {
      status = 'Mostly Cloudy';
      tone = 'poor';
    } else if (raw >= 8.0) {
      status = 'Excellent';
      tone = 'great';
    } else if (raw >= 6.0) {
      status = dewSpread < 2.5 ? 'Hazy' : 'Good';
      tone = 'good';
    } else if (raw >= 3.8) {
      status = 'Hazy';
      tone = 'fair';
    }

    return {
      score: raw.toFixed(1),
      status,
      tone
    };
  }

  /**
   * Find closest hourly index matching current UTC instant in the selected location's timezone
   */
  function parseOpenMeteoTimestampMs(raw, offsetMs) {
    const str = String(raw || '').trim();
    if (!str) return NaN;
    if (/[Zz]$|[+-]\d{2}:?\d{2}$/.test(str)) {
      return Date.parse(str);
    }
    const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?$/.exec(str);
    if (m) {
      const utcAssumingZ = Date.UTC(
        parseInt(m[1], 10),
        parseInt(m[2], 10) - 1,
        parseInt(m[3], 10),
        parseInt(m[4], 10),
        parseInt(m[5], 10),
        m[6] ? parseInt(m[6], 10) : 0
      );
      return utcAssumingZ - offsetMs;
    }
    const parsed = Date.parse(`${str}Z`);
    return Number.isFinite(parsed) ? parsed - offsetMs : NaN;
  }

  function pickTargetHourIndex(times, utcOffsetSeconds, nowMs = Date.now()) {
    if (!Array.isArray(times) || !times.length) return 0;
    const offsetMs = Number.isFinite(utcOffsetSeconds) ? utcOffsetSeconds * 1000 : 0;
    let bestIdx = 0;
    let bestDiff = Infinity;
    for (let i = 0; i < times.length; i++) {
      // Open-Meteo returns local wall-clock timestamps without offset when timezone=auto
      const utcMs = parseOpenMeteoTimestampMs(times[i], offsetMs);
      if (!Number.isFinite(utcMs)) continue;
      const diff = Math.abs(utcMs - nowMs);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  async function fetchSeeingConditions(lat, lon) {
    const coords = validateCoordinates(lat, lon);
    if (!coords) {
      return { ok: false, reason: 'Invalid coordinates' };
    }

    const params = new URLSearchParams({
      latitude: coords.lat.toFixed(4),
      longitude: coords.lon.toFixed(4),
      hourly: 'cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,relative_humidity_2m,dew_point_2m,temperature_2m,wind_speed_10m',
      timezone: 'auto',
      forecast_days: '2'
    });

    const controller = new AbortController();
    const timerId = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
      const res = await fetch(`${FORECAST_ENDPOINT}?${params.toString()}`, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });

      if (!res.ok) {
        return { ok: false, reason: `HTTP ${res.status}` };
      }

      const data = await res.json();
      if (!data || typeof data !== 'object' || !data.hourly || !Array.isArray(data.hourly.time)) {
        return { ok: false, reason: 'Malformed weather response' };
      }

      const h = data.hourly;
      const idx = pickTargetHourIndex(h.time, data.utc_offset_seconds);

      const cloudCover = Array.isArray(h.cloud_cover) && isFiniteNum(h.cloud_cover[idx]) ? clamp(Math.round(h.cloud_cover[idx]), 0, 100) : null;
      const cloudLow = Array.isArray(h.cloud_cover_low) && isFiniteNum(h.cloud_cover_low[idx]) ? clamp(Math.round(h.cloud_cover_low[idx]), 0, 100) : null;
      const cloudMid = Array.isArray(h.cloud_cover_mid) && isFiniteNum(h.cloud_cover_mid[idx]) ? clamp(Math.round(h.cloud_cover_mid[idx]), 0, 100) : null;
      const cloudHigh = Array.isArray(h.cloud_cover_high) && isFiniteNum(h.cloud_cover_high[idx]) ? clamp(Math.round(h.cloud_cover_high[idx]), 0, 100) : null;
      const humidity = Array.isArray(h.relative_humidity_2m) && isFiniteNum(h.relative_humidity_2m[idx]) ? clamp(Math.round(h.relative_humidity_2m[idx]), 0, 100) : null;
      const dewPoint = Array.isArray(h.dew_point_2m) && isFiniteNum(h.dew_point_2m[idx]) ? Number(h.dew_point_2m[idx].toFixed(1)) : null;
      const temp = Array.isArray(h.temperature_2m) && isFiniteNum(h.temperature_2m[idx]) ? Number(h.temperature_2m[idx].toFixed(1)) : null;
      const windSpeed = Array.isArray(h.wind_speed_10m) && isFiniteNum(h.wind_speed_10m[idx]) ? Number(h.wind_speed_10m[idx].toFixed(1)) : null;

      if (cloudCover === null || humidity === null) {
        return { ok: false, reason: 'Incomplete hourly telemetry' };
      }

      return {
        ok: true,
        cloudCover,
        cloudLow,
        cloudMid,
        cloudHigh,
        humidity,
        dewPoint,
        temp,
        windSpeed,
        sampleTime: String(h.time[idx] || '')
      };
    } catch (err) {
      return {
        ok: false,
        reason: err && err.name === 'AbortError' ? 'Request timed out' : 'Offline or unreachable'
      };
    } finally {
      clearTimeout(timerId);
    }
  }

  global.WeatherModule = {
    validateCoordinates,
    getBortleInfo,
    computeViewingScore,
    pickTargetHourIndex,
    fetchSeeingConditions
  };
})(window);
