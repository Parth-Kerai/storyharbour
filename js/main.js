/**
 * StoryHarbour – main script
 * ICT726 Web Development – Assessment 3 (Static website)
 * Student: Parth Pravin Kerai (20037757)
 *
 * How this file is organised
 * - It is loaded with <script defer>, so the page is drawn first and the
 *   script runs when the HTML is ready.
 * - It is "unobtrusive": the HTML has no onclick attributes. The script finds
 *   elements by their data-* attributes and adds behaviour to them.
 * - Each feature has its own small function. init() at the bottom runs them.
 *   A feature simply does nothing on a page that does not use it.
 *
 * Features
 *  1. Mobile navigation menu
 *  2. Monthly / yearly pricing toggle
 *  3. Plan comparison table
 *  4. FAQ accordion
 *  5. FAQ search
 *  6. Form validation (sign-up and contact forms)
 *  7. Sign-up form: chosen plan and price summary
 *  8. Message character counter
 *  9. Back-to-top link
 * 10. Footer year
 * 11. Gallery lightbox (media page)
 */
(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     Shared helpers
     ------------------------------------------------------------------------ */

  // PERSONALISE: this must match the laptop breakpoint in css/styles.css.
  var DESKTOP_QUERY = '(min-width: 769px)';
  var STORAGE_KEY = 'storyharbour-billing';
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /** Turns the number 9.9 into the text "$9.90". */
  function formatPrice(value) {
    return '$' + Number(value).toFixed(2);
  }

  /** Reads a saved value. Storage can be blocked, so errors are ignored. */
  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  /** Saves a value. If storage is blocked the site still works. */
  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      /* Nothing to do: remembering the choice is only a convenience. */
    }
  }

  /** Returns true when the visitor has asked their device for less motion. */
  function prefersReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  /* ------------------------------------------------------------------------
     1. Mobile navigation menu
     The button opens and closes the menu on small screens.
     aria-expanded tells screen readers whether the menu is open.
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var nav = document.querySelector('[data-nav]');
    if (!toggle || !nav) {
      return;
    }

    // The button text stays "Menu". aria-expanded and the icon show its state.
    function setOpen(isOpen) {
      toggle.setAttribute('aria-expanded', String(isOpen));
      nav.classList.toggle('is-open', isOpen);
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });

    // Escape closes the menu and returns focus to the button.
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });

    // A click or tap outside the header closes the menu.
    document.addEventListener('click', function (event) {
      var isOpen = toggle.getAttribute('aria-expanded') === 'true';
      if (isOpen && !event.target.closest('.site-header')) {
        setOpen(false);
      }
    });

    // When the screen becomes wide, the menu goes back to its closed state.
    window.matchMedia(DESKTOP_QUERY).addEventListener('change', function (event) {
      if (event.matches) {
        setOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Monthly / yearly pricing toggle
     Prices live in the HTML as data-monthly and data-yearly attributes.
     This function swaps the text when the billing period changes.
     ------------------------------------------------------------------------ */
  function applyBilling(period) {
    // Prices, for example <span data-price data-monthly="9.99" data-yearly="99.90">
    document.querySelectorAll('[data-price]').forEach(function (element) {
      element.textContent = formatPrice(element.dataset[period]);
    });

    // Text that changes with the period, for example "per month" / "per year"
    document.querySelectorAll('[data-monthly-text]').forEach(function (element) {
      element.textContent = period === 'yearly' ? element.dataset.yearlyText : element.dataset.monthlyText;
    });

    // "Choose plan" links carry the billing period to the sign-up form
    document.querySelectorAll('[data-plan-link]').forEach(function (link) {
      link.setAttribute('href', link.getAttribute('href').replace(/billing=\w+/, 'billing=' + period));
    });
  }

  function initBillingToggle() {
    var toggle = document.querySelector('[data-billing-toggle]');
    if (!toggle) {
      return;
    }
    var status = document.querySelector('[data-billing-status]');
    var radios = toggle.querySelectorAll('input[name="billing"]');

    // Start with the period the visitor chose last time, if there is one.
    var saved = readStorage(STORAGE_KEY);
    if (saved === 'monthly' || saved === 'yearly') {
      radios.forEach(function (radio) {
        radio.checked = radio.value === saved;
      });
      applyBilling(saved);
    }

    radios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        applyBilling(radio.value);
        writeStorage(STORAGE_KEY, radio.value);
        status.textContent = radio.value === 'yearly'
          ? 'Yearly prices are now shown. You get two months free.'
          : 'Monthly prices are now shown.';
        // The comparison table also shows prices, so refresh its row check.
        document.dispatchEvent(new CustomEvent('storyharbour:pricechange'));
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Plan comparison table
     Visitors choose which plans (columns) to compare and can hide the rows
     where every chosen plan has the same value.
     ------------------------------------------------------------------------ */
  function initComparison() {
    var root = document.querySelector('[data-compare]');
    if (!root) {
      return;
    }
    var planBoxes = Array.from(root.querySelectorAll('[data-compare-plan]'));
    var diffBox = root.querySelector('[data-compare-diff]');
    var status = root.querySelector('[data-compare-status]');
    var cells = Array.from(root.querySelectorAll('[data-col]'));
    var rows = Array.from(root.querySelectorAll('tbody tr'));

    function update() {
      var chosen = planBoxes.filter(function (box) {
        return box.checked;
      });
      var chosenValues = chosen.map(function (box) {
        return box.value;
      });

      // At least two plans are needed, so the last two cannot be unticked.
      planBoxes.forEach(function (box) {
        box.disabled = box.checked && chosen.length <= 2;
      });

      // Show or hide each column.
      cells.forEach(function (cell) {
        cell.hidden = chosenValues.indexOf(cell.dataset.col) === -1;
      });

      // Show or hide each row.
      var shownRows = 0;
      rows.forEach(function (row) {
        var values = Array.from(row.querySelectorAll('td'))
          .filter(function (cell) {
            return !cell.hidden;
          })
          .map(function (cell) {
            return cell.textContent.trim();
          });
        var allSame = values.every(function (value) {
          return value === values[0];
        });
        row.hidden = diffBox.checked && allSame;
        if (!row.hidden) {
          shownRows += 1;
        }
      });

      status.textContent = 'Comparing ' + chosen.length + ' plans. Showing ' + shownRows + ' of ' + rows.length + ' features.';
    }

    planBoxes.forEach(function (box) {
      box.addEventListener('change', update);
    });
    diffBox.addEventListener('change', update);
    document.addEventListener('storyharbour:pricechange', update);
    update();
  }

  /* ------------------------------------------------------------------------
     4. FAQ accordion
     Follows the W3C accordion pattern: a button in a heading, with
     aria-expanded on the button and the "hidden" attribute on the answer.
     Buttons work with Enter and Space without any extra code.
     ------------------------------------------------------------------------ */
  function initAccordion() {
    var root = document.querySelector('[data-accordion]');
    if (!root) {
      return;
    }
    var triggers = Array.from(root.querySelectorAll('.accordion__trigger'));
    var toggleAll = document.querySelector('[data-accordion-toggle-all]');

    function setExpanded(trigger, isExpanded) {
      var panel = document.getElementById(trigger.getAttribute('aria-controls'));
      trigger.setAttribute('aria-expanded', String(isExpanded));
      panel.hidden = !isExpanded;
    }

    function allExpanded() {
      return triggers.every(function (trigger) {
        return trigger.getAttribute('aria-expanded') === 'true';
      });
    }

    function updateToggleAll() {
      if (toggleAll) {
        toggleAll.textContent = allExpanded() ? 'Close all answers' : 'Open all answers';
      }
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        setExpanded(trigger, trigger.getAttribute('aria-expanded') !== 'true');
        updateToggleAll();
      });
    });

    if (toggleAll) {
      toggleAll.addEventListener('click', function () {
        var shouldOpen = !allExpanded();
        triggers.forEach(function (trigger) {
          setExpanded(trigger, shouldOpen);
        });
        updateToggleAll();
      });
    }

    // A link such as faq.html#faq-cancel opens that question.
    var target = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    if (target && target.classList.contains('accordion__trigger')) {
      setExpanded(target, true);
      updateToggleAll();
      target.focus();
    }
  }

  /* ------------------------------------------------------------------------
     5. FAQ search
     Hides questions that do not contain the search words and tells the
     visitor (and screen readers) how many are left.
     ------------------------------------------------------------------------ */
  function initFaqSearch() {
    var input = document.querySelector('[data-faq-search]');
    if (!input) {
      return;
    }
    var status = document.querySelector('[data-faq-status]');
    var emptyMessage = document.querySelector('[data-faq-empty]');
    var items = Array.from(document.querySelectorAll('[data-accordion-item]'));
    var groups = Array.from(document.querySelectorAll('[data-faq-group]'));
    var timer = null;

    function filter() {
      var words = input.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var shown = 0;

      items.forEach(function (item) {
        var text = item.textContent.toLowerCase();
        var matches = words.every(function (word) {
          return text.indexOf(word) !== -1;
        });
        item.hidden = !matches;
        if (matches) {
          shown += 1;
        }
      });

      // Hide a group heading when all of its questions are hidden.
      groups.forEach(function (group) {
        group.hidden = !group.querySelector('[data-accordion-item]:not([hidden])');
      });

      emptyMessage.hidden = shown > 0;
      status.textContent = 'Showing ' + shown + ' of ' + items.length + ' questions.';
    }

    // Wait until typing pauses, so screen readers are not interrupted on every key.
    input.addEventListener('input', function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(filter, 250);
    });
  }

  /* ------------------------------------------------------------------------
     6. Form validation
     Rules come from the HTML attributes (required, type="email", minlength).
     Messages come from data-msg-* attributes, so all wording stays in the HTML.
     ------------------------------------------------------------------------ */

  /** Returns an error message for one field, or an empty string if it is valid. */
  function getFieldError(field) {
    if (field.type === 'checkbox') {
      return field.required && !field.checked ? field.dataset.msgRequired : '';
    }
    var value = field.value.trim();
    if (field.required && value === '') {
      return field.dataset.msgRequired;
    }
    if (value !== '' && field.type === 'email' && !EMAIL_PATTERN.test(value)) {
      return field.dataset.msgInvalid;
    }
    if (value !== '' && field.minLength > 0 && value.length < field.minLength) {
      return field.dataset.msgShort;
    }
    return '';
  }

  /** Shows or clears the message under one field. */
  function showFieldError(field, message) {
    var errorElement = document.getElementById(field.id + '-error');
    if (message) {
      field.setAttribute('aria-invalid', 'true');
      errorElement.querySelector('[data-error-text]').textContent = message;
      errorElement.hidden = false;
    } else {
      field.removeAttribute('aria-invalid');
      errorElement.hidden = true;
    }
  }

  /** Finds the visible label text of a field (used in screen reader messages). */
  function getLabelText(field) {
    var label = document.querySelector('label[for="' + field.id + '"]');
    return label ? label.textContent.replace('(required)', '').trim() : field.name;
  }

  /* A mouse press moves focus before the click is finished. If an error
     message appeared at that moment, the page would move and the click could
     miss its target (for example the submit button). So while the pointer is
     pressed, the check waits and runs just after the pointer is released. */
  var pointerIsDown = false;
  var waitingChecks = [];

  function initPointerTracking() {
    document.addEventListener('pointerdown', function () {
      pointerIsDown = true;
    });
    ['pointerup', 'pointercancel'].forEach(function (type) {
      document.addEventListener(type, function () {
        pointerIsDown = false;
        var checks = waitingChecks;
        waitingChecks = [];
        // setTimeout lets the click event finish first.
        window.setTimeout(function () {
          checks.forEach(function (runCheck) {
            runCheck();
          });
        }, 0);
      });
    });
  }

  function initForm(form) {
    var panel = form.closest('.form-panel');
    var summary = panel.querySelector('[data-error-summary]');
    var summaryList = panel.querySelector('[data-error-list]');
    var success = panel.querySelector('[data-form-success]');
    var successText = panel.querySelector('[data-success-text]');
    var resetButton = panel.querySelector('[data-form-reset]');
    var live = form.querySelector('[data-form-live]');
    var fields = Array.from(form.querySelectorAll('[data-msg-required]'));

    // Turn off the browser's own pop-up messages. Ours are easier to read
    // and work the same way in every browser.
    form.setAttribute('novalidate', '');

    fields.forEach(function (field) {
      // Check a field when the visitor leaves it, but only if they typed something.
      function checkOnLeave() {
        var hasValue = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';
        if (!form.hidden && (hasValue || field.getAttribute('aria-invalid') === 'true')) {
          var message = getFieldError(field);
          showFieldError(field, message);
          live.textContent = message ? getLabelText(field) + ': ' + message : '';
        }
      }

      field.addEventListener('blur', function () {
        if (pointerIsDown) {
          waitingChecks.push(checkOnLeave);
        } else {
          checkOnLeave();
        }
      });

      // Remove the error as soon as the mistake is fixed.
      var fixEvent = field.type === 'checkbox' || field.tagName === 'SELECT' ? 'change' : 'input';
      field.addEventListener(fixEvent, function () {
        if (field.getAttribute('aria-invalid') === 'true' && getFieldError(field) === '') {
          showFieldError(field, '');
        }
      });
    });

    form.addEventListener('submit', function (event) {
      // A static site has no server, so the form is never really sent.
      event.preventDefault();
      summaryList.textContent = '';

      var invalidFields = fields.filter(function (field) {
        var message = getFieldError(field);
        showFieldError(field, message);
        if (message) {
          // Each summary line is a link that jumps to the field.
          var item = document.createElement('li');
          var link = document.createElement('a');
          link.href = '#' + field.id;
          link.textContent = message;
          link.addEventListener('click', function (clickEvent) {
            clickEvent.preventDefault();
            field.focus();
          });
          item.appendChild(link);
          summaryList.appendChild(item);
        }
        return message !== '';
      });

      if (invalidFields.length > 0) {
        summary.hidden = false;
        summary.focus();
        return;
      }

      // Success: hide the form and show a confirmation message.
      summary.hidden = true;
      successText.textContent = buildSuccessMessage(form);
      form.hidden = true;
      success.hidden = false;
      success.focus();
    });

    resetButton.addEventListener('click', function () {
      form.reset();
      fields.forEach(function (field) {
        showFieldError(field, '');
      });
      success.hidden = true;
      form.hidden = false;
      // reset() does not fire change events, so refresh the extra displays.
      form.dispatchEvent(new CustomEvent('storyharbour:reset'));
      fields[0].focus();
    });
  }

  /** Writes the confirmation sentence. textContent is used, never innerHTML,
      so anything the visitor typed is shown as plain text and cannot run as code. */
  function buildSuccessMessage(form) {
    var firstName = form.elements.name.value.trim().split(/\s+/)[0];
    if (form.dataset.form === 'signup') {
      var plan = form.elements.plan.selectedOptions[0];
      var period = form.elements.billing.value;
      return 'Thank you, ' + firstName + '. You chose the ' + plan.textContent + ' plan, billed ' + period +
        '. After your 14-day free trial the price is ' + formatPrice(plan.dataset[period]) +
        (period === 'yearly' ? ' a year.' : ' a month.');
    }
    return 'Thank you, ' + firstName + '. In a real service, our support team would reply to ' +
      form.elements.email.value.trim() + ' within one business day.';
  }

  function initForms() {
    var forms = document.querySelectorAll('form[data-validate]');
    if (forms.length > 0) {
      initPointerTracking();
      forms.forEach(initForm);
    }
  }

  /* ------------------------------------------------------------------------
     7. Sign-up form: chosen plan and price summary
     A "Choose plan" link such as contact.html?plan=family&billing=yearly
     pre-selects the plan. The summary line then shows the price.
     ------------------------------------------------------------------------ */
  function initSignupSummary() {
    var planSelect = document.querySelector('[data-signup-plan]');
    if (!planSelect) {
      return;
    }
    var form = planSelect.form;
    var summary = form.querySelector('[data-signup-summary]');
    var billingRadios = Array.from(form.querySelectorAll('[data-signup-billing]'));

    function update() {
      var option = planSelect.selectedOptions[0];
      var period = form.elements.billing.value;
      if (!option || option.value === '') {
        summary.textContent = 'Choose a plan to see your price.';
        return;
      }
      summary.textContent = option.textContent + ', billed ' + period + ': ' +
        formatPrice(option.dataset[period]) + (period === 'yearly' ? ' a year' : ' a month') +
        ' after your 14-day free trial.';
    }

    // Read the plan and billing period from the page address, then from storage.
    var params = new URLSearchParams(window.location.search);
    var plan = params.get('plan');
    var period = params.get('billing') || readStorage(STORAGE_KEY);

    if (plan && planSelect.querySelector('option[value="' + CSS.escape(plan) + '"]')) {
      planSelect.value = plan;
    }
    billingRadios.forEach(function (radio) {
      if (radio.value === period) {
        radio.checked = true;
      }
    });

    planSelect.addEventListener('change', update);
    billingRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        writeStorage(STORAGE_KEY, radio.value);
        update();
      });
    });
    form.addEventListener('storyharbour:reset', update);
    update();
  }

  /* ------------------------------------------------------------------------
     8. Message character counter
     ------------------------------------------------------------------------ */
  function initCharacterCount() {
    var source = document.querySelector('[data-char-source]');
    var counter = document.querySelector('[data-char-count]');
    if (!source || !counter) {
      return;
    }

    function update() {
      counter.textContent = String(source.value.length);
    }

    source.addEventListener('input', update);
    source.form.addEventListener('storyharbour:reset', update);
    update();
  }

  /* ------------------------------------------------------------------------
     9. Back-to-top link
     The link is plain HTML (href="#top"), so it works without JavaScript.
     The script only shows it after the visitor has scrolled down.
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    var link = document.querySelector('[data-back-to-top]');
    if (!link) {
      return;
    }
    var isWaiting = false;

    function update() {
      link.classList.toggle('is-visible', window.scrollY > 600);
      isWaiting = false;
    }

    // requestAnimationFrame limits the work to once per screen refresh.
    window.addEventListener('scroll', function () {
      if (!isWaiting) {
        isWaiting = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    link.addEventListener('click', function (event) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      // Move keyboard focus to the top as well, so Tab continues from there.
      document.querySelector('.brand').focus({ preventScroll: true });
    });

    update();
  }

  /* ------------------------------------------------------------------------
     10. Footer year
     ------------------------------------------------------------------------ */
  function initYear() {
    document.querySelectorAll('[data-year]').forEach(function (element) {
      element.textContent = String(new Date().getFullYear());
    });
  }

  /* ------------------------------------------------------------------------
     11. Gallery lightbox (media page)
     Each thumbnail is a link to its large image. The script opens that image
     in a <dialog> instead, with Previous and Next buttons and arrow keys.
     showModal() keeps keyboard focus inside the dialog, Escape closes it,
     and focus goes back to the thumbnail that opened it.
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var dialog = document.querySelector('[data-lightbox]');
    if (!dialog || typeof dialog.showModal !== 'function') {
      return;   // old browsers simply follow the link to the large image
    }
    // Each gallery (app pictures, book covers) is its own set for Previous and Next.
    var links = [];
    var img = dialog.querySelector('[data-lightbox-img]');
    var avif = dialog.querySelector('[data-lightbox-avif]');
    var webp = dialog.querySelector('[data-lightbox-webp]');
    var caption = dialog.querySelector('[data-lightbox-caption]');
    var count = dialog.querySelector('[data-lightbox-count]');
    var current = 0;
    var opener = null;

    function show(index) {
      current = (index + links.length) % links.length;
      var link = links[current];
      var base = link.dataset.large;
      avif.srcset = base + '.avif';
      webp.srcset = base + '.webp';
      img.src = base + '.jpg';
      var thumb = link.querySelector('img');
      img.alt = thumb.alt;
      img.setAttribute('width', thumb.getAttribute('width'));   // keeps the right shape (covers are tall)
      img.setAttribute('height', thumb.getAttribute('height'));
      caption.textContent = link.dataset.caption;
      count.textContent = 'Picture ' + (current + 1) + ' of ' + links.length;
    }

    document.querySelectorAll('[data-gallery]').forEach(function (gallery) {
      var set = Array.from(gallery.querySelectorAll('.gallery__link'));
      set.forEach(function (link, index) {
        link.addEventListener('click', function (event) {
          event.preventDefault();
          links = set;
          opener = link;
          show(index);
          dialog.showModal();
          dialog.querySelector('[data-lightbox-close]').focus();
        });
      });
    });

    dialog.querySelector('[data-lightbox-prev]').addEventListener('click', function () {
      show(current - 1);
    });
    dialog.querySelector('[data-lightbox-next]').addEventListener('click', function () {
      show(current + 1);
    });
    dialog.querySelector('[data-lightbox-close]').addEventListener('click', function () {
      dialog.close();
    });

    dialog.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') {
        show(current + 1);
      } else if (event.key === 'ArrowLeft') {
        show(current - 1);
      }
    });

    // A click on the dark backdrop (outside the picture) also closes it.
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener('close', function () {
      if (opener) {
        opener.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Start everything
     ------------------------------------------------------------------------ */
  function init() {
    initNavigation();
    initBillingToggle();
    initComparison();
    initAccordion();
    initFaqSearch();
    initForms();
    initSignupSummary();
    initCharacterCount();
    initBackToTop();
    initYear();
    initLightbox();
  }

  init();
})();
