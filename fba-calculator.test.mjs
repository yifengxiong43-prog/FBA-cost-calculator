import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateCanadaFba, calculateFbaFuelSurcharge, calculateUsFba, getLocalDateIso, getUsFeeSeason } from '../fba-calculator.mjs';

test('formats the local calendar date for the default delivery date', () => {
  assert.equal(getLocalDateIso(new Date(2026, 10, 13, 12, 0, 0)), '2026-11-13');
  assert.equal(getLocalDateIso(new Date(2027, 0, 2, 12, 0, 0)), '2027-01-02');
});

test('classifies the seasonal rate window across the year boundary', () => {
  assert.deepEqual(getUsFeeSeason('2026-10-14'), { season: '淡季', ratePeriod: '2026-01-15 至 2026-10-14' });
  assert.deepEqual(getUsFeeSeason('2026-10-15'), { season: '旺季', ratePeriod: '2026-10-15 至 2027-01-14' });
  assert.deepEqual(getUsFeeSeason('2027-01-14'), { season: '旺季', ratePeriod: '2026-10-15 至 2027-01-14' });
  assert.deepEqual(getUsFeeSeason('2027-01-15'), { season: '淡季', ratePeriod: '2027-01-15 至 2027-10-14' });
});

test('returns no season for malformed dates', () => {
  assert.equal(getUsFeeSeason('2027-13-40'), null);
});

test('automatically matches small standard size 1 and uses the price bracket without a surcharge', () => {
  const result = calculateUsFba({
    dimensionsMm: [200, 150, 18], weightG: 50, dimensionalWeightG: 40,
    priceUsd: 9.99, date: '2026-01-15'
  });
  assert.equal(result.total, 2.43);
  assert.equal(result.billedWeightLb, 0.125);
  assert.equal(result.tier, '小号标准尺寸 1');
});

test('automatically matches large standard and rounds billable weight up by 4 oz above 3 lb', () => {
  const result = calculateUsFba({
    dimensionsMm: [450, 350, 100], weightG: 1500, dimensionalWeightG: 1500,
    priceUsd: 51, date: '2026-10-14'
  });
  assert.equal(result.billedWeightLb, 7);
  assert.equal(result.total, 8.51);
});

test('selects a different US rate table for 2027 dates', () => {
  const input = { dimensionsMm: [200, 150, 18], weightG: 20, dimensionalWeightG: 20, priceUsd: 5 };
  assert.equal(calculateUsFba({ ...input, date: '2026-01-15' }).total, 2.43);
  assert.equal(calculateUsFba({ ...input, date: '2027-01-15' }).total, 2.64);
});

test('does not extrapolate US rates into dates absent from the supplied tables', () => {
  const input = { dimensionsMm: [200, 150, 80], weightG: 500, dimensionalWeightG: 500, priceUsd: 20 };
  for (const date of ['2025-10-15', '2027-10-15']) {
    const result = calculateUsFba({ ...input, date });
    assert.equal(result.status, 'missing_rate');
    assert.equal(result.total, null);
  }
});

test('uses the imported US peak-season table', () => {
  const result = calculateUsFba({
    dimensionsMm: [200, 150, 18], weightG: 50, dimensionalWeightG: 40,
    priceUsd: 9.99, date: '2026-11-10'
  });
  assert.equal(result.status, 'ok');
  assert.equal(result.total, 2.62);
  assert.equal(result.season, '旺季');
  assert.equal(result.ratePeriod, '2026-10-15 至 2027-01-14');
});

test('calculates the 2027 Small oversize example from the Amazon table', () => {
  const input = { dimensionsMm: [1371.6, 863.6, 88.9], weightG: 18597, priceUsd: 20 };
  const nonpeak = calculateUsFba({ ...input, date: '2027-02-10' });
  assert.equal(nonpeak.status, 'ok');
  assert.equal(nonpeak.tier, 'Small oversize');
  assert.equal(nonpeak.billedWeightLb, 47);
  assert.equal(nonpeak.total, 27.10);
  const peak = calculateUsFba({ ...input, date: '2026-11-10' });
  assert.equal(peak.total, 46.54);
});

test('matches a compact package as US Small bulky under the 2027 tiers', () => {
  const result = calculateUsFba({
    dimensionsMm: [500, 380, 150],
    weightG: 5200,
    priceUsd: 99,
    season: '淡季'
  });
  assert.equal(result.status, 'ok');
  assert.equal(result.tier, 'Small bulky');
  assert.equal(result.billedWeightLb, 13);
  assert.equal(result.total, 12.19);
  assert.equal(result.rateYear, 2027);
});

test('uses the 2026 small bulky rate table during the holiday peak', () => {
  const result = calculateUsFba({
    dimensionsMm: [500, 380, 150],
    weightG: 5200,
    priceUsd: 99,
    date: '2026-11-10'
  });
  assert.equal(result.tier, 'Small bulky');
  assert.equal(result.billedWeightLb, 13);
  assert.equal(result.total, 13.15);
  assert.equal(result.rateYear, 2026);
});

test('does not apply Small oversize rates to countries without supplied rates', () => {
  const result = calculateCanadaFba({ dimensionsMm: [1371.6, 863.6, 88.9], weightG: 18597, sizeTier: 'small-oversize', date: '2027-02-10' });
  assert.equal(result.status, 'unsupported');
  assert.equal(result.total, null);
});

test('calculates the documented 3.5% fuel surcharge separately for US and Canada', () => {
  assert.deepEqual(calculateFbaFuelSurcharge({ country: 'US', baseFee: 6.29 }), {
    status: 'ok', country: 'US', currency: 'USD', rate: 0.035, amount: 0.22
  });
  assert.deepEqual(calculateFbaFuelSurcharge({ country: 'CA', baseFee: 15.32 }), {
    status: 'ok', country: 'CA', currency: 'CAD', rate: 0.035, amount: 0.54
  });
  assert.equal(calculateFbaFuelSurcharge({ country: 'DE', baseFee: 4.21 }).status, 'not_applicable');
});

test('calculates Canada peak and 2027 non-peak rates separately', () => {
  const input = { dimensionsMm: [300, 200, 50], weightG: 800, sizeTier: 'large' };
  const peak = calculateCanadaFba({ ...input, date: '2026-11-13' });
  const nextYear = calculateCanadaFba({ ...input, date: '2027-02-10' });
  assert.equal(peak.total, 8.43);
  assert.equal(nextYear.total, 8.07);
  assert.equal(peak.shippingWeightG, 800);
});

test('Canada uses the larger of actual and dimensional weight and rounds up by 100 grams', () => {
  const result = calculateCanadaFba({ dimensionsMm: [300, 300, 60], weightG: 900, sizeTier: 'large', date: '2027-02-10' });
  assert.equal(result.shippingWeightG, 1100);
  assert.equal(result.total, 8.71);
});

test('reports weights beyond the large standard rate table instead of extrapolating', () => {
  const result = calculateUsFba({
    dimensionsMm: [200, 150, 80], weightG: 9200, dimensionalWeightG: 500,
    priceUsd: 20, date: '2026-03-01'
  });
  assert.equal(result.status, 'unsupported');
  assert.equal(result.total, null);
});

test('reports packages outside both supported size tiers', () => {
  const result = calculateUsFba({
    dimensionsMm: [2000, 400, 250],
    weightG: 50, dimensionalWeightG: 40, priceUsd: 10, date: '2026-03-01'
  });
  assert.equal(result.status, 'unsupported');
  assert.equal(result.total, null);
});
