function draw(stop, trail, labels, tex) {
  const box = field("map"),
    c = field("globe"),
    stack = field("stack");
  const scenario = stop.geography.kind === "scenario-land";
  key.children[0].lastChild.textContent = scenario ? "Projected land" : "Land";
  const legend = tex && enabled(settings.legend, false);
  key.classList.toggle("hidden", !legend);
  key.classList.toggle("flex", !!legend);
  for (const entry of [...key.children].slice(1)) entry.classList.toggle("hidden", scenario);
  let size = Math.floor(Math.min(box.clientWidth, box.clientHeight));
  stack.style.width = size + "px";
  if (legend) {
    // Narrower globes can wrap the key onto another line.
    let available = box.clientHeight - key.offsetHeight;
    while (size > available && size > 0) {
      size = Math.max(0, available);
      stack.style.width = size + "px";
      available = box.clientHeight - key.offsetHeight;
    }
  }
  if (size < 8) return;
  c.width = c.height = size;
  const land = new Uint8Array(size * size);
  const g = c.getContext("2d"),
    pixels = g.createImageData(size, size),
    mid = size / 2,
    r = mid - 2;
  const phi = stop.lat * rad,
    sine = Math.sin(phi),
    cosine = Math.cos(phi);
  const project = (lat, lon) => {
    const p = lat * rad,
      l = (lon - stop.lon) * rad,
      cp = Math.cos(p);
    if (sine * Math.sin(p) + cosine * cp * Math.cos(l) < 0) return null;
    return [mid + r * cp * Math.sin(l), mid - r * (cosine * Math.sin(p) - sine * cp * Math.cos(l))];
  };
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = (x + 0.5 - mid) / r,
        b = (mid - y - 0.5) / r,
        z2 = 1 - a * a - b * b;
      if (z2 < 0) continue;
      const z = Math.sqrt(z2),
        lat = Math.asin(Math.max(-1, Math.min(1, b * cosine + z * sine))) / rad;
      const lon = stop.lon + Math.atan2(a, z * cosine - b * sine) / rad;
      let value = 255;
      if (tex) {
        const col = Math.floor((((lon + 540) % 360) * tex.width) / 360) % tex.width;
        const row = Math.min(tex.height - 1, Math.floor(((90 - lat) * tex.height) / 180));
        const sample = tex.data[4 * (row * tex.width + col)];
        land[y * size + x] = sample < 80;
        value = terrainShade(sample, x, y);
      }
      const i = 4 * (y * size + x);
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
      pixels.data[i + 3] = 255;
    }
  g.putImageData(pixels, 0, 0);
  // Project the same meridians and parallels over every map and break at the horizon.
  function curve(parallel, fixed) {
    let visible = false;
    const limit = parallel ? 180 : 90;
    for (let t = -limit; t <= limit; t++) {
      const point = parallel ? project(fixed, t) : project(t, fixed);
      if (point) {
        if (visible) g.lineTo(...point);
        else g.moveTo(...point);
      }
      visible = !!point;
    }
  }
  if (enabled(settings.grid, true)) {
    g.beginPath();
    for (let lat = -60; lat <= 60; lat += 30) if (lat !== 0) curve(true, lat);
    for (let lon = -180; lon < 180; lon += 30) curve(false, lon);
    g.strokeStyle = "#000";
    g.lineWidth = 1;
    g.setLineDash([1, 3]);
    g.stroke();
    g.setLineDash([]);
  }
  if (enabled(settings.equator, true)) {
    g.beginPath();
    curve(true, 0);
    g.strokeStyle = "#222";
    g.lineWidth = 1.6;
    g.setLineDash([5, 3]);
    g.stroke();
    g.setLineDash([]);
  }
  g.strokeStyle = "#111";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(mid, mid, r, 0, Math.PI * 2);
  g.stroke();
  const path = enabled(settings.trail, true) ? trail.map((s) => project(s.lat, s.lon)) : [];
  if (path.length) {
    for (const [color, width] of [
      ["white", 4],
      ["black", 2],
    ]) {
      g.beginPath();
      let previous = null;
      for (const p of path) {
        if (p) {
          if (previous) g.lineTo(...p);
          else g.moveTo(...p);
        }
        previous = p;
      }
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    }
  }
  const used = [[mid - 5, mid - 5, 10, 10]],
    font = Math.max(10, Math.round(size * 0.039));
  g.font = "bold " + font + "px " + getComputedStyle(field("period")).fontFamily;
  g.textBaseline = "alphabetic";
  g.textAlign = "left";
  const samples = [],
    lines = [];
  for (let i = 1; i < path.length; i++) {
    let a = path[i - 1],
      b = path[i];
    if (!a || !b) continue;
    let n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3));
    for (let j = 0; j < n; j++) samples.push(a.map((x, k) => x + ((b[k] - x) * j) / n));
  }
  // Prefer an elbow away from the incoming trail. Keep the whole name on screen.
  function locationLabel(text) {
    const metrics = g.measureText(text),
      h = font + 7,
      w = Math.min(size - 4, Math.ceil(metrics.width) + Math.max(10, font * 0.9));
    const prior = [...path].reverse().find((q) => q && Math.hypot(q[0] - mid, q[1] - mid) > size * 0.035);
    let best;
    for (const side of [1, -1])
      for (const v of [-1, 1])
        for (const factor of [1, 1.3, 0.8, 1.6, 0.6])
          for (const slope of [0.62, 1, 1.65, 4]) {
            const dx = (size * 0.09 * factor) / Math.hypot(1, slope);
            const x = Math.max(2, Math.min(size - w - 2, Math.round(mid + side * dx - (side < 0 ? w : 0))));
            const y = Math.round(mid + v * dx * slope - (v < 0 ? h : 0));
            if (y < 2 || y + h > size - 2) continue;
            const ex = Math.max(x, Math.min(x + w, mid)),
              ey = y + h / 2;
            const wide = Math.abs(ex - mid) < 5;
            const end = wide ? [mid, y + (v < 0 ? h : 0)] : [ex, ey];
            const knee = wide ? end : [ex - side * Math.min(Math.abs(ex - mid) * 0.42, h * 0.58), ey];
            const ink = [];
            let a = [mid, mid];
            for (const b of [knee, end]) {
              const count = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2);
              for (let i = 1; i <= count; i++) ink.push(a.map((t, k) => t + ((b[k] - t) * i) / count));
              a = b;
            }
            let score =
              Math.abs(1 - factor) * 45 +
              (side < 0 ? 1 : 0) +
              (v > 0 ? 1 : 0) +
              Math.max(0, 6 - dx * slope) * 12;
            if (prior)
              score +=
                20 *
                Math.abs(
                  0.48 +
                    Math.cos(Math.atan2(ey - mid, ex - mid) - Math.atan2(prior[1] - mid, prior[0] - mid)),
                );
            const near = Math.min(
              20,
              ...samples.map(([u, t]) =>
                Math.hypot(Math.max(x - u, 0, u - x - w), Math.max(y - t, 0, t - y - h)),
              ),
            );
            score += near < 6 ? 500 + (6 - near) * 25 : Math.max(0, 12 - near);
            if (
              ink.some(
                ([u, t]) =>
                  Math.hypot(u - mid, t - mid) > 7 && samples.some(([b, d]) => Math.hypot(u - b, t - d) < 4),
              )
            )
              score += 180;
            if (!best || score < best.score) best = { score, x, y, knee, end, ink };
          }
    if (!best) return;
    const { x, y, knee, end, ink } = best;
    used.push([x, y, w, h]);
    lines.push(...ink);
    g.beginPath();
    g.moveTo(mid, mid);
    g.lineTo(...knee);
    g.lineTo(...end);
    leader();
    g.fillStyle = "black";
    g.beginPath();
    g.roundRect(x, y, w, h, Math.min(6, h * 0.25));
    g.fill();
    g.stroke();
    const max = Math.max(1, w - Math.max(10, font * 0.9));
    g.fillStyle = "white";
    g.fillText(
      text,
      x +
        w / 2 -
        ((metrics.actualBoundingBoxRight - metrics.actualBoundingBoxLeft) *
          Math.min(1, max / metrics.width)) /
          2,
      y + (h + metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2,
      max,
    );
  }
  function leader() {
    g.strokeStyle = "white";
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = "black";
    g.lineWidth = 1.4;
    g.stroke();
  }
  if (enabled(settings.label, true)) locationLabel(settings.place);
  if (tex && enabled(settings.continents, false)) {
    const pending = [];
    const landAt = (x, y) =>
      x >= 0 && y >= 0 && x < size - 1 && y < size - 1 && land[Math.round(y) * size + Math.round(x)];
    const equator = !enabled(settings.equator, true)
      ? []
      : Array.from({ length: 361 }, (_, i) => project(0, i - 180)).filter(Boolean);
    const obstacles = [...samples, ...lines];
    const busy = (x, y, w, h) =>
      used.some(
        ([u, v, b, d]) =>
          Math.abs(x - u - b / 2) < (w + b) / 2 + 8 && Math.abs(y - v - d / 2) < (h + d) / 2 + 8,
      ) || obstacles.some(([u, v]) => Math.abs(x - u) < w / 2 + 9 && Math.abs(y - v) < h / 2 + 9);
    function write({ x, y, w, h, angle, rows, px, spacing, anchor }) {
      used.push([x - w / 2, y - h / 2, w, h]);
      g.save();
      if (anchor) {
        let end = x + (anchor[0] < x ? -w / 2 : w / 2),
          knee = end + Math.sign(anchor[0] - x) * 8;
        g.beginPath();
        g.moveTo(...anchor);
        g.lineTo(knee, y);
        g.lineTo(end, y);
        leader();
        g.fillStyle = "black";
        g.beginPath();
        g.arc(...anchor, 2, 0, 7);
        g.fill();
      }
      g.translate(x, y);
      g.rotate(angle);
      g.font = "bold " + px + "px Georgia,serif";
      g.letterSpacing = spacing + "px";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineJoin = "round";
      g.lineWidth = 3.5;
      g.strokeStyle = anchor ? "white" : "#f0f0f0";
      g.fillStyle = "black";
      rows.forEach((row, i) => {
        const t = (i - (rows.length - 1) / 2) * (px + 1) + 1;
        g.strokeText(row, 0, t);
        g.fillText(row, 0, t);
      });
      g.restore();
    }
    g.save();
    // Prefer verified interiors. Test full, compact and stacked lettering against the projected land mask.
    for (const { name } of labels) {
      const anchors = stop.geography.anchors
        .filter((a) => a.name === name)
        .map((a) => project(a.lat, a.lon))
        .filter((q) => q && Math.hypot(q[0] - mid, q[1] - mid) < r * 0.944 && landAt(...q));
      let best = null;
      for (const [limit, spacing, split] of [
        [17, 3, 0],
        [15, 1, 0],
        [14, 1, 1],
        [13, 0.5, 0],
        [13, 0.5, 1],
      ]) {
        const px = Math.min(limit, font + 1);
        if (split && !name.includes(" ")) continue;
        const rows = split ? name.toUpperCase().split(" ") : [name.toUpperCase()];
        g.font = "bold " + px + "px Georgia,serif";
        g.letterSpacing = spacing + "px";
        const w = Math.max(...rows.map((t) => g.measureText(t).width)),
          h = rows.length * (px + 1);
        for (const [ax, ay] of anchors)
          for (let dx = -32; dx <= 32; dx += 8)
            for (let dy = -32; dy <= 32; dy += 8) {
              const x = ax + dx,
                y = ay + dy;
              if (
                Math.hypot(dx, dy) > 34 ||
                ![0.25, 0.5, 0.75, 1].every((t) => landAt(ax + t * dx, ay + t * dy)) ||
                busy(x, y, w, h)
              )
                continue;
              for (const angle of [0, -0.28, 0.28]) {
                const c = Math.cos(angle),
                  s = Math.sin(angle),
                  H = h + Math.abs(s) * w;
                if (
                  busy(x, y, w, H) ||
                  Math.hypot(Math.abs(x - mid) + w / 2, Math.abs(y - mid) + H / 2) > r - 8 ||
                  equator.some(([u, v]) => Math.abs(u - x) < w / 2 + 3 && Math.abs(v - y) < H / 2 + 4)
                )
                  continue;
                let hits = 0,
                  n = 0;
                for (let u = -w / 2; u <= w / 2; u += 4)
                  for (let v = -h / 2; v <= h / 2; v += 4) {
                    hits += +landAt(x + u * c - v * s, y + u * s + v * c);
                    n++;
                  }
                if (hits / n < 0.94) continue;
                const score =
                  (hits / n) * 100 -
                  Math.hypot(dx, dy) * 0.12 -
                  Math.hypot(x - mid, y - mid) * 0.06 -
                  Math.abs(angle) * 3;
                if (!best || score > best.score) best = { score, x, y, w, h: H, angle, rows, px, spacing };
              }
            }
        if (best) break;
      }
      if (best) write(best);
      else pending.push({ name, anchors });
    }
    // Reserve room for direct lettering before trying short callouts. Omit crowded names.
    for (const { name, anchors } of pending) {
      const rows = name.toUpperCase().split(" "),
        px = Math.min(13, font + 1),
        spacing = 1,
        h = rows.length * 15;
      g.font = "bold " + px + "px Georgia,serif";
      g.letterSpacing = "1px";
      const w = Math.max(...rows.map((t) => g.measureText(t).width));
      let best = null;
      for (const anchor of anchors) {
        const [ax, ay] = anchor;
        for (const sign of [-1, 1])
          for (const dy of [-34, 34, -53, 53]) {
            const x = ax + sign * (w / 2 + 32),
              y = ay + dy;
            if (Math.hypot(Math.abs(x - mid) + w / 2, Math.abs(y - mid) + h / 2) > r - 5 || busy(x, y, w, h))
              continue;
            const run = Array.from({ length: 14 }, (_, i) => [ax + (sign * 24 * i) / 13, ay + (dy * i) / 13]);
            if (run.some((q) => busy(...q, 2, 2))) continue;
            const score = Math.abs(dy) + Math.hypot(ax - mid, ay - mid) * 0.2;
            if (!best || score < best.score)
              best = { score, x, y, w, h, angle: 0, rows, px, spacing, anchor, run };
          }
      }
      if (best) {
        write(best);
        obstacles.push(...best.run);
      }
    }
    g.restore();
  }
  g.beginPath();
  g.arc(mid, mid, Math.max(3, r * 0.023), 0, 2 * Math.PI);
  g.fillStyle = "black";
  g.fill();
  g.strokeStyle = "white";
  g.lineWidth = 2;
  g.stroke();
}
