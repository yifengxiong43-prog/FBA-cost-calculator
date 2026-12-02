const US_RATES = {
  '2026': {
    small: [[2.43, 3.32, 3.58], [2.49, 3.42, 3.68], [2.56, 3.45, 3.71], [2.66, 3.54, 3.80], [2.77, 3.68, 3.94], [2.82, 3.78, 4.04], [2.92, 3.91, 4.17], [2.95, 3.96, 4.22]],
    large: [[2.91, 3.73, 3.99], [3.13, 3.95, 4.21], [3.38, 4.20, 4.46], [3.78, 4.60, 4.86], [4.22, 5.04, 5.30], [4.60, 5.42, 5.68], [4.75, 5.57, 5.83], [5.00, 5.82, 6.08], [5.10, 5.92, 6.18], [5.28, 6.10, 6.36], [5.44, 6.26, 6.52], [5.85, 6.67, 6.93]],
    over3: [6.15, 6.97, 7.23]
  },
  '2027': {
    small: [[2.64, 3.75, 4.31], [2.72, 3.78, 4.34], [2.80, 3.92, 4.47], [2.83, 3.97, 4.53], [2.87, 4.06, 4.62], [2.92, 4.16, 4.73], [2.96, 4.30, 4.85], [2.99, 4.32, 4.88]],
    large: [[2.91, 3.79, 4.35], [3.13, 4.01, 4.57], [3.38, 4.26, 4.83], [3.78, 4.67, 5.23], [4.22, 5.19, 5.75], [4.60, 5.57, 6.14], [4.75, 5.72, 6.29], [5.00, 5.98, 6.54], [5.10, 6.08, 6.64], [5.28, 6.26, 6.83], [5.44, 6.42, 6.99], [5.85, 6.85, 7.41]],
    over3: [6.15, 7.16, 7.73]
  }
};

const US_PEAK_RATES = {
  '2026': {
    small: [[2.62, 3.51, 3.77], [2.68, 3.61, 3.87], [2.76, 3.65, 3.91], [2.86, 3.74, 4.00], [2.98, 3.89, 4.15], [3.03, 3.99, 4.25], [3.14, 4.13, 4.39], [3.17, 4.18, 4.44]],
    large: [[3.15, 3.97, 4.23], [3.39, 4.21, 4.47], [3.66, 4.48, 4.74], [4.07, 4.89, 5.15], [4.52, 5.34, 5.60], [4.91, 5.73, 5.99], [5.07, 5.89, 6.15], [5.33, 6.15, 6.41], [5.47, 6.29, 6.55], [5.67, 6.49, 6.75], [5.84, 6.66, 6.92], [6.26, 7.08, 7.34]],
    over3: [6.69, 7.51, 7.77]
  }
};

// 2027 introduces Small oversize for products that previously used the
// Extra-large 0–50 lb tier. The 2026 tables keep the old Extra-large rates;
// 2027 non-peak uses the new Small oversize rates.
const US_SMALL_OVERSIZE_RATES = {
  '2026': {
    nonpeak: [[25.56, 0.38], [26.33, 0.38], [26.33, 0.38]],
    peak: [[28.29, 0.38], [29.06, 0.38], [29.06, 0.38]]
  },
  '2027': {
    nonpeak: [[13.44, 0.28], [14.22, 0.28], [14.22, 0.28]]
  }
};

// US bulky tiers use the greater of unit and dimensional weight. The 2027
// table splits the former bulky tiers into small/medium/large/extra-large.
const US_BULKY_RATES = {
  '2026': {
    nonpeak: {
      'small-bulky': [7.55, 0.38],
      'large-bulky': [9.35, 0.38],
      'extra-large-bulky': [26.33, 0.38]
    },
    peak: {
      'small-bulky': [8.59, 0.38],
      'large-bulky': [10.39, 0.38],
      'extra-large-bulky': [29.06, 0.38]
    }
  },
  '2027': {
    nonpeak: {
      'small-bulky': [7.51, 0.39],
      'medium-bulky': [7.66, 0.39],
      'large-bulky': [9.88, 0.39],
      'extra-large-bulky': [10.09, 0.39]
    }
  }
};

const CA_RATES = {
  '2026': {
    standard: {
      nonpeak: [5.92, 6.12, 6.36, 6.73, 7.23, 7.40, 7.71, 7.95, 8.25, 8.49, 8.58, 8.84, 9.04, 9.29, 9.60],
      peak: [6.28, 6.49, 6.74, 7.13, 7.65, 7.84, 8.17, 8.43, 8.74, 8.99, 9.10, 9.37, 9.58, 9.85, 10.17]
    }
  },
  '2027': {
    small: [4.53, 4.78, 5.09, 5.36, 5.70],
    large: [6.01, 6.21, 6.46, 6.83, 7.34, 7.51, 7.83, 8.07, 8.37, 8.62, 8.71, 8.97, 9.18, 9.43, 9.74]
  }
};

const SMALL_STANDARD_MAX_LB = [0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const LARGE_STANDARD_MAX_LB = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3];

export function getLocalDateIso(date = new Date()) {
  const pad = value => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function parseDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return null;
  const [year, month, day] = date.split('-').map(Number);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  return parsedDate.getUTCFullYear() === year && parsedDate.getUTCMonth() === month - 1 && parsedDate.getUTCDate() === day
    ? { year, month, day } : null;
}

export function getUsFeeSeason(date) {
  const parsed = parseDate(date);
  if (!parsed) return null;
  const { year, month, day } = parsed;
  const isPeak = (month === 10 && day >= 15) || month === 11 || month === 12 || (month === 1 && day <= 14);
  if (isPeak) {
    const startYear = month === 1 ? year - 1 : year;
    return { season: '旺季', ratePeriod: `${startYear}-10-15 至 ${startYear + 1}-01-14` };
  }
  return { season: '淡季', ratePeriod: `${year}-01-15 至 ${year}-10-14` };
}

export const getCanadaFeeSeason = getUsFeeSeason;

// Amazon's supplied 2026 US and Canada rate cards state that a 3.5%
// fuel and logistics-related surcharge applies to FBA fulfillment fees.
export const FBA_FUEL_SURCHARGE_RATE = 0.035;

export function calculateFbaFuelSurcharge({ country, baseFee }) {
  const currencies = { US: 'USD', CA: 'CAD' };
  const currency = currencies[country];
  if (!currency) return { status: 'not_applicable', country, currency: null, amount: null };
  if (!Number.isFinite(baseFee) || baseFee < 0) {
    return { status: 'pending', country, currency, amount: null, rate: FBA_FUEL_SURCHARGE_RATE };
  }
  return {
    status: 'ok',
    country,
    currency,
    rate: FBA_FUEL_SURCHARGE_RATE,
    amount: Math.round(baseFee * FBA_FUEL_SURCHARGE_RATE * 100) / 100
  };
}

// The page exposes an explicit season selector. Keep the date based helper
// above for old snapshots and callers, while allowing the calculator to run
// without inventing a calendar date.
export function normalizeFeeSeason(value) {
  if (value === '旺季' || value === 'peak') return '旺季';
  if (value === '淡季' || value === 'nonpeak' || value === 'offpeak') return '淡季';
  return null;
}

export function getSelectedFeeSeason(value) {
  const season = normalizeFeeSeason(value);
  if (!season) return null;
  return { season, ratePeriod: season === '旺季' ? '当前选择：旺季' : '当前选择：淡季' };
}

function resolveFeeSeason(date, season) {
  if (season) return getSelectedFeeSeason(season);
  return getUsFeeSeason(date);
}

function validateCommon({ dimensionsMm, weightG, priceUsd, date, season }, requirePrice = true) {
  if (!Array.isArray(dimensionsMm) || dimensionsMm.length !== 3 || dimensionsMm.some(value => !Number.isFinite(value) || value <= 0)
    || !Number.isFinite(weightG) || weightG <= 0 || (requirePrice && (!Number.isFinite(priceUsd) || priceUsd <= 0)) || !resolveFeeSeason(date, season)) {
    throw new TypeError(requirePrice ? '请提供有效的包装尺寸、重量、售价和淡旺季。' : '请提供有效的包装尺寸、重量和淡旺季。');
  }
}

function usRatesFor(date, season, explicitSeason) {
  const dateYear = date ? Number(date.slice(0, 4)) : null;
  const rateYear = explicitSeason ? (season.season === '旺季' ? 2026 : 2027)
    : (season.season === '旺季' ? Number(season.ratePeriod.slice(0, 4)) : dateYear);
  return { rates: season.season === '旺季' ? US_PEAK_RATES[String(rateYear)] : US_RATES[String(rateYear)], rateYear };
}

export function calculateUsFba({ dimensionsMm, weightG, dimensionalWeightG: _providedDimensionalWeightG, priceUsd, date, season }) {
  validateCommon({ dimensionsMm, weightG, priceUsd, date, season });
  const feeSeason = resolveFeeSeason(date, season);
  const { rates, rateYear } = usRatesFor(date, feeSeason, Boolean(season));
  if (!rates) return { status: 'missing_rate', total: null, season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, reason: `${feeSeason.ratePeriod} 的美国费率资料尚未导入。` };

  const inches = dimensionsMm.map(value => value / 25.4).sort((a, b) => b - a);
  const unitLb = weightG / 453.59237;
  const dimensionalLb = inches[0] * inches[1] * inches[2] / 139;
  const fitsSmall = inches.every((value, index) => value <= [15, 12, 0.75][index] + 1e-10);
  const fitsLarge = inches.every((value, index) => value <= [18, 14, 8][index] + 1e-10);
  const oversizeDimensionalLb = inches[0] * Math.max(inches[1], 2) * Math.max(inches[2], 2) / 139;
  const oversizeBillableLb = Math.max(unitLb, oversizeDimensionalLb);
  const girthIn = 2 * (inches[1] + inches[2]);
  const fitsWithin = (limits) => inches.every((value, index) => value <= limits[index] + 1e-10)
    && inches[0] + girthIn <= 130 + 1e-10
    && oversizeBillableLb <= 50 + 1e-10;
  const bulkyTier = rateYear === 2027
    ? (fitsWithin([28, 24, 20]) ? 'small-bulky'
      : fitsWithin([37, 28, 20]) ? 'medium-bulky'
        : fitsWithin([52, 28, 28]) ? 'large-bulky'
          : fitsWithin([59, 33, 33]) ? 'extra-large-bulky' : null)
    : (fitsWithin([37, 28, 20]) ? 'small-bulky'
      : fitsWithin([59, 33, 33]) ? 'large-bulky' : null);
  const fitsSmallOversize = !fitsLarge
    && !bulkyTier
    && inches[0] <= 72
    && inches[0] + girthIn <= 130 + 1e-10
    && oversizeBillableLb <= 50 + 1e-10;
  const sizeTier = fitsSmall && unitLb <= 1
    ? 'small-standard-1'
    : fitsLarge
      ? 'large-standard'
      : bulkyTier
        ? bulkyTier
      : fitsSmallOversize
        ? 'small-oversize'
        : null;
  if (!sizeTier) return { status: 'unsupported', total: null, reason: '包装尺寸超出已录入的美国标准尺寸档范围。' };

  const priceIndex = priceUsd < 10 ? 0 : priceUsd <= 50 ? 1 : 2;
  let baseFee;
  let billedWeightLb;
  let tier;
  if (sizeTier.endsWith('-bulky') || sizeTier === 'small-oversize') {
    const seasonKey = feeSeason.season === '旺季' ? 'peak' : 'nonpeak';
    const rateTable = sizeTier === 'small-oversize' ? US_SMALL_OVERSIZE_RATES : US_BULKY_RATES;
    const rawTierRates = rateTable[String(rateYear)]?.[seasonKey]?.[sizeTier]
      || (sizeTier === 'small-oversize' ? rateTable[String(rateYear)]?.[seasonKey]?.[priceIndex] : null);
    const displayTier = sizeTier === 'small-oversize'
      ? 'Small oversize'
      : ({ 'small-bulky': 'Small bulky', 'medium-bulky': 'Medium bulky', 'large-bulky': 'Large bulky', 'extra-large-bulky': 'Extra-large bulky' }[sizeTier] || sizeTier);
    if (!rawTierRates) return { status: 'missing_rate', total: null, tier: displayTier, season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, reason: `${feeSeason.ratePeriod} 的美国 ${displayTier} 费率资料尚未导入。` };
    billedWeightLb = Math.ceil(oversizeBillableLb - 1e-10);
    const [firstLb, perLb] = rawTierRates;
    baseFee = firstLb + Math.max(0, billedWeightLb - 1) * perLb;
    tier = displayTier;
  } else if (sizeTier === 'small-standard-1') {
    const index = SMALL_STANDARD_MAX_LB.findIndex(max => unitLb <= max + 1e-10);
    if (index < 0) return { status: 'unsupported', total: null, reason: '小号标准尺寸 1 的费率表最高到 16 盎司。' };
    baseFee = rates.small[index][priceIndex];
    billedWeightLb = SMALL_STANDARD_MAX_LB[index];
    tier = '小号标准尺寸 1';
  } else {
    const billableLb = Math.max(unitLb, dimensionalLb);
    if (billableLb > 20) return { status: 'unsupported', total: null, reason: '大号标准尺寸费率表最高到 20 磅。' };
    billedWeightLb = Math.ceil(billableLb / 0.25 - 1e-10) * 0.25;
    if (billedWeightLb <= 3) {
      const index = LARGE_STANDARD_MAX_LB.findIndex(max => billedWeightLb <= max + 1e-10);
      baseFee = rates.large[index][priceIndex];
    } else {
      baseFee = rates.over3[priceIndex] + Math.ceil((billedWeightLb - 3) / 0.25 - 1e-10) * 0.08;
    }
    tier = '大号标准尺寸';
  }
  return { status: 'ok', currency: 'USD', tier, billedWeightLb, dimensionalWeightLb: sizeTier.endsWith('-bulky') || sizeTier === 'small-oversize' ? oversizeDimensionalLb : dimensionalLb, total: Math.round(baseFee * 100) / 100, season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, rateYear };
}

export function calculateCanadaFba({ dimensionsMm, weightG, sizeTier = 'large-standard', date, season }) {
  validateCommon({ dimensionsMm, weightG, date, season }, false);
  if (sizeTier === 'small-oversize') {
    const feeSeason = resolveFeeSeason(date, season);
    return { status: 'unsupported', currency: 'CAD', total: null, tier: 'Small oversize', season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, reason: '加拿大当前资料未接入 Small oversize 费率。' };
  }
  const feeSeason = resolveFeeSeason(date, season);
  const rateYear = season ? (feeSeason.season === '旺季' ? 2026 : 2027)
    : (feeSeason.season === '旺季' ? Number(feeSeason.ratePeriod.slice(0, 4)) : Number(date.slice(0, 4)));
  const roundedG = Math.ceil(Math.max(weightG, dimensionsMm[0] * dimensionsMm[1] * dimensionsMm[2] / 5000) / 100 - 1e-10) * 100;
  const tier = sizeTier === 'small-standard-1' || sizeTier === 'small' ? 'small' : 'large';
  let total;
  if (rateYear === 2026) {
    const rows = CA_RATES['2026'].standard[feeSeason.season === '旺季' ? 'peak' : 'nonpeak'];
    if (roundedG <= 1500) total = rows[roundedG / 100 - 1];
    else if (roundedG <= 9000) total = (feeSeason.season === '旺季' ? 11 : 10.32) + ((roundedG - 1500) / 100) * 0.09;
  } else if (rateYear === 2027 && feeSeason.season === '淡季') {
    const rows = CA_RATES['2027'][tier];
    if (rows && roundedG <= rows.length * 100) total = rows[roundedG / 100 - 1];
    else if (tier === 'large' && roundedG <= 9000) total = 10.47 + ((roundedG - 1500) / 100) * 0.09;
  }
  if (total === undefined) return { status: rateYear === 2026 || rateYear === 2027 ? 'unsupported' : 'missing_rate', total: null, season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, shippingWeightG: roundedG, reason: rateYear === 2026 || rateYear === 2027 ? '加拿大当前尺寸档或计费重量超出已导入费率表。' : `${feeSeason.ratePeriod} 的加拿大费率资料尚未导入。` };
  return { status: 'ok', currency: 'CAD', tier: tier === 'small' ? '小号标准尺寸' : '大号标准尺寸', total: Math.round(total * 100) / 100, season: feeSeason.season, ratePeriod: feeSeason.ratePeriod, shippingWeightG: roundedG, rateYear };
}
