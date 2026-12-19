
(function (global) {
  'use strict';

  const DEG2RAD = Math.PI / 180;
  const RAD2DEG = 180 / Math.PI;

  function normDeg(deg) {
    let d = deg % 360;
    if (d < 0) d += 360;
    return d;
  }

  function normDegSigned(deg) {
    let d = normDeg(deg);
    if (d > 180) d -= 360;
    return d;
  }

  function normHours(h) {
    let hr = h % 24;
    if (hr < 0) hr += 24;
    return hr;
  }

  // Julian Date from UTC Date object or UTC ms timestamp
  function toJulianDate(ms) {
    return ms / 86400000 + 2440587.5;
  }

  function fromJulianDate(jd) {
    return (jd - 2440587.5) * 86400000;
  }

  // Greenwich Mean Sidereal Time in degrees
  function gmstDeg(jd) {
    const d = jd - 2451545.0;
    const T = d / 36525.0;
    const gmst = 280.46061837 + 360.98564736629 * d + 0.000387933 * T * T - (T * T * T) / 38710000.0;
    return normDeg(gmst);
  }

  function obliquityDeg(T) {
    return 23.4392911 - 0.013004167 * T - 1.639e-7 * T * T + 5.036e-7 * T * T * T;
  }

  // JPL Standish Keplerian Elements (1800 AD - 2050 AD)
  const PLANET_ELEMENTS = {
    Mercury: {
      a0: 0.38709927, da: 0.00000037,
      e0: 0.20563593, de: 0.00001906,
      I0: 7.00497902, dI: -0.00594749,
      L0: 252.25032350, dL: 149472.67411175,
      w0: 77.45779628, dw: 0.16047689,
      O0: 48.33076593, dO: -0.12534081,
      b: 0, c: 0, s: 0, f: 0
    },
    Venus: {
      a0: 0.72333566, da: 0.00000390,
      e0: 0.00677672, de: -0.00004107,
      I0: 3.39467605, dI: -0.00078890,
      L0: 181.97909950, dL: 58517.81538729,
      w0: 131.60246718, dw: 0.00268329,
      O0: 76.67984255, dO: -0.27769418,
      b: 0, c: 0, s: 0, f: 0
    },
    Earth: {
      a0: 1.00000261, da: 0.00000562,
      e0: 0.01671123, de: -0.00004392,
      I0: -0.00001531, dI: -0.01294668,
      L0: 100.46457166, dL: 35999.37244981,
      w0: 102.93768193, dw: 0.32327364,
      O0: 0.0, dO: 0.0,
      b: 0, c: 0, s: 0, f: 0
    },
    Mars: {
      a0: 1.52371034, da: 0.00001847,
      e0: 0.09339410, de: 0.00007882,
      I0: 1.84969142, dI: -0.00813131,
      L0: -4.55343205, dL: 19140.30268499,
      w0: -23.94362959, dw: 0.44441088,
      O0: 49.55953891, dO: -0.29257343,
      b: 0, c: 0, s: 0, f: 0
    },
    Jupiter: {
      a0: 5.20288700, da: -0.00011607,
      e0: 0.04838624, de: -0.00013253,
      I0: 1.30439695, dI: -0.00183714,
      L0: 34.39644051, dL: 3034.74612775,
      w0: 14.72847983, dw: 0.21252668,
      O0: 100.47390909, dO: 0.20469106,
      b: -0.00012452, c: 0.06064060, s: -0.35635438, f: 38.35125000
    },
    Saturn: {
      a0: 9.53667594, da: -0.00125060,
      e0: 0.05386179, de: -0.00050991,
      I0: 2.48599187, dI: 0.00193609,
      L0: 49.95424423, dL: 1222.49362201,
      w0: 92.59887831, dw: -0.41897216,
      O0: 113.66242448, dO: -0.28867794,
      b: 0.00025899, c: -0.13434469, s: 0.87320147, f: 38.35125000
    },
    Uranus: {
      a0: 19.18916464, da: -0.00196176,
      e0: 0.04725744, de: -0.00004397,
      I0: 0.77263783, dI: -0.00242939,
      L0: 313.23810451, dL: 428.48202785,
      w0: 170.95427630, dw: 0.40805281,
      O0: 74.01692503, dO: 0.04240589,
      b: 0.00058331, c: -0.97731848, s: 0.17689245, f: 7.67025000
    },
    Neptune: {
      a0: 30.06992276, da: 0.00026291,
      e0: 0.00859048, de: 0.00005105,
      I0: 1.77004347, dI: 0.00035372,
      L0: -55.12002969, dL: 218.45945325,
      w0: 44.96476227, dw: -0.32241464,
      O0: 131.78422574, dO: -0.00508664,
      b: -0.00041348, c: 0.68346318, s: -0.10162547, f: 7.67025000
    }
  };

  function heliocentricEcliptic(name, T) {
    const el = PLANET_ELEMENTS[name];
    const a = el.a0 + el.da * T;
    const e = el.e0 + el.de * T;
    const I = (el.I0 + el.dI * T) * DEG2RAD;
    const L = el.L0 + el.dL * T;
    const wBar = el.w0 + el.dw * T;
    const O = (el.O0 + el.dO * T) * DEG2RAD;
    const w = (wBar - (el.O0 + el.dO * T)) * DEG2RAD;

    const Mdeg = normDegSigned(
      L - wBar + el.b * T * T + el.c * Math.cos(el.f * T * DEG2RAD) + el.s * Math.sin(el.f * T * DEG2RAD)
    );
    const M = Mdeg * DEG2RAD;

    // Solve Kepler's equation M = E - e * sin(E)
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 8; i++) {
      const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
      E -= dE;
      if (Math.abs(dE) < 1e-11) break;
    }

    const xp = a * (Math.cos(E) - e);
    const yp = a * Math.sqrt(1 - e * e) * Math.sin(E);

    const cosO = Math.cos(O), sinO = Math.sin(O);
    const cosw = Math.cos(w), sinw = Math.sin(w);
    const cosI = Math.cos(I), sinI = Math.sin(I);

    const x = (cosw * cosO - sinw * sinO * cosI) * xp + (-sinw * cosO - cosw * sinO * cosI) * yp;
    const y = (cosw * sinO + sinw * cosO * cosI) * xp + (-sinw * sinO + cosw * cosO * cosI) * yp;
    const z = (sinw * sinI) * xp + (cosw * sinI) * yp;

    return { x, y, z, r: Math.sqrt(x * x + y * y + z * z) };
  }

  function eclipticToEquatorial(x, y, z, T) {
    const eps = obliquityDeg(T) * DEG2RAD;
    const xe = x;
    const ye = y * Math.cos(eps) - z * Math.sin(eps);
    const ze = y * Math.sin(eps) + z * Math.cos(eps);
    const dist = Math.sqrt(xe * xe + ye * ye + ze * ze);
    const ra = normHours(Math.atan2(ye, xe) * RAD2DEG / 15);
    const dec = Math.atan2(ze, Math.sqrt(xe * xe + ye * ye)) * RAD2DEG;
    return { ra, dec, dist };
  }

  // Sun geocentric equatorial position
  function getSunPosition(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const earth = heliocentricEcliptic('Earth', T);
    const eq = eclipticToEquatorial(-earth.x, -earth.y, -earth.z, T);
    const eclLon = normDeg(Math.atan2(-earth.y, -earth.x) * RAD2DEG);
    return {
      name: 'Sun',
      ra: eq.ra,
      dec: eq.dec,
      dist: eq.dist,
      eclLon,
      eclLat: 0,
      mag: -26.74
    };
  }

  // Moon geocentric equatorial position & phase (Meeus Ch. 47 simplified high-precision)
  function getMoonPosition(jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const T2 = T * T;
    const T3 = T2 * T;
    const T4 = T3 * T;

    const Lp = normDeg(218.3164477 + 481267.88123421 * T - 0.0015786 * T2 + T3 / 538841 - T4 / 65194000);
    const D = normDeg(297.8501921 + 445267.1114034 * T - 0.0018819 * T2 + T3 / 545868 - T4 / 113065000);
    const M = normDeg(357.5291092 + 35999.0502909 * T - 0.0001536 * T2 + T3 / 24490000);
    const Mp = normDeg(134.9633964 + 477198.8675055 * T + 0.0087414 * T2 + T3 / 69699 - T4 / 14712000);
    const F = normDeg(93.2720950 + 483202.0175233 * T - 0.0036539 * T2 - T3 / 3526000 + T4 / 863310000);

    const Dr = D * DEG2RAD, Mr = M * DEG2RAD, Mpr = Mp * DEG2RAD, Fr = F * DEG2RAD;

    // Principal periodic terms for longitude (in 0.000001 deg)
    let sumL =
      6288774 * Math.sin(Mpr) +
      1274027 * Math.sin(2 * Dr - Mpr) +
      658314 * Math.sin(2 * Dr) +
      213618 * Math.sin(2 * Mpr) -
      185116 * Math.sin(Mr) -
      114332 * Math.sin(2 * Fr) +
      58793 * Math.sin(2 * Dr - 2 * Mpr) +
      57066 * Math.sin(2 * Dr - Mr - Mpr) +
      53322 * Math.sin(2 * Dr + Mpr) +
      45758 * Math.sin(2 * Dr - Mr) -
      40923 * Math.sin(Mr - Mpr) -
      34720 * Math.sin(Dr) -
      30383 * Math.sin(Mr + Mpr) +
      15327 * Math.sin(2 * Dr - 2 * Fr) -
      12528 * Math.sin(Mpr + 2 * Fr) +
      10980 * Math.sin(Mpr - 2 * Fr) +
      10675 * Math.sin(4 * Dr - Mpr) +
      10034 * Math.sin(3 * Mpr) +
      8548 * Math.sin(4 * Dr - 2 * Mpr) -
      7888 * Math.sin(2 * Dr + Mr - Mpr) -
      6766 * Math.sin(2 * Dr + Mr) -
      5163 * Math.sin(Dr - Mpr) +
      4987 * Math.sin(Dr + Mr) +
      4036 * Math.sin(2 * Dr - Mr + Mpr);

    // Principal periodic terms for latitude (in 0.000001 deg)
    let sumB =
      5128122 * Math.sin(Fr) +
      280602 * Math.sin(Mpr + Fr) +
      277693 * Math.sin(Mpr - Fr) +
      173237 * Math.sin(2 * Dr - Fr) +
      55413 * Math.sin(2 * Dr - Mpr + Fr) +
      46271 * Math.sin(2 * Dr - Mpr - Fr) +
      32573 * Math.sin(2 * Dr + Fr) +
      17198 * Math.sin(2 * Mpr + Fr) +
      9266 * Math.sin(2 * Dr + Mpr - Fr) +
      8822 * Math.sin(2 * Mpr - Fr) +
      8216 * Math.sin(2 * Dr - Mr - Fr) +
      4324 * Math.sin(2 * Dr - 2 * Mpr - Fr) +
      4200 * Math.sin(2 * Dr + Mpr + Fr);

    // Principal periodic terms for distance (km)
    let sumR =
      -20905355 * Math.cos(Mpr) -
      3699111 * Math.cos(2 * Dr - Mpr) -
      2955968 * Math.cos(2 * Dr) -
      569925 * Math.cos(2 * Mpr) +
      48888 * Math.cos(Mr) -
      3149 * Math.cos(2 * Fr) +
      246158 * Math.cos(2 * Dr - 2 * Mpr) -
      152138 * Math.cos(2 * Dr - Mr - Mpr) -
      170733 * Math.cos(2 * Dr + Mpr) -
      204586 * Math.cos(2 * Dr - Mr) -
      129620 * Math.cos(Mr - Mpr) +
      108743 * Math.cos(Dr) +
      104755 * Math.cos(Mr + Mpr);

    const lambda = normDeg(Lp + sumL / 1000000) * DEG2RAD;
    const beta = (sumB / 1000000) * DEG2RAD;
    const distKm = 385000.56 + sumR / 1000;
    const eps = obliquityDeg(T) * DEG2RAD;

    const sinL = Math.sin(lambda), cosL = Math.cos(lambda);
    const sinB = Math.sin(beta), cosB = Math.cos(beta);
    const sinE = Math.sin(eps), cosE = Math.cos(eps);

    const ra = normHours(Math.atan2(sinL * cosE - Math.tan(beta) * sinE, cosL) * RAD2DEG / 15);
    const dec = Math.asin(sinB * cosE + cosB * sinE * sinL) * RAD2DEG;

    const sun = getSunPosition(jd);
    // Elongation & phase angle
    const cosPsi = Math.sin(sun.dec * DEG2RAD) * Math.sin(dec * DEG2RAD) +
      Math.cos(sun.dec * DEG2RAD) * Math.cos(dec * DEG2RAD) * Math.cos((sun.ra - ra) * 15 * DEG2RAD);
    const psi = Math.acos(Math.max(-1, Math.min(1, cosPsi))); // geocentric elongation
    const distAU = distKm / 149597870.7;
    const inc = Math.atan2(sun.dist * Math.sin(psi), distAU - sun.dist * Math.cos(psi));
    const illumination = (1 + Math.cos(inc)) / 2;

    // Determine waxing vs waning using lunar phase angle D
    const moonAgeAngle = normDeg(lambda * RAD2DEG - sun.eclLon); // 0 = New, 90 = First Quarter, 180 = Full, 270 = Last Quarter
    let phaseName = 'New Moon';
    if (moonAgeAngle < 6 || moonAgeAngle >= 354) phaseName = 'New Moon';
    else if (moonAgeAngle < 84) phaseName = 'Waxing Crescent';
    else if (moonAgeAngle < 96) phaseName = 'First Quarter';
    else if (moonAgeAngle < 174) phaseName = 'Waxing Gibbous';
    else if (moonAgeAngle < 186) phaseName = 'Full Moon';
    else if (moonAgeAngle < 264) phaseName = 'Waning Gibbous';
    else if (moonAgeAngle < 276) phaseName = 'Last Quarter';
    else phaseName = 'Waning Crescent';

    const mag = -12.7 + 2.5 * Math.log10(Math.max(0.01, illumination)) * -1;

    return {
      name: 'Moon',
      ra,
      dec,
      dist: distAU,
      distKm,
      illumination,
      illuminationPct: +(illumination * 100).toFixed(1),
      phaseAngle: moonAgeAngle,
      phaseName,
      waxing: moonAgeAngle < 180,
      mag: -12.7 + (1 - illumination) * 4.5,
      parallaxDeg: Math.asin(6378.14 / distKm) * RAD2DEG
    };
  }

  function getPlanetPosition(name, jd) {
    const T = (jd - 2451545.0) / 36525.0;
    const earth = heliocentricEcliptic('Earth', T);
    const p = heliocentricEcliptic(name, T);

    const dx = p.x - earth.x;
    const dy = p.y - earth.y;
    const dz = p.z - earth.z;
    const eq = eclipticToEquatorial(dx, dy, dz, T);

    const sun = getSunPosition(jd);
    const R = earth.r;
    const r = p.r;
    const Delta = eq.dist;

    // Phase angle i and solar elongation
    const cosPhase = Math.max(-1, Math.min(1, (r * r + Delta * Delta - R * R) / (2 * r * Delta)));
    const phaseDeg = Math.acos(cosPhase) * RAD2DEG;
    const cosElong = Math.max(-1, Math.min(1, (R * R + Delta * Delta - r * r) / (2 * R * Delta)));
    const elongationDeg = Math.acos(cosElong) * RAD2DEG;

    // Approximate visual magnitude (Meeus / Mallama-Hilton formulas)
    let mag = 0;
    const ph = phaseDeg;
    if (name === 'Mercury') {
      mag = -0.36 + 3.80 * (ph / 100) - 2.73 * Math.pow(ph / 100, 2) + 2.00 * Math.pow(ph / 100, 3) + 5 * Math.log10(r * Delta);
    } else if (name === 'Venus') {
      mag = -4.40 + 0.09 * (ph / 100) + 2.39 * Math.pow(ph / 100, 2) - 0.65 * Math.pow(ph / 100, 3) + 5 * Math.log10(r * Delta);
    } else if (name === 'Mars') {
      mag = -1.52 + 0.016 * ph + 5 * Math.log10(r * Delta);
    } else if (name === 'Jupiter') {
      mag = -9.40 + 0.005 * ph + 5 * Math.log10(r * Delta);
    } else if (name === 'Saturn') {
      mag = -8.88 + 0.044 * ph + 5 * Math.log10(r * Delta) - 0.3; // avg ring tilt boost
    } else if (name === 'Uranus') {
      mag = -7.19 + 0.002 * ph + 5 * Math.log10(r * Delta);
    } else if (name === 'Neptune') {
      mag = -6.87 + 5 * Math.log10(r * Delta);
    }

    // Determine morning vs evening side using ecliptic longitude relative to Sun
    const sunLon = normDeg(Math.atan2(-earth.y, -earth.x) * RAD2DEG);
    const pLon = normDeg(Math.atan2(dy, dx) * RAD2DEG);
    const relLon = normDegSigned(pLon - sunLon); // > 0 => East of Sun (Evening sky), < 0 => West of Sun (Morning sky)

    return {
      name,
      ra: eq.ra,
      dec: eq.dec,
      dist: Delta,
      helioDist: r,
      mag: +mag.toFixed(1),
      elongationDeg: +elongationDeg.toFixed(1),
      phaseDeg: +phaseDeg.toFixed(1),
      isEvening: relLon > 0,
      relLon
    };
  }

  // Equatorial (ra in hours, dec in deg) -> Horizontal (alt in deg, az in deg 0=N, 90=E, 180=S, 270=W)
  function equatorialToHorizontal(raHours, decDeg, jd, latDeg, lonDeg) {
    const lst = normDeg(gmstDeg(jd) + lonDeg);
    const ha = (lst - raHours * 15) * DEG2RAD;
    const dec = decDeg * DEG2RAD;
    const lat = latDeg * DEG2RAD;

    const sinAlt = Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha);
    const altRad = Math.asin(Math.max(-1, Math.min(1, sinAlt)));
    const cosAz = (Math.sin(dec) - Math.sin(lat) * sinAlt) / (Math.cos(lat) * Math.cos(altRad) + 1e-12);
    let azRad = Math.acos(Math.max(-1, Math.min(1, cosAz)));
    if (Math.sin(ha) > 0) azRad = 2 * Math.PI - azRad;

    const alt = altRad * RAD2DEG;
    return {
      alt,
      az: normDeg(azRad * RAD2DEG)
    };
  }

  // Approximate refraction correction for apparent altitude near horizon
  function refractedAltitude(trueAltDeg) {
    if (trueAltDeg < -2) return trueAltDeg;
    const h = trueAltDeg;
    const R = 1.02 / Math.tan((h + 10.3 / (h + 5.11)) * DEG2RAD) / 60;
    return h + R;
  }

  function getBodyPosition(name, jd) {
    if (name === 'Sun') return getSunPosition(jd);
    if (name === 'Moon') return getMoonPosition(jd);
    return getPlanetPosition(name, jd);
  }

  // Standard horizon altitude threshold (in degrees) for Rise/Set:
  // Sun: -0.833 deg (refraction + semi-diameter)
  // Planets/Stars: -0.5667 deg (refraction 34')
  // Moon: +0.125 deg (refraction 34' - parallax ~57' + semi-diameter ~15')
  function getTargetAlt(name) {
    if (name === 'Sun') return -0.8333;
    if (name === 'Moon') return 0.125;
    return -0.5667;
  }

  // Get UTC timestamp for local midnight (00:00:00) of YYYY-MM-DD in an IANA timezone
  function getLocalMidnightMs(year, month, day, timeZone) {
    // Initial guess in UTC
    const utcGuess = Date.UTC(year, month - 1, day, 0, 0, 0);
    const tzOffsetMin = getTimezoneOffsetMinutes(utcGuess, timeZone);
    let midnight = utcGuess - tzOffsetMin * 60000;
    // Refine once in case DST boundary crossed between UTC guess and local midnight
    const tzOffsetMin2 = getTimezoneOffsetMinutes(midnight, timeZone);
    if (tzOffsetMin2 !== tzOffsetMin) {
      midnight = utcGuess - tzOffsetMin2 * 60000;
    }
    return midnight;
  }

  function getTimezoneOffsetMinutes(ms, timeZone) {
    try {
      const d = new Date(ms);
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(d);
      const map = {};
      for (const p of parts) map[p.type] = p.value;
      const asUTC = Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute, +map.second);
      return Math.round((asUTC - ms) / 60000);
    } catch (e) {
      return -new Date(ms).getTimezoneOffset();
    }
  }

  function formatLocalParts(ms, timeZone) {
    try {
      const d = new Date(ms);
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone,
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23'
      }).formatToParts(d);
      const map = {};
      for (const p of parts) map[p.type] = p.value;
      const monthNum = new Intl.DateTimeFormat('en-GB', { timeZone, month: '2-digit' }).format(d);
      return {
        weekday: map.weekday,
        day: map.day,
        month: map.month,
        monthNum,
        year: map.year,
        hour: map.hour,
        minute: map.minute,
        hm: `${map.hour}:${map.minute}`,
        dayHm: `${map.weekday} ${map.hour}:${map.minute}`,
        dateShort: `${map.day} ${map.month}`,
        weekdayDate: `${map.weekday}, ${map.day} ${map.month}`
      };
    } catch (e) {
      const d = new Date(ms);
      const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const weekday = weekdays[d.getDay()];
      const month = months[d.getMonth()];
      const day = String(d.getDate()).padStart(2, '0');
      const hm = d.toTimeString().slice(0, 5);
      return {
        weekday,
        day,
        month,
        monthNum: String(d.getMonth() + 1).padStart(2, '0'),
        year: String(d.getFullYear()),
        hour: hm.slice(0, 2),
        minute: hm.slice(3, 5),
        hm,
        dayHm: `${weekday} ${hm}`,
        dateShort: `${day} ${month}`,
        weekdayDate: `${weekday}, ${day} ${month}`
      };
    }
  }

  /**
   * Scan a time window [startMs, endMs] in fine steps and refine Rise, Set, and Meridian Transit
   * crossings using Brent/bisection interpolation.
   */
  function findRiseSetTransit(name, startMs, endMs, lat, lon, customAltDeg) {
    const h0 = customAltDeg !== undefined ? customAltDeg : getTargetAlt(name);
    const stepMs = 15 * 60000; // 15-minute scan steps
    const rises = [];
    const sets = [];
    const transits = [];

    function evalAlt(ms) {
      const jd = toJulianDate(ms);
      const pos = getBodyPosition(name, jd);
      const hor = equatorialToHorizontal(pos.ra, pos.dec, jd, lat, lon);
      return hor.alt - h0;
    }

    function evalHA(ms) {
      const jd = toJulianDate(ms);
      const pos = getBodyPosition(name, jd);
      const lst = normDeg(gmstDeg(jd) + lon);
      return normDegSigned(lst - pos.ra * 15);
    }

    function bisect(fn, t1, t2) {
      let a = t1, b = t2;
      let fa = fn(a);
      for (let i = 0; i < 18; i++) {
        const m = 0.5 * (a + b);
        const fm = fn(m);
        if (fa * fm <= 0) {
          b = m;
        } else {
          a = m;
          fa = fm;
        }
      }
      return 0.5 * (a + b);
    }

    let prevT = startMs;
    let prevAlt = evalAlt(prevT);
    let prevHA = evalHA(prevT);

    for (let t = startMs + stepMs; t <= endMs + 1; t += stepMs) {
      const curT = Math.min(t, endMs);
      const curAlt = evalAlt(curT);
      const curHA = evalHA(curT);

      if (prevAlt < 0 && curAlt >= 0) {
        rises.push(bisect(evalAlt, prevT, curT));
      } else if (prevAlt >= 0 && curAlt < 0) {
        sets.push(bisect(evalAlt, prevT, curT));
      }

      // Upper meridian transit: HA crosses from negative to positive around 0 deg
      if (prevHA < 0 && curHA >= 0 && Math.abs(curHA - prevHA) < 90) {
        const tm = bisect(evalHA, prevT, curT);
        if (evalAlt(tm) > -89) transits.push(tm);
      }

      prevT = curT;
      prevAlt = curAlt;
      prevHA = curHA;
    }

    return { rises, sets, transits };
  }

  /**
   * Compute Sunset, Nautical Twilight End/Start, Sunrise, and Night Duration
   * for the night starting on local date (year, month, day) and ending next morning.
   */
  function getNightTwilightInfo(year, month, day, lat, lon, timeZone) {
    const dayStartMs = getLocalMidnightMs(year, month, day, timeZone);
    // Search from noon on Day 1 to noon on Day 2
    const noon1 = dayStartMs + 12 * 3600000;
    const noon2 = dayStartMs + 36 * 3600000;

    const sunHorizon = findRiseSetTransit('Sun', noon1, noon2, lat, lon, -0.8333);
    const nautical = findRiseSetTransit('Sun', noon1, noon2, lat, lon, -12.0);
    const civil = findRiseSetTransit('Sun', noon1, noon2, lat, lon, -6.0);
    const astro = findRiseSetTransit('Sun', noon1, noon2, lat, lon, -18.0);

    const sunsetMs = sunHorizon.sets[0] || null;
    const sunriseMs = sunHorizon.rises[0] || null;
    const nauticalEndMs = nautical.sets[0] || null;
    const nauticalStartMs = nautical.rises[0] || null;
    const civilEndMs = civil.sets[0] || null;
    const civilStartMs = civil.rises[0] || null;
    const astroEndMs = astro.sets[0] || null;
    const astroStartMs = astro.rises[0] || null;

    let nightDurationMin = null;
    if (sunsetMs && sunriseMs) {
      nightDurationMin = Math.round((sunriseMs - sunsetMs) / 60000);
    }

    // Moon phase at midnight between Day 1 and Day 2
    const midnightBetween = dayStartMs + 24 * 3600000;
    const moon = getMoonPosition(toJulianDate(midnightBetween));

    return {
      sunsetMs,
      sunriseMs,
      nauticalEndMs,
      nauticalStartMs,
      civilEndMs,
      civilStartMs,
      astroEndMs,
      astroStartMs,
      nightDurationMin,
      moon,
      dayStartMs
    };
  }

  /**
   * Compute planet table row (for the civil date window or tonight's night window)
   * matching the timeanddate style:
   * - If a planet rises on Day 1 evening and sets on Day 2 morning, show Mon 22:17 -> Tue 11:00.
   * - Otherwise show its rise/set/meridian around the selected date.
   */
  function getPlanetsForDate(year, month, day, lat, lon, timeZone) {
    const dayStartMs = getLocalMidnightMs(year, month, day, timeZone);
    const night = getNightTwilightInfo(year, month, day, lat, lon, timeZone);
    const sunsetMs = night.sunsetMs || (dayStartMs + 18 * 3600000);
    const sunriseMs = night.sunriseMs || (dayStartMs + 30 * 3600000);
    const nautEnd = night.nauticalEndMs || (sunsetMs + 50 * 60000);
    const nautStart = night.nauticalStartMs || (sunriseMs - 50 * 60000);

    // Search window from 06:00 on Day 1 to 18:00 on Day 2 (36 hours) so evening rises + next-day sets pair cleanly
    const searchStart = dayStartMs + 6 * 3600000;
    const searchEnd = dayStartMs + 42 * 3600000;
    const dayEndMs = dayStartMs + 24 * 3600000;

    const planets = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];

    return planets.map(name => {
      const events = findRiseSetTransit(name, searchStart, searchEnd, lat, lon);

      // Pair rise -> set -> meridian intelligently for the night of Day 1 -> Day 2:
      // Prefer a rise that happens on Day 1 (or early Day 2 morning if daytime/morning planet),
      // and the corresponding set and transit!
      let riseMs = null;
      let setMs = null;
      let meridianMs = null;

      // Sample position at midnight of the night (00:00 of Day 2)
      const midnightMs = dayStartMs + 24 * 3600000;
      const posMidnight = getPlanetPosition(name, toJulianDate(midnightMs));

      // Check which rise is most relevant to the night of Day 1 -> Day 2
      // If there's a rise between Day 1 12:00 and Day 2 10:00, pick that; else pick the first rise in [dayStartMs, dayStartMs + 36h]
      const afternoonDay1 = dayStartMs + 11 * 3600000;
      const morningDay2 = dayStartMs + 35 * 3600000;

      riseMs = events.rises.find(t => t >= afternoonDay1 && t <= morningDay2) ||
               events.rises.find(t => t >= dayStartMs && t <= dayStartMs + 30 * 3600000) ||
               events.rises[0] || null;

      if (riseMs !== null) {
        setMs = events.sets.find(t => t > riseMs) || events.sets[0] || null;
        meridianMs = events.transits.find(t => t > riseMs && (!setMs || t < setMs)) ||
                     events.transits.find(t => t >= afternoonDay1) ||
                     events.transits[0] || null;
      } else {
        // Circumpolar or never rises
        setMs = events.sets[0] || null;
        meridianMs = events.transits[0] || null;
      }

      // Evaluate dark-sky visibility during [sunsetMs, sunriseMs]
      let darkMinutes = 0;
      let twilightMinutes = 0;
      let maxAltNight = -90;
      const sampleStep = 10 * 60000;

      for (let t = sunsetMs; t <= sunriseMs; t += sampleStep) {
        const jd = toJulianDate(t);
        const pos = getPlanetPosition(name, jd);
        const hor = equatorialToHorizontal(pos.ra, pos.dec, jd, lat, lon);
        if (hor.alt > maxAltNight) maxAltNight = hor.alt;
        if (hor.alt > 2) {
          if (t >= nautEnd && t <= nautStart) {
            darkMinutes += 10;
          } else {
            twilightMinutes += 10;
          }
        }
      }

      // Determine visibility comment & Tonight's Sky description
      const elong = posMidnight.elongationDeg;
      const mag = posMidnight.mag;
      let comment = 'Difficult to see';
      let tip = '';
      let isBinoculars = name === 'Uranus' || name === 'Neptune';

      if (maxAltNight < 1 || elong < 10) {
        comment = 'Not visible';
        tip = 'Too close to the Sun to observe.';
      } else if (elong < 18 || (darkMinutes < 20 && twilightMinutes < 45)) {
        comment = 'Difficult to see';
        tip = posMidnight.isEvening
          ? 'Fairly close to the Sun. Visible low in the west shortly after sunset.'
          : 'Fairly close to the Sun. Visible only before sunrise and/or after sunset.';
      } else if (name === 'Neptune') {
        comment = darkMinutes > 120 ? 'Difficult to see' : 'Difficult to see';
        tip = darkMinutes > 180
          ? 'Up in the evening/night, but faint (mag ' + mag + '). Needs binoculars or a telescope.'
          : 'Faint outer planet. Use binoculars or a telescope away from city lights.';
      } else if (name === 'Uranus') {
        comment = darkMinutes > 180 ? 'Average visibility' : 'Difficult to see';
        tip = darkMinutes > 240
          ? 'Up most of the night. Bring binoculars.'
          : 'Visible in dark skies with binoculars.';
      } else if (darkMinutes >= 240 && mag <= 1.2) {
        comment = 'Perfect visibility';
      } else if (darkMinutes >= 100 || (mag <= -3.0 && elong >= 25)) {
        comment = mag <= -3.0 && darkMinutes < 180 ? 'Great visibility' : 'Perfect visibility';
      } else if (darkMinutes >= 30 || (twilightMinutes >= 35 && mag <= 0.5)) {
        comment = mag <= -2.5 ? 'Great visibility' : 'Average visibility';
      } else {
        comment = 'Difficult to see';
      }

      if (!tip) {
        if (darkMinutes >= 360) {
          tip = isBinoculars ? 'Up most of the night. Bring binoculars.' : 'Visible through most of the night.';
        } else if (riseMs && riseMs > sunsetMs + 30 * 60000 && riseMs < sunriseMs - 60 * 60000) {
          const riseLocalHr = ((riseMs - dayStartMs) / 3600000) % 24;
          if (riseLocalHr >= 20 || riseLocalHr < 4) {
            tip = riseLocalHr < 23 ? 'View in the early morning.' : 'View before sunrise.';
          } else {
            tip = 'View after sunset.';
          }
        } else if (setMs && setMs > sunsetMs && setMs < sunriseMs - 60 * 60000) {
          tip = 'View after sunset.';
        } else if (riseMs && riseMs >= sunriseMs - 240 * 60000 && riseMs < sunriseMs) {
          tip = 'View before sunrise.';
        } else {
          tip = posMidnight.isEvening ? 'View after sunset.' : 'View before sunrise.';
        }
      }

      // Key highlight event for Tonight's Sky (Rise or Set arrow)
      // If it rises during the night (between sunset-3h and sunrise), show ↑rise; else if it sets during the night, show ↓set; else ↑rise
      let tonightEventType = 'rise';
      let tonightEventMs = riseMs;
      if (riseMs && riseMs >= sunsetMs && riseMs <= sunriseMs) {
        tonightEventType = 'rise';
        tonightEventMs = riseMs;
      } else if (setMs && setMs >= sunsetMs && setMs <= sunriseMs) {
        tonightEventType = 'set';
        tonightEventMs = setMs;
      } else if (riseMs) {
        tonightEventType = 'rise';
        tonightEventMs = riseMs;
      } else if (setMs) {
        tonightEventType = 'set';
        tonightEventMs = setMs;
      }

      return {
        name,
        riseMs,
        setMs,
        meridianMs,
        riseText: riseMs ? formatLocalParts(riseMs, timeZone).dayHm : '—',
        setText: setMs ? formatLocalParts(setMs, timeZone).dayHm : '—',
        meridianText: meridianMs ? formatLocalParts(meridianMs, timeZone).dayHm : '—',
        tonightEventType,
        tonightEventMs,
        tonightEventDate: tonightEventMs ? formatLocalParts(tonightEventMs, timeZone).weekdayDate : '',
        tonightEventTime: tonightEventMs ? formatLocalParts(tonightEventMs, timeZone).hm : '—',
        comment,
        tip,
        maxAltNight: Math.round(maxAltNight),
        darkHours: +(darkMinutes / 60).toFixed(1),
        pos: posMidnight
      };
    });
  }

  // Rough IAU constellation centers for labeling which constellation a planet/body is in
  const CONSTELLATION_CENTERS = [
    ['Andromeda', 0.8, 38], ['Aquarius', 22.3, -10], ['Aquila', 19.6, 4], ['Aries', 2.6, 21],
    ['Auriga', 6.0, 42], ['Bootes', 14.7, 31], ['Cancer', 8.6, 20], ['Canis Major', 6.8, -22],
    ['Canis Minor', 7.6, 6], ['Capricornus', 21.0, -18], ['Cassiopeia', 1.2, 62], ['Centaurus', 13.0, -47],
    ['Cepheus', 22.0, 70], ['Cetus', 1.8, -8], ['Corona Borealis', 15.8, 32], ['Corvus', 12.4, -18],
    ['Cygnus', 20.6, 44], ['Draco', 15.0, 67], ['Eridanus', 3.4, -28], ['Gemini', 7.1, 23],
    ['Hercules', 17.3, 27], ['Hydra', 10.6, -15], ['Leo', 10.6, 15], ['Leo Minor', 10.2, 32],
    ['Libra', 15.2, -15], ['Lyra', 18.8, 37], ['Ophiuchus', 17.4, -8], ['Orion', 5.5, 5],
    ['Pegasus', 22.7, 19], ['Perseus', 3.4, 45], ['Pisces', 0.4, 13], ['Piscis Austrinus', 22.3, -31],
    ['Puppis', 7.3, -31], ['Sagittarius', 19.0, -28], ['Scorpius', 16.9, -27], ['Serpens', 16.5, 5],
    ['Taurus', 4.6, 18], ['Triangulum', 2.1, 32], ['Ursa Major', 11.2, 52], ['Ursa Minor', 15.0, 78],
    ['Virgo', 13.4, -4]
  ];

  function findApproxConstellation(raHours, decDeg) {
    let best = 'Unknown';
    let bestDist = Infinity;
    const raRad = raHours * 15 * DEG2RAD;
    const decRad = decDeg * DEG2RAD;
    for (const [name, cRa, cDec] of CONSTELLATION_CENTERS) {
      const cRaRad = cRa * 15 * DEG2RAD;
      const cDecRad = cDec * DEG2RAD;
      const d = Math.acos(Math.max(-1, Math.min(1,
        Math.sin(decRad) * Math.sin(cDecRad) + Math.cos(decRad) * Math.cos(cDecRad) * Math.cos(raRad - cRaRad)
      )));
      if (d < bestDist) {
        bestDist = d;
        best = name;
      }
    }
    return best;
  }

  function formatRA(raHours) {
    const h = Math.floor(raHours);
    const mFloat = (raHours - h) * 60;
    const m = Math.floor(mFloat);
    const s = Math.round((mFloat - m) * 60);
    return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s % 60).padStart(2, '0')}s`;
  }

  function formatDec(decDeg) {
    const sign = decDeg >= 0 ? '+' : '−';
    const abs = Math.abs(decDeg);
    const d = Math.floor(abs);
    const m = Math.round((abs - d) * 60);
    return `${sign}${d}° ${String(m % 60).padStart(2, '0')}′`;
  }

  function compassDirection(azDeg) {
    const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return dirs[Math.round(normDeg(azDeg) / 22.5) % 16];
  }

  global.AstroEngine = {
    DEG2RAD,
    RAD2DEG,
    normDeg,
    normHours,
    toJulianDate,
    fromJulianDate,
    gmstDeg,
    getSunPosition,
    getMoonPosition,
    getPlanetPosition,
    getBodyPosition,
    equatorialToHorizontal,
    refractedAltitude,
    getLocalMidnightMs,
    getTimezoneOffsetMinutes,
    formatLocalParts,
    findRiseSetTransit,
    getNightTwilightInfo,
    getPlanetsForDate,
    findApproxConstellation,
    formatRA,
    formatDec,
    compassDirection
  };
})(window);
