
(function (global) {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  function svgEl(tag, attrs = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    return node;
  }

  /**
   * Create an inline SVG altitude curve for a celestial body over [sunsetMs, sunriseMs].
   * @param {Object} opts
   * @returns {SVGElement}
   */
  function createAltitudeCurveSVG(opts) {
    const {
      bodyName,
      sunsetMs,
      sunriseMs,
      currentMs,
      lat,
      lon,
      timeZone,
      astroEngine
    } = opts;

    const { toJulianDate, getBodyPosition, equatorialToHorizontal, formatLocalParts } = astroEngine;

    const W = 310;
    const H = 118;
    const padL = 28;
    const padR = 12;
    const padT = 14;
    const padB = 22;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const startMs = Number.isFinite(sunsetMs) ? sunsetMs : currentMs - 6 * 3600000;
    const endMs = Number.isFinite(sunriseMs) && sunriseMs > startMs ? sunriseMs : startMs + 12 * 3600000;
    const spanMs = endMs - startMs;

    const samples = [];
    const steps = 36;
    let peakSample = null;

    for (let i = 0; i <= steps; i++) {
      const t = startMs + (spanMs * i) / steps;
      const jd = toJulianDate(t);
      const pos = getBodyPosition(bodyName, jd);
      const hor = equatorialToHorizontal(pos.ra, pos.dec, jd, lat, lon);
      const sample = {
        t,
        x: padL + (plotW * i) / steps,
        alt: hor.alt,
        clampedAlt: Math.max(0, Math.min(90, hor.alt))
      };
      samples.push(sample);
      if (!peakSample || sample.alt > peakSample.alt) {
        peakSample = sample;
      }
    }

    const altToY = deg => padT + plotH - (Math.max(0, Math.min(90, deg)) / 90) * plotH;

    const svg = svgEl('svg', {
      viewBox: `0 0 ${W} ${H}`,
      class: 'alt-curve-svg',
      role: 'img',
      'aria-label': `${bodyName} altitude curve from sunset to sunrise`
    });

    // Shaded optimum observing zone (30° to 90°)
    const y30 = altToY(30);
    const y90 = altToY(90);
    svg.appendChild(svgEl('rect', {
      x: padL,
      y: y90,
      width: plotW,
      height: y30 - y90,
      class: 'alt-zone-optimum'
    }));

    // 30° threshold guide & label
    svg.appendChild(svgEl('line', {
      x1: padL, y1: y30, x2: W - padR, y2: y30,
      class: 'alt-guide-30'
    }));
    const lbl30 = svgEl('text', { x: padL - 4, y: y30 + 3, class: 'alt-axis-label', 'text-anchor': 'end' });
    lbl30.textContent = '30°';
    svg.appendChild(lbl30);

    const lbl90 = svgEl('text', { x: padL - 4, y: y90 + 4, class: 'alt-axis-label', 'text-anchor': 'end' });
    lbl90.textContent = '90°';
    svg.appendChild(lbl90);

    // Dashed horizon line (0°)
    const y0 = altToY(0);
    svg.appendChild(svgEl('line', {
      x1: padL, y1: y0, x2: W - padR, y2: y0,
      class: 'alt-horizon-line'
    }));
    const lbl0 = svgEl('text', { x: padL - 4, y: y0 + 3, class: 'alt-axis-label', 'text-anchor': 'end' });
    lbl0.textContent = '0°';
    svg.appendChild(lbl0);

    // Build visible-above-horizon segments & area fill
    let linePath = '';
    let areaPath = '';
    let inSegment = false;
    let segStartX = padL;

    for (let i = 0; i < samples.length; i++) {
      const s = samples[i];
      const y = altToY(s.clampedAlt);
      if (s.alt >= 0) {
        if (!inSegment) {
          linePath += `M ${s.x.toFixed(1)} ${y.toFixed(1)} `;
          areaPath += `M ${s.x.toFixed(1)} ${y0.toFixed(1)} L ${s.x.toFixed(1)} ${y.toFixed(1)} `;
          segStartX = s.x;
          inSegment = true;
        } else {
          linePath += `L ${s.x.toFixed(1)} ${y.toFixed(1)} `;
          areaPath += `L ${s.x.toFixed(1)} ${y.toFixed(1)} `;
        }
      } else if (inSegment) {
        areaPath += `L ${samples[i - 1].x.toFixed(1)} ${y0.toFixed(1)} Z `;
        inSegment = false;
      }
    }
    if (inSegment) {
      areaPath += `L ${samples[samples.length - 1].x.toFixed(1)} ${y0.toFixed(1)} Z`;
    }

    if (areaPath) {
      svg.appendChild(svgEl('path', { d: areaPath, class: 'alt-curve-area' }));
    }
    if (linePath) {
      svg.appendChild(svgEl('path', { d: linePath, class: 'alt-curve-line' }));
    }

    // Peak meridian transit marker if above horizon
    if (peakSample && peakSample.alt > 0) {
      const py = altToY(peakSample.clampedAlt);
      svg.appendChild(svgEl('line', {
        x1: peakSample.x.toFixed(1), y1: py.toFixed(1),
        x2: peakSample.x.toFixed(1), y2: y0.toFixed(1),
        class: 'alt-peak-drop'
      }));
      svg.appendChild(svgEl('circle', {
        cx: peakSample.x.toFixed(1),
        cy: py.toFixed(1),
        r: 3,
        class: 'alt-peak-dot'
      }));
      const peakTime = formatLocalParts(peakSample.t, timeZone).hm;
      const peakText = svgEl('text', {
        x: Math.max(padL + 30, Math.min(W - padR - 30, peakSample.x)).toFixed(1),
        y: Math.max(padT + 8, py - 5).toFixed(1),
        class: 'alt-peak-label',
        'text-anchor': 'middle'
      });
      peakText.textContent = `Max ${Math.round(peakSample.alt)}° (${peakTime})`;
      svg.appendChild(peakText);
    }

    // Glowing current-time marker
    if (currentMs >= startMs && currentMs <= endMs) {
      const jdNow = toJulianDate(currentMs);
      const posNow = getBodyPosition(bodyName, jdNow);
      const horNow = equatorialToHorizontal(posNow.ra, posNow.dec, jdNow, lat, lon);
      const cx = padL + ((currentMs - startMs) / spanMs) * plotW;
      const cy = altToY(Math.max(0, horNow.alt));

      svg.appendChild(svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: 6.5,
        class: 'alt-now-halo'
      }));
      const dot = svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: 3.4,
        class: horNow.alt >= 0 ? 'alt-now-dot' : 'alt-now-dot-low'
      });
      const title = svgEl('title');
      title.textContent = `Now: ${horNow.alt.toFixed(1)}°`;
      dot.appendChild(title);
      svg.appendChild(dot);
    }

    // Sunset / Midnight / Sunrise X-axis labels
    const sunsetLbl = svgEl('text', { x: padL, y: H - 5, class: 'alt-axis-label', 'text-anchor': 'start' });
    sunsetLbl.textContent = `Set ${formatLocalParts(startMs, timeZone).hm}`;
    svg.appendChild(sunsetLbl);

    const midLbl = svgEl('text', { x: padL + plotW / 2, y: H - 5, class: 'alt-axis-label', 'text-anchor': 'middle' });
    midLbl.textContent = formatLocalParts(startMs + spanMs / 2, timeZone).hm;
    svg.appendChild(midLbl);

    const sunriseLbl = svgEl('text', { x: W - padR, y: H - 5, class: 'alt-axis-label', 'text-anchor': 'end' });
    sunriseLbl.textContent = `Rise ${formatLocalParts(endMs, timeZone).hm}`;
    svg.appendChild(sunriseLbl);

    return svg;
  }

  global.AltitudeChart = {
    createAltitudeCurveSVG
  };
})(window);
