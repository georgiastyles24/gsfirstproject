/**
 * Minimal inline-SVG chart helpers following the console's dataviz spec:
 * thin marks, 2px lines, rounded data-ends, hairline gridlines, a legend
 * for 2+ series, hover tooltips, and a table-view accessibility twin.
 * No external chart library — kept dependency-free for the static build.
 */

const CHART_NS = "http://www.w3.org/2000/svg";

function svgEl(tag, attrs) {
  const el = document.createElementNS(CHART_NS, tag);
  for (const key in attrs) el.setAttribute(key, attrs[key]);
  return el;
}

function isDark() {
  const stamped = document.documentElement.getAttribute("data-theme");
  if (stamped === "dark") return true;
  if (stamped === "light") return false;
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function brandColor(brand) {
  return isDark() ? brand.color.dark : brand.color.light;
}

function getTooltip(root) {
  let tt = root.querySelector(".viz-tooltip");
  if (!tt) {
    tt = document.createElement("div");
    tt.className = "viz-tooltip";
    root.style.position = "relative";
    root.appendChild(tt);
  }
  return tt;
}

function showTooltip(tt, root, x, y, html) {
  tt.replaceChildren();
  tt.appendChild(html);
  tt.classList.add("is-visible");
  const rootRect = root.getBoundingClientRect();
  const ttWidth = 160;
  let left = x + 12;
  if (left + ttWidth > rootRect.width) left = x - ttWidth - 12;
  tt.style.left = `${left}px`;
  tt.style.top = `${Math.max(0, y - 12)}px`;
}

function hideTooltip(tt) {
  tt.classList.remove("is-visible");
}

/* ------------------------------ Bar chart -------------------------------- */

function renderBarChart(container, { items, valueSuffix = "%" }) {
  container.replaceChildren();
  const width = container.clientWidth || 480;
  const rowHeight = 32;
  const height = items.length * rowHeight + 16;
  const labelWidth = 168;
  const maxValue = Math.max(...items.map((d) => d.value)) * 1.12;

  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    width: "100%",
    height: `${height}`,
    role: "img",
    "aria-label": "Share of voice by brand",
  });

  const plotWidth = width - labelWidth - 56;
  const tt = getTooltip(container);

  items.forEach((d, i) => {
    const y = 8 + i * rowHeight;
    const barH = 18;
    const barW = (d.value / maxValue) * plotWidth;

    const label = svgEl("text", {
      x: labelWidth - 10,
      y: y + barH / 2 + 4,
      "text-anchor": "end",
      fill: "var(--text-secondary)",
      "font-size": "12",
    });
    label.textContent = d.label;
    svg.appendChild(label);

    const track = svgEl("rect", {
      x: labelWidth,
      y,
      width: plotWidth,
      height: barH,
      rx: 4,
      fill: "var(--gridline)",
      opacity: "0.5",
    });
    svg.appendChild(track);

    const bar = svgEl("rect", {
      x: labelWidth,
      y,
      width: Math.max(barW, 4),
      height: barH,
      rx: 4,
      fill: d.color,
    });
    svg.appendChild(bar);

    const hit = svgEl("rect", {
      x: labelWidth,
      y: y - 4,
      width: plotWidth,
      height: barH + 8,
      fill: "transparent",
      style: "cursor:pointer",
    });
    hit.addEventListener("pointermove", (e) => {
      const rect = container.getBoundingClientRect();
      const node = document.createElement("div");
      const title = document.createElement("p");
      title.className = "tt-title";
      title.textContent = d.label;
      const row = document.createElement("div");
      row.className = "tt-row";
      const value = document.createElement("span");
      value.className = "tt-value";
      value.textContent = `${d.value}${valueSuffix}`;
      row.appendChild(value);
      node.appendChild(title);
      node.appendChild(row);
      showTooltip(tt, container, e.clientX - rect.left, e.clientY - rect.top, node);
      bar.setAttribute("opacity", "0.85");
    });
    hit.addEventListener("pointerleave", () => {
      hideTooltip(tt);
      bar.setAttribute("opacity", "1");
    });
    svg.appendChild(hit);

    const valueLabel = svgEl("text", {
      x: labelWidth + Math.max(barW, 4) + 8,
      y: y + barH / 2 + 4,
      fill: "var(--text-primary)",
      "font-size": "12",
      "font-weight": "600",
    });
    valueLabel.textContent = `${d.value}${valueSuffix}`;
    svg.appendChild(valueLabel);
  });

  container.appendChild(svg);
}

/* ------------------------------ Line chart -------------------------------- */

function renderLineChart(container, { categories, series, valuePrefix = "", valueSuffix = "" }) {
  container.replaceChildren();
  const width = container.clientWidth || 560;
  const height = 260;
  const padding = { top: 16, right: 40, bottom: 28, left: 40 };
  const plotW = width - padding.left - padding.right;
  const plotH = height - padding.top - padding.bottom;

  const allValues = series.flatMap((s) => s.values);
  const maxValue = Math.ceil(Math.max(...allValues) * 1.1 / 10) * 10;
  const minValue = 0;

  const xStep = plotW / (categories.length - 1);
  const yScale = (v) => padding.top + plotH - ((v - minValue) / (maxValue - minValue)) * plotH;
  const xScale = (i) => padding.left + i * xStep;

  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    width: "100%",
    height: `${height}`,
    role: "img",
    "aria-label": "Weekly spend index trend",
  });

  // Gridlines (hairline, recessive) at 4 y-steps
  const ySteps = 4;
  for (let i = 0; i <= ySteps; i++) {
    const v = (maxValue / ySteps) * i;
    const y = yScale(v);
    svg.appendChild(
      svgEl("line", {
        x1: padding.left,
        x2: width - padding.right,
        y1: y,
        y2: y,
        stroke: "var(--gridline)",
        "stroke-width": "1",
      })
    );
    const tick = svgEl("text", {
      x: padding.left - 8,
      y: y + 4,
      "text-anchor": "end",
      fill: "var(--text-muted)",
      "font-size": "10",
    });
    tick.textContent = Math.round(v);
    svg.appendChild(tick);
  }

  // X labels
  categories.forEach((c, i) => {
    const t = svgEl("text", {
      x: xScale(i),
      y: height - 8,
      "text-anchor": "middle",
      fill: "var(--text-muted)",
      "font-size": "10",
    });
    t.textContent = c;
    svg.appendChild(t);
  });

  // Lines + end markers
  series.forEach((s) => {
    const points = s.values.map((v, i) => `${xScale(i)},${yScale(v)}`).join(" ");
    svg.appendChild(
      svgEl("polyline", {
        points,
        fill: "none",
        stroke: s.color,
        "stroke-width": "2",
        "stroke-linejoin": "round",
        "stroke-linecap": "round",
      })
    );

    const lastI = s.values.length - 1;
    const endX = xScale(lastI);
    const endY = yScale(s.values[lastI]);
    svg.appendChild(svgEl("circle", { cx: endX, cy: endY, r: 6, fill: "var(--surface-1)" }));
    svg.appendChild(svgEl("circle", { cx: endX, cy: endY, r: 4, fill: s.color }));

    const endLabel = svgEl("text", {
      x: endX + 8,
      y: endY + 4,
      fill: "var(--text-primary)",
      "font-size": "11",
      "font-weight": "600",
    });
    endLabel.textContent = `${valuePrefix}${s.values[lastI]}${valueSuffix}`;
    svg.appendChild(endLabel);
  });

  // Crosshair + hit layer (whole-plot, snaps to nearest category)
  const crosshair = svgEl("line", {
    x1: 0, x2: 0, y1: padding.top, y2: padding.top + plotH,
    stroke: "var(--baseline)", "stroke-width": "1", opacity: "0",
  });
  svg.appendChild(crosshair);

  const tt = getTooltip(container);
  const hit = svgEl("rect", {
    x: padding.left, y: padding.top, width: plotW, height: plotH,
    fill: "transparent", style: "cursor:crosshair",
  });
  hit.addEventListener("pointermove", (e) => {
    const rect = container.getBoundingClientRect();
    const localX = e.clientX - rect.left - padding.left;
    const idx = Math.max(0, Math.min(categories.length - 1, Math.round(localX / xStep)));
    const cx = xScale(idx);
    crosshair.setAttribute("x1", cx);
    crosshair.setAttribute("x2", cx);
    crosshair.setAttribute("opacity", "1");

    const node = document.createElement("div");
    const title = document.createElement("p");
    title.className = "tt-title";
    title.textContent = categories[idx];
    node.appendChild(title);
    series.forEach((s) => {
      const row = document.createElement("div");
      row.className = "tt-row";
      const key = document.createElement("span");
      key.className = "tt-key";
      const line = document.createElement("span");
      line.className = "tt-key-line";
      line.style.background = s.color;
      key.appendChild(line);
      const name = document.createElement("span");
      name.textContent = s.label;
      key.appendChild(name);
      const value = document.createElement("span");
      value.className = "tt-value";
      value.textContent = `${valuePrefix}${s.values[idx]}${valueSuffix}`;
      row.appendChild(key);
      row.appendChild(value);
      node.appendChild(row);
    });
    showTooltip(tt, container, e.clientX - rect.left, e.clientY - rect.top, node);
  });
  hit.addEventListener("pointerleave", () => {
    crosshair.setAttribute("opacity", "0");
    hideTooltip(tt);
  });
  svg.appendChild(hit);

  container.appendChild(svg);
}

/* -------------------------------- Sparkline -------------------------------- */

function renderSparkline(container, { values, color }) {
  container.replaceChildren();
  const width = 96;
  const height = 28;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1);
  const points = values
    .map((v, i) => `${i * step},${height - ((v - min) / range) * (height - 6) - 3}`)
    .join(" ");

  const svg = svgEl("svg", { viewBox: `0 0 ${width} ${height}`, width: `${width}`, height: `${height}` });
  svg.appendChild(
    svgEl("polyline", {
      points,
      fill: "none",
      stroke: color,
      "stroke-width": "2",
      "stroke-linejoin": "round",
      "stroke-linecap": "round",
    })
  );
  const lastX = (values.length - 1) * step;
  const lastY = height - ((values[values.length - 1] - min) / range) * (height - 6) - 3;
  svg.appendChild(svgEl("circle", { cx: lastX, cy: lastY, r: 5, fill: "var(--surface-1)" }));
  svg.appendChild(svgEl("circle", { cx: lastX, cy: lastY, r: 3, fill: color }));
  container.appendChild(svg);
}

/* --------------------------------- Legend ----------------------------------- */

function renderLegend(container, items, shape = "line") {
  container.replaceChildren();
  items.forEach((item) => {
    const el = document.createElement("span");
    el.className = "legend-item";
    const swatch = document.createElement("span");
    swatch.className = shape === "line" ? "legend-line" : "legend-swatch";
    swatch.style.background = item.color;
    const name = document.createElement("span");
    name.textContent = item.label;
    el.appendChild(swatch);
    el.appendChild(name);
    container.appendChild(el);
  });
}
