/* Smoke-bomb presentation only. The original combat action owns timing,
 * resources and its two-round penalty; this helper samples its supplied phase.
 * Based on PresentationPolish.smoke's flight/burst rhythm and purple-gray ink. */
window.NativeSmokeEffect = (() => {
  const bounds = Object.freeze({ left: 8, top: 64, right: 632, bottom: 272 });
  const colors = ['#403648', '#655b72', '#9b90a1'];
  const limit = (value, low, high) => Math.max(low, Math.min(high, value));
  const smooth = value => { const p = limit(value, 0, 1); return p * p * (3 - 2 * p); };

  function plume(g, x, y, rx, ry, strength, color) {
    if (strength <= .001) return;
    // Fit complete soft edges into the arena rather than cutting flat cloud tops
    // against the enemy headers or letting wisps cover the party/status panels.
    const cx = limit(x, bounds.left + rx + 1, bounds.right - rx - 1);
    const cy = limit(y, bounds.top + ry + 1, bounds.bottom - ry - 1);
    g.save();
    g.translate(cx, cy);
    g.scale(1, ry / rx);
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    shade.addColorStop(0, color + 'ff');
    shade.addColorStop(.55, color + '88');
    shade.addColorStop(1, color + '00');
    g.globalAlpha *= strength;
    g.fillStyle = shade;
    g.fillRect(-rx, -rx, rx * 2, rx * 2);
    g.restore();
  }

  function draw(g, action, phase, from, targets, reduced = false) {
    if (action?.type !== 'smoke') return false;
    if (!Number.isFinite(phase) || !from || !Number.isFinite(from.x) || !Number.isFinite(from.y) ||
        !Array.isArray(targets) || !targets.length || targets.length > 12 ||
        targets.some(v => !v || !['x', 'y', 'height'].every(k => Number.isFinite(v[k])) || v.height <= 0))
      throw Error('Invalid native smoke presentation geometry');
    const p = reduced ? .6 : limit(phase, 0, 1);
    if (!reduced && p >= 1) return true;
    g.save();
    try {
      g.imageSmoothingEnabled = false;
      g.beginPath();
      g.rect(bounds.left, bounds.top, bounds.right - bounds.left, bounds.bottom - bounds.top);
      g.clip();
      if (p < .4) {
        // Source flight lasts .38 of the existing action and rises60px. The
        // native formation is centered, so aim at its actual enemy centroid.
        const flight = Math.min(1, p / .38);
        const tx = targets.reduce((sum, v) => sum + v.x, 0) / targets.length;
        const ty = targets.reduce((sum, v) => sum + v.y - v.height * .3, 0) / targets.length;
        const x = Math.round(limit(from.x + (tx - from.x) * flight, bounds.left + 6, bounds.right - 6));
        const y = Math.round(limit(from.y - 45 + (ty - (from.y - 45)) * flight - Math.sin(flight * Math.PI) * 60, bounds.top + 7, bounds.bottom - 5));
        g.fillStyle = '#665566'; g.fillRect(x - 4, y - 4, 8, 8);
        g.fillStyle = colors[0]; g.fillRect(x - 4, y + 2, 8, 2);
        g.fillStyle = colors[2]; g.fillRect(x - 2, y - 2, 2, 2);
        g.fillStyle = '#bca078'; g.fillRect(x - 1, y - 6, 2, 3);
        return true;
      }
      const q = limit((p - .38) / .62, 0, 1);
      const opacity = smooth(q / .16) * (1 - smooth((q - .68) / .32));
      const radius = 8 + q * 24;
      targets.forEach((v, k) => {
        const center = v.y - v.height * .4 - q * 18;
        // Broad faint shadow joins the lobes without blanketing the silhouette.
        plume(g, v.x, center, radius * 1.9, radius * 1.05, opacity * .075, colors[0]);
        for (let i = 0; i < 8; i++) {
          const rx = radius * (.72 + i % 3 * .11);
          const x = v.x + Math.sin(i * 2.3 + k) * radius * 1.15;
          const y = center - Math.cos(i * 1.7) * radius * .65;
          plume(g, x, y, rx, rx * (.68 + i % 2 * .08), opacity * (.18 + i % 3 * .025), colors[i % 3]);
        }
        for (let i = 0; i < 2; i++) {
          const drift = reduced ? 0 : q * 17;
          plume(g, v.x + Math.sin(i * 3.1 + k) * (radius + 9), center - 17 - i * 12 - drift,
            6 + q * 8, 3 + q * 5, opacity * .13, colors[2]);
        }
      });
      return true;
    } finally { g.restore(); }
  }

  return Object.freeze({ draw, bounds });
})();
