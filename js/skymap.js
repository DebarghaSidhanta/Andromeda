
(function (global) {
  'use strict';

  const { DEG2RAD, RAD2DEG, normDeg, toJulianDate, getBodyPosition, equatorialToHorizontal, findApproxConstellation, formatRA, formatDec, compassDirection } = global.AstroEngine;
  const { STARS, STAR_MAP, BG_STARS, CONSTELLATIONS, ASTERISMS, DEEP_SKY, getConstellationCenter } = global.SkyCatalog;

  const PLANET_COLORS = {
    Sun: '#ffd966',
    Moon: '#eef2f7',
    Mercury: '#c7a47e',
    Venus: '#fff1c9',
    Mars: '#e06b47',
    Jupiter: '#e2c295',
    Saturn: '#e8d08b',
    Uranus: '#8be0e8',
    Neptune: '#5b8cff'
  };

  function bvToColor(bv) {
    if (bv < 0.0) return '#bfd8ff';
    if (bv < 0.4) return '#e8f0ff';
    if (bv < 0.8) return '#fff8ea';
    if (bv < 1.3) return '#ffd7a1';
    return '#ffb17a';
  }

  function hexToRgba(hex, alpha) {
    if (typeof hex !== 'string') return `rgba(255, 255, 255, ${alpha})`;
    const clean = hex.trim().replace(/^#/, '');
    let r = 255, g = 255, b = 255;
    if (clean.length === 3) {
      r = parseInt(clean[0] + clean[0], 16);
      g = parseInt(clean[1] + clean[1], 16);
      b = parseInt(clean[2] + clean[2], 16);
    } else if (clean.length >= 6) {
      r = parseInt(clean.slice(0, 2), 16);
      g = parseInt(clean.slice(2, 4), 16);
      b = parseInt(clean.slice(4, 6), 16);
    }
    if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) {
      return `rgba(255, 255, 255, ${alpha})`;
    }
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  class NightSkyMap {
    constructor(canvas, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.lat = options.lat ?? 22.5726;
      this.lon = options.lon ?? 88.3639;
      this.timeMs = options.timeMs ?? Date.now();
      this.timeZone = options.timeZone ?? 'Asia/Kolkata';

      // Camera view center in Alt/Az
      this.viewAz = 18;    // 0=N, 90=E, 180=S, 270=W
      this.viewAlt = 26;   // degrees above horizon
      this.fovDeg = 86;    // field of view scale

      this.showConstellations = true;
      this.showLabels = true;
      this.showAsterisms = false;
      this.showGrid = false;
      this.showEcliptic = true;
      this.showEquator = false;
      this.showMeridian = false;
      this.nightVision = false;

      this._animFrame = null;

      this.selectedObject = null;
      this.hoveredObject = null;
      this.hitTargets = [];

      this.onSelectObject = options.onSelectObject || (() => {});
      this.onViewChange = options.onViewChange || (() => {});

      this._isDragging = false;
      this._dragMoved = false;
      this._lastX = 0;
      this._lastY = 0;
      this._activePointers = new Map();
      this._lastPinchDist = null;

      this._bindEvents();
      this.resize();
      this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
    }

    setLocation(lat, lon, timeZone) {
      this.lat = lat;
      this.lon = lon;
      this.timeZone = timeZone;
      this.render();
    }

    setTime(timeMs) {
      this.timeMs = timeMs;
      this.render();
    }

    cancelAnimation() {
      if (this._animFrame !== null) {
        cancelAnimationFrame(this._animFrame);
        this._animFrame = null;
      }
    }

    setView(az, alt, fov) {
      this.cancelAnimation();
      this.viewAz = normDeg(az);
      this.viewAlt = Math.max(-10, Math.min(89, alt));
      if (fov !== undefined) this.fovDeg = Math.max(20, Math.min(135, fov));
      this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
      this.render();
    }

    animateToView(targetAz, targetAlt, targetFov = this.fovDeg, durationMs = 680) {
      this.cancelAnimation();
      const startAz = this.viewAz;
      const startAlt = this.viewAlt;
      const startFov = this.fovDeg;

      // Shortest angular path around 360°
      const endAz = normDeg(targetAz);
      let deltaAz = ((endAz - startAz + 540) % 360) - 180;
      const clampedAlt = Math.max(-10, Math.min(89, targetAlt));
      const clampedFov = Math.max(20, Math.min(135, targetFov));
      const startTime = performance.now();

      const easeOutCubic = t => 1 - Math.pow(1 - t, 3);

      const step = now => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = easeOutCubic(progress);

        this.viewAz = normDeg(startAz + deltaAz * eased);
        this.viewAlt = startAlt + (clampedAlt - startAlt) * eased;
        this.fovDeg = startFov + (clampedFov - startFov) * eased;
        this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
        this.render();

        if (progress < 1) {
          this._animFrame = requestAnimationFrame(step);
        } else {
          this._animFrame = null;
        }
      };

      this._animFrame = requestAnimationFrame(step);
    }

    focusOnRaDec(ra, dec, labelObj = null, animate = true) {
      const jd = toJulianDate(this.timeMs);
      const hor = equatorialToHorizontal(ra, dec, jd, this.lat, this.lon);
      if (labelObj) {
        this.selectedObject = labelObj;
        this.onSelectObject(this._enrichObject(labelObj, jd));
      }
      const targetAlt = Math.max(5, Math.min(85, hor.alt));
      if (animate) {
        this.animateToView(hor.az, targetAlt, this.fovDeg);
      } else {
        this.setView(hor.az, targetAlt, this.fovDeg);
      }
    }

    resize() {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      this.width = Math.max(300, rect.width);
      this.height = Math.max(320, rect.height);
      this.canvas.width = Math.round(this.width * dpr);
      this.canvas.height = Math.round(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    // Stereographic projection centered at (viewAz, viewAlt)
    project(azDeg, altDeg) {
      const az0 = this.viewAz * DEG2RAD;
      const alt0 = this.viewAlt * DEG2RAD;
      const az = azDeg * DEG2RAD;
      const alt = altDeg * DEG2RAD;

      const cosAlt = Math.cos(alt);
      const sinAlt = Math.sin(alt);
      const cosAlt0 = Math.cos(alt0);
      const sinAlt0 = Math.sin(alt0);
      const dAz = az - az0;
      const cosDAz = Math.cos(dAz);

      const cosC = sinAlt0 * sinAlt + cosAlt0 * cosAlt * cosDAz;
      if (cosC <= 0.05) return null; // behind camera hemisphere

      const k = 2 / (1 + cosC);
      const x = k * cosAlt * Math.sin(dAz);
      const y = k * (cosAlt0 * sinAlt - sinAlt0 * cosAlt * cosDAz);

      const scale = Math.min(this.width, this.height) / (4 * Math.tan((this.fovDeg * DEG2RAD) / 4));
      const px = this.width * 0.5 + x * scale;
      const py = this.height * 0.52 - y * scale;

      return { x: px, y: py, visible: cosC > 0 };
    }

    _bindEvents() {
      const c = this.canvas;
      c.addEventListener('pointerdown', e => {
        this.cancelAnimation();
        this._activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (this._activePointers.size === 1) {
          this._isDragging = true;
          this._dragMoved = false;
          this._lastX = e.clientX;
          this._lastY = e.clientY;
        } else if (this._activePointers.size === 2) {
          this._isDragging = false;
          this._dragMoved = true;
          const pts = Array.from(this._activePointers.values());
          this._lastPinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        }
        try { c.setPointerCapture(e.pointerId); } catch (_) {}
      });

      c.addEventListener('pointermove', e => {
        if (this._activePointers.has(e.pointerId)) {
          this._activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        }

        // 2-finger pinch zoom on mobile
        if (this._activePointers.size === 2) {
          const pts = Array.from(this._activePointers.values());
          const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (this._lastPinchDist && dist > 10) {
            const scale = this._lastPinchDist / dist;
            this.fovDeg = Math.max(22, Math.min(130, this.fovDeg * scale));
            this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
            this.render();
          }
          this._lastPinchDist = dist;
          return;
        }

        const rect = c.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;

        if (this._isDragging) {
          const dx = e.clientX - this._lastX;
          const dy = e.clientY - this._lastY;
          if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this._dragMoved = true;
          const sensitivity = this.fovDeg / Math.min(this.width, this.height);
          this.viewAz = normDeg(this.viewAz - dx * sensitivity * 1.1);
          this.viewAlt = Math.max(-10, Math.min(89, this.viewAlt + dy * sensitivity * 1.1));
          this._lastX = e.clientX;
          this._lastY = e.clientY;
          this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
          this.render();
          return;
        }

        // Hover hit-test
        const hit = this._findHit(mx, my);
        if (hit !== this.hoveredObject) {
          this.hoveredObject = hit;
          c.style.cursor = hit ? 'pointer' : 'grab';
          this.render();
        }
      });

      const handlePointerEnd = e => {
        const wasSingle = this._activePointers.size === 1;
        this._activePointers.delete(e.pointerId);
        if (this._activePointers.size < 2) this._lastPinchDist = null;

        if (wasSingle && !this._dragMoved && e.type === 'pointerup') {
          const rect = c.getBoundingClientRect();
          const mx = e.clientX - rect.left;
          const my = e.clientY - rect.top;
          const hit = this._findHit(mx, my);
          this.selectedObject = hit;
          const jd = toJulianDate(this.timeMs);
          this.onSelectObject(hit ? this._enrichObject(hit, jd) : null);
          this.render();
        }
        this._isDragging = false;
        try { c.releasePointerCapture(e.pointerId); } catch (_) {}
      };
      c.addEventListener('pointerup', handlePointerEnd);
      c.addEventListener('pointercancel', handlePointerEnd);

      c.addEventListener('wheel', e => {
        e.preventDefault();
        const factor = e.deltaY > 0 ? 1.1 : 0.9;
        this.fovDeg = Math.max(22, Math.min(130, this.fovDeg * factor));
        this.onViewChange({ az: this.viewAz, alt: this.viewAlt, fov: this.fovDeg });
        this.render();
      }, { passive: false });
    }

    _findHit(mx, my) {
      let best = null;
      let bestDist = 18;
      for (const t of this.hitTargets) {
        const d = Math.hypot(t.x - mx, t.y - my);
        if (d < bestDist) {
          bestDist = d;
          best = t.obj;
        }
      }
      return best;
    }

    _enrichObject(obj, jd) {
      const hor = equatorialToHorizontal(obj.ra, obj.dec, jd, this.lat, this.lon);
      return {
        ...obj,
        alt: +hor.alt.toFixed(1),
        az: +hor.az.toFixed(1),
        direction: compassDirection(hor.az),
        raFormatted: formatRA(obj.ra),
        decFormatted: formatDec(obj.dec),
        constellation: obj.constellation || findApproxConstellation(obj.ra, obj.dec)
      };
    }

    render() {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      this.hitTargets = [];

      const jd = toJulianDate(this.timeMs);
      const sunPos = getBodyPosition('Sun', jd);
      const sunHor = equatorialToHorizontal(sunPos.ra, sunPos.dec, jd, this.lat, this.lon);

      // Sky background based on Sun altitude (day, twilight, deep night)
      ctx.save();
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      if (this.nightVision) {
        grad.addColorStop(0, '#140304');
        grad.addColorStop(1, '#260708');
      } else if (sunHor.alt > 2) {
        grad.addColorStop(0, '#1c4d8c');
        grad.addColorStop(1, '#588ec9');
      } else if (sunHor.alt > -6) {
        grad.addColorStop(0, '#0f1c3d');
        grad.addColorStop(0.65, '#2b3e6b');
        grad.addColorStop(1, '#7c4c47');
      } else if (sunHor.alt > -15) {
        grad.addColorStop(0, '#040710');
        grad.addColorStop(0.75, '#0b1428');
        grad.addColorStop(1, '#18294a');
      } else {
        grad.addColorStop(0, '#03050a');
        grad.addColorStop(0.8, '#060a14');
        grad.addColorStop(1, '#0e1628');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Optional Alt-Az Grid
      if (this.showGrid) {
        this._drawGrid(ctx);
      }

      // Celestial Equator
      if (this.showEquator) {
        this._drawCelestialEquator(ctx, jd);
      }

      // Local Meridian (N -> Zenith -> S)
      if (this.showMeridian) {
        this._drawLocalMeridian(ctx);
      }

      // Ecliptic line
      if (this.showEcliptic) {
        this._drawEcliptic(ctx, jd);
      }

      // Faint background stars
      const starAlphaScale = sunHor.alt > 0 ? 0.15 : sunHor.alt > -10 ? 0.55 : 1.0;
      for (const bs of BG_STARS) {
        const hor = equatorialToHorizontal(bs.ra, bs.dec, jd, this.lat, this.lon);
        if (hor.alt < -1) continue;
        const p = this.project(hor.az, hor.alt);
        if (!p || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) continue;
        const radius = Math.max(0.5, (5.8 - bs.mag) * 0.42);
        ctx.fillStyle = this.nightVision ? `rgba(255,95,95,${0.4 * starAlphaScale})` : bvToColor(bs.bv);
        ctx.globalAlpha = Math.min(0.75, (6.2 - bs.mag) / 3.8) * starAlphaScale;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Project catalog stars
      const projectedStars = {};
      for (const s of STARS) {
        const st = STAR_MAP[s[0]];
        const hor = equatorialToHorizontal(st.ra, st.dec, jd, this.lat, this.lon);
        const p = this.project(hor.az, hor.alt);
        projectedStars[st.id] = { st, hor, p };
      }

      // Draw Constellations
      if (this.showConstellations) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = this.nightVision ? 'rgba(220, 75, 75, 0.35)' : 'rgba(180, 198, 224, 0.38)';
        for (const con of CONSTELLATIONS) {
          ctx.beginPath();
          let anyLine = false;
          for (const [id1, id2] of con.lines) {
            const a = projectedStars[id1];
            const b = projectedStars[id2];
            if (!a || !b || !a.p || !b.p) continue;
            if (a.hor.alt < -5 && b.hor.alt < -5) continue;
            if (Math.hypot(a.p.x - b.p.x, a.p.y - b.p.y) > w * 0.85) continue;
            ctx.moveTo(a.p.x, a.p.y);
            ctx.lineTo(b.p.x, b.p.y);
            anyLine = true;
          }
          if (anyLine) ctx.stroke();

          // Constellation label
          if (this.showLabels) {
            const center = getConstellationCenter(con);
            const cHor = equatorialToHorizontal(center.ra, center.dec, jd, this.lat, this.lon);
            if (cHor.alt > 2) {
              const cp = this.project(cHor.az, cHor.alt);
              if (cp && cp.x > 25 && cp.x < w - 25 && cp.y > 25 && cp.y < h - 35) {
                ctx.font = '500 11.5px "Segoe UI", system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillStyle = this.nightVision ? 'rgba(255,120,120,0.65)' : 'rgba(195, 206, 224, 0.65)';
                ctx.fillText(con.name, cp.x, cp.y);
                this.hitTargets.push({
                  x: cp.x,
                  y: cp.y,
                  obj: {
                    kind: 'Constellation',
                    name: con.name,
                    abbr: con.abbr,
                    ra: center.ra,
                    dec: center.dec,
                    season: con.season,
                    constellation: con.name
                  }
                });
              }
            }
          }
        }
      }

      // Draw Asterisms if toggled
      if (this.showAsterisms) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.3;
        ctx.strokeStyle = this.nightVision ? 'rgba(255, 110, 110, 0.55)' : 'rgba(116, 185, 255, 0.55)';
        for (const ast of ASTERISMS) {
          ctx.beginPath();
          for (const [id1, id2] of ast.lines) {
            const a = projectedStars[id1];
            const b = projectedStars[id2];
            if (!a || !b || !a.p || !b.p) continue;
            if (a.hor.alt < -4 && b.hor.alt < -4) continue;
            ctx.moveTo(a.p.x, a.p.y);
            ctx.lineTo(b.p.x, b.p.y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw Deep-Sky Objects
      for (const dso of DEEP_SKY) {
        const hor = equatorialToHorizontal(dso.ra, dso.dec, jd, this.lat, this.lon);
        if (hor.alt < 0) continue;
        const p = this.project(hor.az, hor.alt);
        if (!p || p.x < 0 || p.x > w || p.y < 0 || p.y > h) continue;
        ctx.strokeStyle = this.nightVision ? 'rgba(255,95,95,0.65)' : 'rgba(126, 200, 227, 0.65)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        if (this.fovDeg < 60 && this.showLabels) {
          ctx.font = '10px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = 'rgba(140, 210, 235, 0.75)';
          ctx.textAlign = 'left';
          ctx.fillText(dso.name, p.x + 7, p.y + 3);
        }
        this.hitTargets.push({
          x: p.x, y: p.y,
          obj: { kind: dso.type, ...dso }
        });
      }

      // Draw Bright Catalog Stars
      for (const key of Object.keys(projectedStars)) {
        const { st, hor, p } = projectedStars[key];
        if (!p || hor.alt < -0.5 || p.x < -10 || p.x > w + 10 || p.y < -10 || p.y > h + 10) continue;
        const magClamped = Math.max(-1.5, Math.min(5.0, st.mag));
        const r = Math.max(1.0, (4.8 - magClamped) * 0.68);

        // Glow for bright stars (mag < 1.6)
        if (st.mag < 1.6 && !this.nightVision) {
          const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3.8);
          glow.addColorStop(0, 'rgba(255,255,255,0.55)');
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = this.nightVision ? '#ff6b6b' : bvToColor(st.bv);
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fill();

        if (this.showLabels && (st.mag <= 1.35 || (this.fovDeg < 55 && st.mag <= 2.3))) {
          ctx.font = '11px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = this.nightVision ? 'rgba(255,130,130,0.85)' : 'rgba(230, 238, 250, 0.85)';
          ctx.textAlign = 'left';
          ctx.fillText(st.name, p.x + r + 4, p.y + 3);
        }

        this.hitTargets.push({
          x: p.x, y: p.y,
          obj: { kind: 'Star', ...st }
        });
      }

      // Draw Sun, Planets, Moon
      const solarBodies = ['Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Moon'];
      for (const name of solarBodies) {
        const pos = getBodyPosition(name, jd);
        const hor = equatorialToHorizontal(pos.ra, pos.dec, jd, this.lat, this.lon);
        if (hor.alt < -1.5) continue;
        const p = this.project(hor.az, hor.alt);
        if (!p || p.x < -30 || p.x > w + 30 || p.y < -30 || p.y > h + 30) continue;

        const color = this.nightVision ? '#ff5c5c' : PLANET_COLORS[name];
        const radius = name === 'Sun' ? 9 : name === 'Moon' ? 8.5 : name === 'Jupiter' || name === 'Venus' ? 5.2 : 4.2;

        // Halo
        const halo = ctx.createRadialGradient(p.x, p.y, radius * 0.3, p.x, p.y, radius * 3.4);
        halo.addColorStop(0, hexToRgba(color, 0.53));
        halo.addColorStop(1, hexToRgba(color, 0));
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 3.4, 0, Math.PI * 2);
        ctx.fill();

        if (name === 'Saturn') {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(-0.35);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, 0, radius * 2.1, radius * 0.62, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (name === 'Moon') {
          this._drawCanvasMoon(ctx, p.x, p.y, radius, pos);
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
          ctx.fill();
        }

        // Label
        if (this.showLabels) {
          ctx.font = '600 11.5px "Segoe UI", system-ui, sans-serif';
          ctx.fillStyle = this.nightVision ? '#ff8585' : '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText(name, p.x + radius + 6, p.y + 4);
        }

        this.hitTargets.push({
          x: p.x, y: p.y,
          obj: { kind: name === 'Sun' || name === 'Moon' ? name : 'Planet', ...pos }
        });
      }

      // Horizon ground silhouette & compass markers (like screenshot 3)
      this._drawHorizon(ctx);

      // Highlight selected / hovered object with 4-tick crosshair reticle + label tag
      const highlight = this.selectedObject || this.hoveredObject;
      if (highlight && highlight.ra !== undefined) {
        const hor = equatorialToHorizontal(highlight.ra, highlight.dec, jd, this.lat, this.lon);
        const p = this.project(hor.az, hor.alt);
        if (p) {
          const reticleColor = this.nightVision ? '#ff5c5c' : '#34d399';
          const inner = 7;
          const outer = 13;
          ctx.strokeStyle = reticleColor;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(p.x - outer, p.y); ctx.lineTo(p.x - inner, p.y);
          ctx.moveTo(p.x + inner, p.y); ctx.lineTo(p.x + outer, p.y);
          ctx.moveTo(p.x, p.y - outer); ctx.lineTo(p.x, p.y - inner);
          ctx.moveTo(p.x, p.y + inner); ctx.lineTo(p.x, p.y + outer);
          ctx.stroke();

          if (highlight.name) {
            ctx.font = '600 11px "Segoe UI", system-ui, sans-serif';
            const tw = ctx.measureText(highlight.name).width;
            const bw = tw + 14;
            const bh = 20;
            const bx = Math.max(6, Math.min(w - bw - 6, p.x - bw / 2));
            const by = Math.max(6, p.y - 34);
            ctx.fillStyle = 'rgba(30, 35, 46, 0.9)';
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(bx, by, bw, bh, 5);
            } else {
              ctx.rect(bx, by, bw, bh);
            }
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#f1f5f9';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(highlight.name, bx + bw / 2, by + bh / 2 + 0.5);
          }
        }
      }

      ctx.restore();
    }

    _drawCanvasMoon(ctx, x, y, r, moonPos) {
      ctx.save();
      ctx.fillStyle = '#2b3242';
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Illuminated portion approximation
      const illum = moonPos.illumination;
      ctx.fillStyle = this.nightVision ? '#ff8585' : '#f4f6fa';
      ctx.beginPath();
      if (moonPos.waxing) {
        ctx.arc(x, y, r, -Math.PI / 2, Math.PI / 2, false);
        const bulge = (illum - 0.5) * 2 * r;
        ctx.ellipse(x, y, Math.abs(bulge), r, 0, Math.PI / 2, -Math.PI / 2, bulge > 0);
      } else {
        ctx.arc(x, y, r, Math.PI / 2, -Math.PI / 2, false);
        const bulge = (illum - 0.5) * 2 * r;
        ctx.ellipse(x, y, Math.abs(bulge), r, 0, -Math.PI / 2, Math.PI / 2, bulge > 0);
      }
      ctx.fill();
      ctx.restore();
    }

    _drawGrid(ctx) {
      ctx.save();
      ctx.strokeStyle = this.nightVision ? 'rgba(200,60,60,0.16)' : 'rgba(120, 150, 200, 0.16)';
      ctx.lineWidth = 1;
      for (let alt = 15; alt <= 75; alt += 15) {
        ctx.beginPath();
        let started = false;
        for (let az = 0; az <= 360; az += 5) {
          const p = this.project(az, alt);
          if (!p) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      for (let az = 0; az < 360; az += 30) {
        ctx.beginPath();
        let started = false;
        for (let alt = 0; alt <= 85; alt += 5) {
          const p = this.project(az, alt);
          if (!p) { started = false; continue; }
          if (!started) { ctx.moveTo(p.x, p.y); started = true; }
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawEcliptic(ctx, jd) {
      ctx.save();
      ctx.setLineDash([5, 6]);
      ctx.strokeStyle = this.nightVision ? 'rgba(255,80,80,0.22)' : 'rgba(255, 208, 128, 0.22)';
      ctx.lineWidth = 1;
      const T = (jd - 2451545.0) / 36525.0;
      const eps = (23.4393 - 0.013 * T) * DEG2RAD;
      ctx.beginPath();
      let started = false;
      for (let lon = 0; lon <= 360; lon += 4) {
        const l = lon * DEG2RAD;
        const ra = ((Math.atan2(Math.sin(l) * Math.cos(eps), Math.cos(l)) * RAD2DEG / 15) + 24) % 24;
        const dec = Math.asin(Math.sin(eps) * Math.sin(l)) * RAD2DEG;
        const hor = equatorialToHorizontal(ra, dec, jd, this.lat, this.lon);
        const p = this.project(hor.az, hor.alt);
        if (!p || hor.alt < -2) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawCelestialEquator(ctx, jd) {
      ctx.save();
      ctx.setLineDash([4, 6]);
      ctx.strokeStyle = this.nightVision ? 'rgba(255, 90, 90, 0.25)' : 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      let started = false;
      for (let ra = 0; ra <= 24; ra += 0.25) {
        const hor = equatorialToHorizontal(ra, 0, jd, this.lat, this.lon);
        const p = this.project(hor.az, hor.alt);
        if (!p || hor.alt < -2) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawLocalMeridian(ctx) {
      ctx.save();
      ctx.setLineDash([3, 5]);
      ctx.strokeStyle = this.nightVision ? 'rgba(255, 110, 110, 0.28)' : 'rgba(52, 211, 153, 0.30)';
      ctx.lineWidth = 1.1;
      // North horizon (az=0, alt=0) -> Zenith -> South horizon (az=180, alt=0)
      const segments = [];
      for (let alt = 0; alt <= 90; alt += 3) segments.push({ az: 0, alt });
      for (let alt = 87; alt >= 0; alt -= 3) segments.push({ az: 180, alt });

      ctx.beginPath();
      let started = false;
      for (const pt of segments) {
        const p = this.project(pt.az, pt.alt);
        if (!p) { started = false; continue; }
        if (!started) { ctx.moveTo(p.x, p.y); started = true; }
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _drawHorizon(ctx) {
      const w = this.width;
      const h = this.height;
      ctx.save();

      // Sample only the forward-facing hemisphere around viewAz so points stay continuous
      const pts = [];
      for (let dAz = -100; dAz <= 100; dAz += 2) {
        const p = this.project(normDeg(this.viewAz + dAz), 0);
        if (p && p.visible) {
          pts.push(p);
        }
      }

      // Draw ground silhouette only if the horizon is within or above the bottom of the viewport
      if (pts.length > 2 && pts.some(p => p.y < h + 4)) {
        const minY = Math.min(...pts.map(p => p.y));
        ctx.beginPath();
        ctx.moveTo(Math.min(0, pts[0].x), h);
        ctx.lineTo(Math.min(0, pts[0].x), pts[0].y);
        for (const p of pts) ctx.lineTo(p.x, p.y);
        ctx.lineTo(Math.max(w, pts[pts.length - 1].x), pts[pts.length - 1].y);
        ctx.lineTo(Math.max(w, pts[pts.length - 1].x), h);
        ctx.closePath();

        const groundGrad = ctx.createLinearGradient(0, Math.max(0, minY - 12), 0, h);
        groundGrad.addColorStop(0, this.nightVision ? '#1e0607' : '#131d2e');
        groundGrad.addColorStop(0.25, this.nightVision ? '#0f0303' : '#080b10');
        groundGrad.addColorStop(1, '#040507');
        ctx.fillStyle = groundGrad;
        ctx.fill();

        ctx.strokeStyle = this.nightVision ? 'rgba(200,70,70,0.4)' : 'rgba(130, 165, 210, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i < pts.length; i++) {
          if (i === 0) ctx.moveTo(pts[i].x, pts[i].y);
          else ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.stroke();
      }

      // Cardinal & Intercardinal Compass Diamonds (matching screenshot 3)
      const cardinals = [
        [0, 'N'], [45, 'NE'], [90, 'E'], [135, 'SE'],
        [180, 'S'], [225, 'SW'], [270, 'W'], [315, 'NW']
      ];
      for (const [az, label] of cardinals) {
        const p = this.project(az, 0);
        if (!p || p.x < 12 || p.x > w - 12 || p.y < 12 || p.y > h - 12) continue;
        // Diamond badge
        ctx.fillStyle = this.nightVision ? 'rgba(60,15,15,0.88)' : 'rgba(22, 30, 44, 0.88)';
        ctx.strokeStyle = this.nightVision ? 'rgba(200,70,70,0.6)' : 'rgba(160, 180, 210, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 11);
        ctx.lineTo(p.x + 15, p.y);
        ctx.lineTo(p.x, p.y + 11);
        ctx.lineTo(p.x - 15, p.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
        ctx.fillStyle = label === 'N' ? '#ff7675' : (this.nightVision ? '#ff9999' : '#dce4f0');
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, p.x, p.y + 0.5);
      }

      ctx.restore();
    }
  }

  global.NightSkyMap = NightSkyMap;
})(window);
