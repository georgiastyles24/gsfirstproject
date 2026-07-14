/**
 * Wires CONSOLE_DATA (js/data.js) into the DOM using the chart helpers in
 * js/charts.js. This is the seam that gets replaced when a real backend
 * lands: swap CONSOLE_DATA for a fetched payload of the same shape and
 * re-run render().
 */

const brandsById = Object.fromEntries(CONSOLE_DATA.brands.map((b) => [b.id, b]));

function brandColorFor(brand) {
  return isDark() ? brand.color.dark : brand.color.light;
}

function statusLabel(status) {
  return { good: "On track", warning: "Watch", serious: "At risk", critical: "Critical" }[status] || status;
}

function formatDateRange(start, end) {
  const opts = { month: "short", day: "numeric" };
  const s = new Date(start).toLocaleDateString("en-US", opts);
  const e = new Date(end).toLocaleDateString("en-US", opts);
  return `${s} – ${e}`;
}

function renderHeader() {
  const updated = new Date(CONSOLE_DATA.meta.lastUpdated);
  document.getElementById("last-updated").textContent =
    `Last updated ${updated.toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}`;
}

function renderKpis() {
  const row = document.getElementById("kpi-row");
  row.replaceChildren();
  CONSOLE_DATA.kpis.forEach((kpi) => {
    const tile = document.createElement("div");
    tile.className = "stat-tile";

    const label = document.createElement("p");
    label.className = "stat-label";
    label.textContent = kpi.label;

    const value = document.createElement("p");
    value.className = "stat-value";
    value.textContent = kpi.value;

    const delta = document.createElement("span");
    delta.className = `stat-delta ${kpi.delta.isGood ? "is-good" : "is-bad"}`;
    delta.textContent = `${kpi.delta.direction === "up" ? "▲" : "▼"} ${kpi.delta.value}`;

    tile.appendChild(label);
    tile.appendChild(value);
    tile.appendChild(delta);
    row.appendChild(tile);
  });
}

function renderShareOfVoice() {
  const items = CONSOLE_DATA.brands
    .map((b) => ({ label: b.name, value: b.shareOfVoice, color: brandColorFor(b) }))
    .sort((a, b) => b.value - a.value);

  renderBarChart(document.getElementById("sov-chart"), { items });

  const tbody = document.querySelector("#sov-table tbody");
  tbody.replaceChildren();
  items.forEach((d) => {
    const tr = document.createElement("tr");
    const tdLabel = document.createElement("td");
    tdLabel.textContent = d.label;
    const tdValue = document.createElement("td");
    tdValue.className = "num";
    tdValue.textContent = `${d.value}%`;
    tr.appendChild(tdLabel);
    tr.appendChild(tdValue);
    tbody.appendChild(tr);
  });
}

function renderSpendTrend() {
  const { weeks, series } = CONSOLE_DATA.spendTrend;
  const chartSeries = series.map((s) => {
    const brand = brandsById[s.brandId];
    return { label: brand.name, color: brandColorFor(brand), values: s.values };
  });

  renderLineChart(document.getElementById("trend-chart"), { categories: weeks, series: chartSeries });
  renderLegend(document.getElementById("trend-legend"), chartSeries, "line");

  const thead = document.querySelector("#trend-table thead");
  const tbody = document.querySelector("#trend-table tbody");
  thead.replaceChildren();
  tbody.replaceChildren();

  const headRow = document.createElement("tr");
  const brandTh = document.createElement("th");
  brandTh.textContent = "Brand";
  headRow.appendChild(brandTh);
  weeks.forEach((w) => {
    const th = document.createElement("th");
    th.textContent = w;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);

  chartSeries.forEach((s) => {
    const tr = document.createElement("tr");
    const nameTd = document.createElement("td");
    nameTd.textContent = s.label;
    tr.appendChild(nameTd);
    s.values.forEach((v) => {
      const td = document.createElement("td");
      td.className = "num";
      td.textContent = v;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });
}

function renderCompetitorGrid() {
  const grid = document.getElementById("competitor-grid");
  grid.replaceChildren();

  CONSOLE_DATA.brands.forEach((brand) => {
    const card = document.createElement("div");
    card.className = `competitor-card${brand.isHome ? " is-home" : ""}`;

    const top = document.createElement("div");
    top.className = "card-top";

    const name = document.createElement("div");
    name.className = "brand-name";
    const dot = document.createElement("span");
    dot.className = "brand-dot";
    dot.style.background = brandColorFor(brand);
    const nameText = document.createElement("span");
    nameText.textContent = brand.name;
    name.appendChild(dot);
    name.appendChild(nameText);

    const pill = document.createElement("span");
    pill.className = `status-pill ${brand.sentiment}`;
    pill.textContent = statusLabel(brand.sentiment);

    top.appendChild(name);
    top.appendChild(pill);

    const metrics = document.createElement("div");
    metrics.className = "card-metrics";
    metrics.innerHTML = `
      <div>Share of voice<strong>${brand.shareOfVoice}%</strong></div>
      <div>Spend index<strong>${brand.trackedSpendIndex}</strong></div>
    `;

    const sparkWrap = document.createElement("div");
    sparkWrap.className = "sparkline";
    const trendSeries = CONSOLE_DATA.spendTrend.series.find((s) => s.brandId === brand.id);
    const sparkValues = trendSeries ? trendSeries.values : [brand.trackedSpendIndex, brand.trackedSpendIndex];

    card.appendChild(top);
    card.appendChild(metrics);
    card.appendChild(sparkWrap);
    grid.appendChild(card);

    renderSparkline(sparkWrap, { values: sparkValues, color: brandColorFor(brand) });
  });
}

function renderCreativeFeed() {
  const list = document.getElementById("creative-feed");
  list.replaceChildren();

  CONSOLE_DATA.creativeFeed.forEach((item) => {
    const brand = brandsById[item.brandId];
    const li = document.createElement("li");
    li.className = "feed-item";

    const thumb = document.createElement("div");
    thumb.className = "feed-thumb";
    thumb.style.background = brandColorFor(brand);
    thumb.style.opacity = "0.85";

    const body = document.createElement("div");
    body.className = "feed-body";
    const headline = document.createElement("p");
    headline.textContent = item.headline;

    const meta = document.createElement("div");
    meta.className = "feed-meta";
    const brandTag = document.createElement("span");
    brandTag.className = "brand-tag";
    const brandDot = document.createElement("span");
    brandDot.className = "brand-dot";
    brandDot.style.width = "6px";
    brandDot.style.height = "6px";
    brandDot.style.background = brandColorFor(brand);
    brandDot.style.display = "inline-block";
    brandTag.appendChild(brandDot);
    const brandName = document.createElement("span");
    brandName.textContent = brand.name;
    brandTag.appendChild(brandName);

    const channel = document.createElement("span");
    channel.textContent = `${item.channel} · ${item.format}`;

    const date = document.createElement("span");
    date.textContent = new Date(item.date).toLocaleDateString("en-US", { month: "short", day: "numeric" });

    meta.appendChild(brandTag);
    meta.appendChild(channel);
    meta.appendChild(date);

    body.appendChild(headline);
    body.appendChild(meta);

    li.appendChild(thumb);
    li.appendChild(body);
    list.appendChild(li);
  });
}

function renderPromoCalendar() {
  const tbody = document.querySelector("#promo-table tbody");
  tbody.replaceChildren();

  CONSOLE_DATA.promoCalendar.forEach((promo) => {
    const brand = brandsById[promo.brandId];
    const tr = document.createElement("tr");

    const brandTd = document.createElement("td");
    const brandTag = document.createElement("span");
    brandTag.className = "brand-tag";
    const dot = document.createElement("span");
    dot.className = "brand-dot";
    dot.style.width = "8px";
    dot.style.height = "8px";
    dot.style.display = "inline-block";
    dot.style.background = brandColorFor(brand);
    brandTag.appendChild(dot);
    const brandName = document.createElement("span");
    brandName.textContent = brand.name;
    brandTag.appendChild(brandName);
    brandTd.appendChild(brandTag);

    const promoTd = document.createElement("td");
    promoTd.textContent = promo.promo;

    const channelTd = document.createElement("td");
    channelTd.textContent = promo.channel;

    const windowTd = document.createElement("td");
    windowTd.className = "num";
    windowTd.textContent = formatDateRange(promo.start, promo.end);

    const statusTd = document.createElement("td");
    const pill = document.createElement("span");
    pill.className = `status-pill ${promo.status}`;
    pill.textContent = statusLabel(promo.status);
    statusTd.appendChild(pill);

    tr.appendChild(brandTd);
    tr.appendChild(promoTd);
    tr.appendChild(channelTd);
    tr.appendChild(windowTd);
    tr.appendChild(statusTd);
    tbody.appendChild(tr);
  });
}

function renderCampaigns() {
  const list = document.getElementById("campaign-list");
  list.replaceChildren();

  CONSOLE_DATA.ownCampaigns.forEach((c) => {
    const row = document.createElement("div");
    row.className = "campaign-row";

    const left = document.createElement("div");
    const name = document.createElement("div");
    name.className = "campaign-name";
    name.textContent = c.name;
    const meta = document.createElement("div");
    meta.className = "campaign-meta";
    meta.textContent = `${c.channel} · ${c.spend} · ${c.kpi}`;
    left.appendChild(name);
    left.appendChild(meta);

    const right = document.createElement("div");
    right.className = "campaign-right";
    const pill = document.createElement("span");
    pill.className = `status-pill ${c.status}`;
    pill.textContent = statusLabel(c.status);
    right.appendChild(pill);

    row.appendChild(left);
    row.appendChild(right);
    list.appendChild(row);
  });
}

function renderAll() {
  renderHeader();
  renderKpis();
  renderShareOfVoice();
  renderSpendTrend();
  renderCompetitorGrid();
  renderCreativeFeed();
  renderPromoCalendar();
  renderCampaigns();
}

function wireInteractions() {
  // Date range chips are cosmetic until a backend supplies range-scoped data.
  document.getElementById("date-filter").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-range]");
    if (!btn) return;
    document.querySelectorAll("#date-filter .filter-chip").forEach((c) => c.setAttribute("aria-pressed", "false"));
    btn.setAttribute("aria-pressed", "true");
  });

  document.querySelectorAll("[data-toggle-table]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-toggle-table");
      const chart = document.getElementById(`${key}-chart`);
      const tableWrap = document.getElementById(`${key}-table-wrap`);
      const showingTable = !tableWrap.classList.contains("hidden");
      tableWrap.classList.toggle("hidden", showingTable);
      chart.classList.toggle("hidden", !showingTable);
      const legend = document.getElementById(`${key}-legend`);
      if (legend) legend.classList.toggle("hidden", !showingTable);
      btn.textContent = showingTable ? "View as table" : "View as chart";
    });
  });

  document.getElementById("theme-toggle").addEventListener("click", () => {
    const root = document.documentElement;
    const current = root.getAttribute("data-theme");
    const next = current === "dark" ? "light" : current === "light" ? null : "dark";
    if (next) root.setAttribute("data-theme", next);
    else root.removeAttribute("data-theme");
    renderAll();
  });
}

renderAll();
wireInteractions();
