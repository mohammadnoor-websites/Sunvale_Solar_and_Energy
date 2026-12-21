/* Sunvale Solar and Energy: savings calculator (every [data-calculator] on the page works independently) */
(function () {
  'use strict';

  var ROOF_DIRECTIONS = [
    { label: 'South', factor: 1.0 },
    { label: 'East / West', factor: 0.86 },
    { label: 'North', factor: 0.72 },
    { label: 'Not sure', factor: 0.92 }
  ];
  var SHADES = [
    { label: 'No shade', factor: 1.0 },
    { label: 'Some shade', factor: 0.88 },
    { label: 'Heavy shade', factor: 0.7 }
  ];

  // Simple, deliberately conservative model:
  // - Clearwater County averages roughly 4.5-5 peak sun hours/day.
  // - Utilities price electricity around $0.19-$0.23/kWh and rise ~3%/yr.
  // - System cost ~$2.85/W before incentives; federal incentive ~30%.
  var SUN_HOURS_YEARLY = 4.7 * 365; // peak sun hours per year
  var PERFORMANCE_RATIO = 0.82; // wiring, inverter, soiling losses
  var KWH_RATE = 0.21;
  var RATE_ESCALATION = 1.03; // average yearly utility increase
  var COST_PER_WATT = 2.85;
  var FEDERAL_INCENTIVE = 0.3;

  function calculateSavings(monthlyBill, roofFactor, shadeFactor) {
    var annualBill = monthlyBill * 12;

    // A right-sized system aims to offset most of the bill, capped by roof realism.
    var targetKwh = annualBill / KWH_RATE;
    var capacityFactor = (SUN_HOURS_YEARLY / 1000) * PERFORMANCE_RATIO * roofFactor * shadeFactor;

    // kW needed to offset ~90% of the bill at these sun conditions.
    var idealKw = (targetKwh * 0.9) / (capacityFactor * 1000);
    var systemKw = Math.max(3, Math.min(14, Math.round(idealKw * 2) / 2));

    var annualKwh = systemKw * capacityFactor * 1000;

    // Yearly savings with bill growth compounding over 25 years.
    var firstYearSavings = annualKwh * KWH_RATE;
    var twentyFiveYear = 0;
    for (var year = 0; year < 25; year++) {
      twentyFiveYear += firstYearSavings * Math.pow(RATE_ESCALATION, year);
    }

    // Savings are quoted as a range: 85%-100% of modeled production.
    var netCost = systemKw * 1000 * COST_PER_WATT * (1 - FEDERAL_INCENTIVE);
    var paybackLow = netCost / (firstYearSavings * 1.03); // savings grow, so slightly faster
    var paybackHigh = netCost / firstYearSavings;

    return {
      systemKw: systemKw,
      monthlySavingsLow: Math.round((firstYearSavings * 0.85) / 12),
      monthlySavingsHigh: Math.round(firstYearSavings / 12),
      twentyFiveYearLow: Math.round((twentyFiveYear * 0.85) / 100) * 100,
      twentyFiveYearHigh: Math.round(twentyFiveYear / 100) * 100,
      paybackLow: Math.round(paybackLow * 2) / 2,
      paybackHigh: Math.round(paybackHigh * 2) / 2
    };
  }

  function formatMoney(n) {
    return n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  }

  var PILL_SELECTED = ['border-amber-500', 'bg-amber-50', 'text-amber-800', 'shadow-sm'];
  var PILL_UNSELECTED = [
    'border-navy-200', 'bg-white', 'text-navy-600',
    'hover:border-navy-300', 'hover:bg-navy-50'
  ];

  function setPill(button, selected) {
    PILL_SELECTED.forEach(function (c) { button.classList.toggle(c, selected); });
    PILL_UNSELECTED.forEach(function (c) { button.classList.toggle(c, !selected); });
    button.setAttribute('aria-pressed', String(selected));
  }

  function init(root) {
    var billInput = root.querySelector('[data-bill-input]');
    var billValue = root.querySelector('[data-bill-value]');
    var roofButtons = root.querySelectorAll('[data-roof-option]');
    var shadeButtons = root.querySelectorAll('[data-shade-option]');
    var out = {};
    root.querySelectorAll('[data-out]').forEach(function (el) { out[el.getAttribute('data-out')] = el; });

    var state = { bill: Number(billInput.value), roofIdx: 3, shadeIdx: 0 };

    function render() {
      var r = calculateSavings(state.bill, ROOF_DIRECTIONS[state.roofIdx].factor, SHADES[state.shadeIdx].factor);
      billValue.textContent = formatMoney(state.bill);
      billInput.setAttribute('aria-valuetext', formatMoney(state.bill) + ' per month');
      roofButtons.forEach(function (b, i) { setPill(b, i === state.roofIdx); });
      shadeButtons.forEach(function (b, i) { setPill(b, i === state.shadeIdx); });
      out.systemKw.textContent = r.systemKw + ' kW';
      out.monthly.textContent = formatMoney(r.monthlySavingsLow) + '\u2013' + formatMoney(r.monthlySavingsHigh);
      out.total.textContent = formatMoney(r.twentyFiveYearLow) + '\u2013' + formatMoney(r.twentyFiveYearHigh);
      out.payback.textContent = r.paybackLow + '\u2013' + r.paybackHigh + ' yrs';
    }

    billInput.addEventListener('input', function () { state.bill = Number(billInput.value); render(); });
    roofButtons.forEach(function (b) {
      b.addEventListener('click', function () { state.roofIdx = Number(b.getAttribute('data-roof-option')); render(); });
    });
    shadeButtons.forEach(function (b) {
      b.addEventListener('click', function () { state.shadeIdx = Number(b.getAttribute('data-shade-option')); render(); });
    });
    render();
  }

  document.querySelectorAll('[data-calculator]').forEach(init);
})();
