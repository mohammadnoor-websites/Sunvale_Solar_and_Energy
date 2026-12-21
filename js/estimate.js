/* Sunvale Solar and Energy: estimate request form (validation, stepper, success state) */
(function () {
  'use strict';

  var form = document.querySelector('[data-estimate-form]');
  if (!form) return;

  var success = document.querySelector('[data-success]');
  var fields = {};
  var errorEls = {};
  ['name', 'email', 'phone', 'address'].forEach(function (key) {
    fields[key] = form.querySelector('[data-field="' + key + '"]');
    errorEls[key] = form.querySelector('[data-error="' + key + '"]');
  });

  var ERROR_INPUT = ['border-red-400', 'ring-2', 'ring-red-100'];
  var STEP_ACTIVE = ['bg-navy-900', 'text-white'];
  var STEP_IDLE = ['bg-white', 'text-navy-400', 'border', 'border-navy-200'];

  function setErrors(errors) {
    Object.keys(fields).forEach(function (key) {
      var msg = errors[key];
      errorEls[key].textContent = msg || '';
      errorEls[key].toggleAttribute('hidden', !msg);
      ERROR_INPUT.forEach(function (c) { fields[key].classList.toggle(c, !!msg); });
      fields[key].setAttribute('aria-invalid', String(!!msg));
    });
  }

  function validate() {
    var errors = {};
    if (fields.name.value.trim().length < 2) errors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) errors.email = 'Please enter a valid email address.';
    if (!/^[()\-\s\d+]{7,}$/.test(fields.phone.value.trim())) errors.phone = 'Please enter a phone number.';
    if (fields.address.value.trim().length < 5) errors.address = 'Please enter your street address so we can check your roof.';
    setErrors(errors);
    return Object.keys(errors).length === 0;
  }

  function setStep(step) {
    document.querySelectorAll('[data-step]').forEach(function (pill) {
      var n = Number(pill.getAttribute('data-step'));
      STEP_ACTIVE.forEach(function (c) { pill.classList.toggle(c, step >= n); });
      STEP_IDLE.forEach(function (c) { pill.classList.toggle(c, step < n); });
      if (step === n) pill.setAttribute('aria-current', 'step');
      else pill.removeAttribute('aria-current');
      pill.querySelector('[data-step-check]').toggleAttribute('hidden', !(step > n));
      pill.querySelector('[data-step-icon]').toggleAttribute('hidden', step > n);
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validate()) return;
    success.querySelector('[data-first-name]').textContent = fields.name.value.split(' ')[0];
    setStep(3);
    form.setAttribute('hidden', '');
    success.removeAttribute('hidden');
  });

  form.querySelector('[data-clear]').addEventListener('click', function () {
    Object.keys(fields).forEach(function (key) { fields[key].value = ''; });
    setErrors({});
  });
})();
