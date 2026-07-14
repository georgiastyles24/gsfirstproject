/**
 * Mock data for the Popeyes x VCCP Competitive Media Console.
 * Shaped like a future API response — swap this module for a fetch()
 * call later without touching app.js or charts.js.
 */
const CONSOLE_DATA = {
  meta: {
    lastUpdated: "2026-07-14T09:00:00Z",
    dateRangeLabel: "Last 30 days",
  },

  // Fixed categorical color assignment — never re-ranked, never recycled.
  // Popeyes (home brand) gets the reserved "orange" slot; competitors take
  // the remaining seven slots in a fixed order.
  brands: [
    {
      id: "popeyes",
      name: "Popeyes",
      isHome: true,
      color: { light: "#eb6834", dark: "#d95926" },
      shareOfVoice: 22.4,
      trackedSpendIndex: 118,
      sentiment: "good",
    },
    {
      id: "cfa",
      name: "Chick-fil-A",
      isHome: false,
      color: { light: "#2a78d6", dark: "#3987e5" },
      shareOfVoice: 26.1,
      trackedSpendIndex: 142,
      sentiment: "warning",
    },
    {
      id: "kfc",
      name: "KFC",
      isHome: false,
      color: { light: "#1baf7a", dark: "#199e70" },
      shareOfVoice: 14.8,
      trackedSpendIndex: 96,
      sentiment: "good",
    },
    {
      id: "wendys",
      name: "Wendy's",
      isHome: false,
      color: { light: "#eda100", dark: "#c98500" },
      shareOfVoice: 12.2,
      trackedSpendIndex: 88,
      sentiment: "good",
    },
    {
      id: "mcdonalds",
      name: "McDonald's",
      isHome: false,
      color: { light: "#008300", dark: "#008300" },
      shareOfVoice: 15.9,
      trackedSpendIndex: 165,
      sentiment: "serious",
    },
    {
      id: "tacobell",
      name: "Taco Bell",
      isHome: false,
      color: { light: "#4a3aa7", dark: "#9085e9" },
      shareOfVoice: 4.6,
      trackedSpendIndex: 61,
      sentiment: "good",
    },
    {
      id: "canes",
      name: "Raising Cane's",
      isHome: false,
      color: { light: "#e34948", dark: "#e66767" },
      shareOfVoice: 2.9,
      trackedSpendIndex: 54,
      sentiment: "good",
    },
    {
      id: "churchs",
      name: "Church's Texas Chicken",
      isHome: false,
      color: { light: "#e87ba4", dark: "#d55181" },
      shareOfVoice: 1.1,
      trackedSpendIndex: 22,
      sentiment: "critical",
    },
  ],

  kpis: [
    {
      label: "Popeyes share of voice",
      value: "22.4%",
      delta: { value: "+1.8pt", direction: "up", isGood: true },
    },
    {
      label: "Tracked competitor spend",
      value: "$18.6M",
      delta: { value: "+6.2%", direction: "up", isGood: false },
    },
    {
      label: "Active Popeyes campaigns",
      value: "7",
      delta: { value: "+2", direction: "up", isGood: true },
    },
    {
      label: "New creative this week",
      value: "34",
      delta: { value: "-4", direction: "down", isGood: false },
    },
  ],

  // Weekly spend index, last 8 weeks — Popeyes + top 3 tracked competitors.
  spendTrend: {
    weeks: ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"],
    series: [
      { brandId: "popeyes", values: [96, 101, 104, 99, 108, 112, 115, 118] },
      { brandId: "cfa", values: [120, 125, 122, 130, 135, 138, 140, 142] },
      { brandId: "mcdonalds", values: [140, 138, 145, 150, 155, 158, 160, 165] },
      { brandId: "wendys", values: [80, 82, 85, 84, 86, 87, 88, 88] },
    ],
  },

  creativeFeed: [
    {
      brandId: "cfa",
      channel: "CTV",
      format: "15s video",
      headline: "“Summer Nights, Their Treat” combo spot",
      date: "2026-07-13",
    },
    {
      brandId: "popeyes",
      channel: "Paid Social",
      format: "Static + carousel",
      headline: "Blackened Chicken Sandwich launch teaser",
      date: "2026-07-12",
    },
    {
      brandId: "mcdonalds",
      channel: "OOH",
      format: "Digital billboard",
      headline: "$5 Meal Deal national push",
      date: "2026-07-11",
    },
    {
      brandId: "wendys",
      channel: "Paid Social",
      format: "Short video",
      headline: "Biggie Bag value reminder",
      date: "2026-07-10",
    },
    {
      brandId: "kfc",
      channel: "TV",
      format: "30s spot",
      headline: "Bucket for the Table refresh",
      date: "2026-07-09",
    },
    {
      brandId: "tacobell",
      channel: "Paid Social",
      format: "UGC-style video",
      headline: "Cantina Chicken re-launch teaser",
      date: "2026-07-08",
    },
  ],

  promoCalendar: [
    { brandId: "popeyes", promo: "Blackened Chicken Sandwich launch", channel: "Multi-channel", start: "2026-07-15", end: "2026-08-05", status: "good" },
    { brandId: "cfa", promo: "Summer Nights combo", channel: "CTV / Social", start: "2026-07-10", end: "2026-07-31", status: "warning" },
    { brandId: "mcdonalds", promo: "$5 Meal Deal", channel: "National / OOH", start: "2026-06-20", end: "2026-07-20", status: "serious" },
    { brandId: "wendys", promo: "Biggie Bag value push", channel: "Paid Social", start: "2026-07-01", end: "2026-07-28", status: "good" },
    { brandId: "kfc", promo: "Bucket for the Table", channel: "TV", start: "2026-07-05", end: "2026-07-26", status: "good" },
    { brandId: "tacobell", promo: "Cantina Chicken re-launch", channel: "Social", start: "2026-07-18", end: "2026-08-08", status: "warning" },
  ],

  // Popeyes' own campaign performance snapshot.
  ownCampaigns: [
    { name: "Blackened Chicken Sandwich Launch", channel: "Multi-channel", spend: "$3.2M", status: "good", kpi: "CTR 2.1%" },
    { name: "Late Night Cravings", channel: "Paid Social", spend: "$1.1M", status: "good", kpi: "CTR 1.6%" },
    { name: "Family Meal Bundle", channel: "CTV", spend: "$2.4M", status: "warning", kpi: "CTR 0.9%" },
    { name: "App Loyalty Push", channel: "CRM / Social", spend: "$0.6M", status: "good", kpi: "Sign-ups +14%" },
  ],
};
