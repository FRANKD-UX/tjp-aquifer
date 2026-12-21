import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateFinance, readAssumption, financeDisplay } from '../src/lib/startup-finance.ts';

test('capital, operating costs, margin, surplus, break-even and recovery use the entered figures', () => {
  const result = calculateFinance({ equipment: '12000', installation: '2000', premises: '3000', capital: '1000',
    rent: '800', utilities: '275', staffing: '1000', maintenance: '50', packaging: '80', other: '40', price: '9.75',
    variable: '3.75', volume: '800' });
  assert.equal(result.status, 'ready');
  assert.equal(result.initial, 1800000);
  assert.equal(result.overhead, 224500);
  assert.equal(result.revenue, 780000);
  assert.equal(result.operating, 524500);
  assert.equal(result.unitContribution, 600);
  assert.equal(result.contribution, 480000);
  assert.equal(result.marginPercent, 480000 / 780000 * 100);
  assert.equal(result.surplus, 255500);
  assert.equal(result.breakEven, 375);
  assert.equal(result.recovery, 1800000 / 255500);
});

test('whole-unit break-even uses exact cents', () => {
  const exact = calculateFinance({ rent: '1.20', price: '.30', variable: '.10', volume: '6' });
  assert.equal(exact.breakEven, 6);
  assert.equal(exact.surplus, 0);
  assert.equal(calculateFinance({ rent: '1.21', price: '.30', variable: '.10' }).breakEven, 7);
});

test('zero sales, losses, and nonpositive contribution are not shown as recovery', () => {
  const noSales = calculateFinance({ equipment: '500', rent: '50', price: '8', variable: '5', volume: '0' });
  assert.equal(noSales.revenue, 0);
  assert.equal(noSales.surplus, -5000);
  assert.equal(noSales.marginPercent, null);
  assert.equal(noSales.breakEven, 17);
  assert.equal(noSales.recovery, null);
  for (const variable of ['5', '8']) {
    const noMargin = calculateFinance({ rent: '50', price: '5', variable, volume: '10' });
    assert.equal(noMargin.breakEven, null);
    assert.equal(noMargin.recovery, null);
    assert.match(financeDisplay(noMargin)[7], /Not achievable/);
  }
  assert.equal(calculateFinance({ price: '0' }).breakEven, 0);
});

test('blank scenarios and invalid assumptions cannot be mistaken for projections', () => {
  assert.equal(calculateFinance({ price: ' ' }).status, 'empty');
  assert.deepEqual(calculateFinance({ price: '2e4', volume: '4.5', utilities: '-5' }), { status: 'invalid', invalid: ['utilities', 'price', 'volume'] });
  assert.equal(readAssumption('0,05', 'price'), 5);
  assert.equal(readAssumption('9999999.99', 'price'), 999999999);
  assert.equal(readAssumption('10000000', 'price'), null);
  assert.equal(readAssumption('1000000', 'volume'), null);
  assert.equal(calculateFinance({ price: '9999999.99', volume: '999999' }).revenue, 999999999 * 999999);
});
