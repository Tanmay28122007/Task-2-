/**
 * Plain JavaScript DOM controller for the Greenfield Admissions Enquiry Kit.
 * Zero framework, zero build step, zero personal data in URLs or console logs.
 */
(function () {
  'use strict';

  var kit = window.GreenfieldKit;
  var constants = kit.constants;
  var i18n = kit.i18n;
  var validation = kit.validation;
  var submitAdapterFactory = kit.submitAdapter;
  var bannerKit = kit.consentBanner;

  var submitAdapter = submitAdapterFactory.createSubmitAdapter({ mode: 'dummy' });

  // Application state lives only in memory (never written to URL or console)
  var state = {
    lang: 'en',
    step: 1,
    completedUpTo: 0,
    formData: constants.createInitialFormData(),
    errors: [],
    isSubmitting: false,
    submitResult: null,
    submitError: false,
    analyticsChoice: 'unset',
    analyticsScriptsActivated: false,
    bannerOpen: false,
    bannerReopened: false,
    bannerDetailsOpen: false,
  };

  // Load saved analytics preference (non-identifying string only)
  var savedPref = bannerKit.loadAnalyticsPreference();
  if (savedPref) {
    state.analyticsChoice = savedPref.choice;
    state.bannerOpen = false;
  } else {
    state.analyticsChoice = 'unset';
    state.bannerOpen = true;
  }

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    var el = byId(id);
    if (el) el.textContent = value;
  }

  function clearChildren(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  var ALERT_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"></circle>' +
    '<line x1="12" y1="8" x2="12" y2="12"></line>' +
    '<line x1="12" y1="16" x2="12.01" y2="16"></line>' +
    '</svg>';

  var CHECK_ICON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="10"></circle>' +
    '<path d="m9 12 2 2 4-4"></path>' +
    '</svg>';

  var STEP_CHECK_SVG =
    '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true">' +
    '<path d="M20 6 9 17l-5-5"></path>' +
    '</svg>';

  var ERROR_IDS = {
    childFirstName: 'error-child-first-name',
    classApplyingFor: 'error-class-applying-for',
    academicYear: 'error-academic-year',
    parentName: 'error-parent-name',
    contactEmail: 'error-contact-email',
    contactPhone: 'error-contact-phone',
    message: 'error-message',
    isParentOrGuardian: 'error-consent-guardian',
    consentToContact: 'error-consent-contact',
    consentToKeepEnquiry: 'error-consent-keep',
  };

  var BASE_DESCRIBED_BY = {
    childFirstName: 'hint-child-first-name',
    classApplyingFor: 'hint-class-applying-for',
    academicYear: 'hint-academic-year',
    parentName: 'hint-parent-name',
    contactEmail: 'hint-contact-email',
    contactPhone: 'hint-contact-phone',
    message: 'hint-message counter-message',
    isParentOrGuardian: 'detail-consent-guardian',
    consentToContact: 'detail-consent-contact',
    consentToKeepEnquiry: 'detail-consent-keep',
  };

  function getT() {
    return i18n.TRANSLATIONS[state.lang];
  }

  function focusFieldById(elementId) {
    var el = byId(elementId);
    if (!el) return;
    el.focus();
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function populateSelectOptions(selectEl, placeholder, items, labelMap, currentValue) {
    clearChildren(selectEl);
    var defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = placeholder;
    selectEl.appendChild(defaultOpt);

    items.forEach(function (val) {
      var opt = document.createElement('option');
      opt.value = val;
      opt.textContent = labelMap[val];
      selectEl.appendChild(opt);
    });

    selectEl.value = currentValue || '';
  }

  function renderStaticCopy() {
    var t = getT();
    document.documentElement.lang = state.lang;
    document.title = t.meta.pageTitle;

    // Header
    setText('skip-link', t.header.skipToForm);
    setText('brand-text', t.header.schoolShort);
    byId('primary-nav').setAttribute('aria-label', t.header.navLabel);
    setText('nav-admissions', t.header.navAdmissions);
    setText('nav-notice', t.header.navNotice);
    setText('nav-about', t.header.navAbout);
    byId('lang-switch-group').setAttribute('aria-label', t.header.langSwitchLabel);
    setText('btn-lang-en', t.header.langEn);
    setText('btn-lang-hi', t.header.langHi);
    byId('btn-lang-en').setAttribute('aria-pressed', String(state.lang === 'en'));
    byId('btn-lang-hi').setAttribute('aria-pressed', String(state.lang === 'hi'));

    // Hero
    setText('hero-eyebrow', t.hero.eyebrow);
    setText('hero-title', t.hero.title);
    setText('hero-subtitle', t.hero.subtitle);
    byId('campus-img').setAttribute('alt', t.hero.campusAlt);
    setText('campus-caption', t.hero.campusCaption);
    setText('campus-fallback-name', t.footer.schoolName);

    var factsEl = byId('hero-quick-facts');
    clearChildren(factsEl);
    t.hero.quickFacts.forEach(function (fact) {
      var row = document.createElement('div');
      row.className = 'quick-fact-row';
      var dt = document.createElement('dt');
      dt.textContent = fact.label;
      var dd = document.createElement('dd');
      dd.textContent = fact.value;
      row.appendChild(dt);
      row.appendChild(dd);
      factsEl.appendChild(row);
    });

    // Form labels & placeholders
    byId('enquiry-form').setAttribute('aria-label', t.form.formLabel);
    byId('steps-nav').setAttribute('aria-label', t.form.stepsNavLabel);
    setText('progress-required', t.form.requiredNote);

    setText('label-child-first-name', t.form.fields.childFirstName.label);
    setText('hint-child-first-name', t.form.fields.childFirstName.hint);
    byId('field-child-first-name').setAttribute('placeholder', t.form.fields.childFirstName.placeholder);

    setText('label-class-applying-for', t.form.fields.classApplyingFor.label);
    setText('hint-class-applying-for', t.form.fields.classApplyingFor.hint);
    populateSelectOptions(
      byId('field-class-applying-for'),
      t.form.fields.classApplyingFor.placeholder,
      constants.CLASS_OPTIONS,
      t.classes,
      state.formData.classApplyingFor
    );

    setText('label-academic-year', t.form.fields.academicYear.label);
    setText('hint-academic-year', t.form.fields.academicYear.hint);
    populateSelectOptions(
      byId('field-academic-year'),
      t.form.fields.academicYear.placeholder,
      constants.ACADEMIC_YEARS,
      t.years,
      state.formData.academicYear
    );

    setText('label-parent-name', t.form.fields.parentName.label);
    setText('hint-parent-name', t.form.fields.parentName.hint);
    byId('field-parent-name').setAttribute('placeholder', t.form.fields.parentName.placeholder);

    setText('legend-contact-method', t.form.fields.contactMethod.legend);
    setText('hint-contact-method', t.form.fields.contactMethod.hint);
    setText('label-option-email', t.form.fields.contactMethod.emailOption);
    setText('label-option-phone', t.form.fields.contactMethod.phoneOption);

    setText('label-contact-email', t.form.fields.contactEmail.label);
    setText('hint-contact-email', t.form.fields.contactEmail.hint);
    byId('field-contact-email').setAttribute('placeholder', t.form.fields.contactEmail.placeholder);

    setText('label-contact-phone', t.form.fields.contactPhone.label);
    setText('hint-contact-phone', t.form.fields.contactPhone.hint);
    byId('field-contact-phone').setAttribute('placeholder', t.form.fields.contactPhone.placeholder);

    setText('label-preferred-time', t.form.fields.preferredTime.label);
    setText('optional-tag-time', t.form.optionalTag);
    setText('hint-preferred-time', t.form.fields.preferredTime.hint);
    var prefSelect = byId('field-preferred-time');
    clearChildren(prefSelect);
    constants.PREFERRED_TIMES.forEach(function (timeKey) {
      var opt = document.createElement('option');
      opt.value = timeKey;
      opt.textContent = t.times[timeKey];
      prefSelect.appendChild(opt);
    });
    prefSelect.value = state.formData.preferredTime;

    setText('label-message', t.form.fields.message.label);
    setText('optional-tag-message', t.form.optionalTag);
    setText('hint-message', t.form.fields.message.hint);
    byId('field-message').setAttribute('placeholder', t.form.fields.message.placeholder);

    // Step 3 copy
    setText('review-heading', t.form.review.heading);
    setText('btn-review-edit', t.form.review.editButton);
    setText('notice-heading', t.form.notice.heading);
    setText('notice-version', t.form.notice.versionLabel + ': ' + constants.NOTICE_VERSION);

    var noticeParas = byId('notice-paragraphs');
    clearChildren(noticeParas);
    t.form.notice.paragraphs.forEach(function (para) {
      var p = document.createElement('p');
      p.textContent = para;
      noticeParas.appendChild(p);
    });
    setText('notice-no-marketing', t.form.notice.noMarketingLine);

    setText('consent-legend', t.form.consent.legend);
    setText('consent-hint', t.form.consent.hint);
    setText('label-consent-guardian', t.form.consent.guardianLabel);
    setText('detail-consent-guardian', t.form.consent.guardianDetail);
    setText('label-consent-contact', t.form.consent.contactLabel);
    setText('detail-consent-contact', t.form.consent.contactDetail);
    setText('label-consent-keep', t.form.consent.keepLabel);
    setText('detail-consent-keep', t.form.consent.keepDetail);

    // Buttons
    setText('label-btn-back', t.form.buttons.back);
    setText('label-btn-next', t.form.buttons.next);
    setText(
      'label-btn-submit',
      state.isSubmitting ? t.form.buttons.submitting : t.form.buttons.submit
    );
    setText('demo-note-inline', t.form.demoNote);
    setText('demo-note-below', t.form.demoNote);
    setText('label-btn-start-another', t.form.buttons.startAnother);

    // Data notice section
    setText('dn-eyebrow', t.dataNoticeSection.eyebrow);
    setText('data-notice-heading', t.dataNoticeSection.heading);
    setText('dn-intro', t.dataNoticeSection.intro);
    setText('dn-ask-heading', t.dataNoticeSection.askHeading);

    var tableBody = byId('dn-ask-rows');
    clearChildren(tableBody);
    t.dataNoticeSection.askItems.forEach(function (item) {
      var tr = document.createElement('tr');
      var th = document.createElement('th');
      th.setAttribute('scope', 'row');
      th.textContent = item.field;
      var tdPurpose = document.createElement('td');
      tdPurpose.textContent = item.purpose;
      var tdReq = document.createElement('td');
      tdReq.className = 'req-cell';
      tdReq.textContent = item.required;
      tr.appendChild(th);
      tr.appendChild(tdPurpose);
      tr.appendChild(tdReq);
      tableBody.appendChild(tr);
    });

    setText('dn-dont-ask-heading', t.dataNoticeSection.dontAskHeading);
    var dontAskList = byId('dn-dont-ask-list');
    clearChildren(dontAskList);
    t.dataNoticeSection.dontAskItems.forEach(function (item) {
      var li = document.createElement('li');
      li.textContent = item;
      dontAskList.appendChild(li);
    });

    setText('dn-handling-heading', t.dataNoticeSection.handlingHeading);
    setText('dn-handling-body', t.dataNoticeSection.handlingBody);
    setText('dn-to-confirm', t.dataNoticeSection.toConfirmNote);

    // About & Footer
    setText('about-eyebrow', t.aboutSection.eyebrow);
    setText('about-heading', t.aboutSection.heading);
    setText('about-body', t.aboutSection.body);
    setText('about-disclaimer', t.aboutSection.disclaimer);

    setText('footer-school-name', t.footer.schoolName);
    setText('footer-exercise-meta', t.footer.exerciseMeta);
    setText('footer-link-admissions', t.footer.links.admissions);
    setText('footer-link-notice', t.footer.links.notice);
    setText('footer-link-about', t.footer.links.about);
    setText('btn-reopen-banner', t.footer.analyticsChoiceButton);
  }

  function renderStepProgress() {
    var t = getT();
    setText(
      'progress-count',
      i18n.formatTemplate(t.form.progressTemplate, {
        current: state.step,
        total: 3,
      })
    );

    var list = byId('step-list');
    clearChildren(list);

    [1, 2, 3].forEach(function (stepNum) {
      var isCurrent = stepNum === state.step;
      var isCompleted =
        stepNum < state.step ||
        (stepNum <= state.completedUpTo && stepNum !== state.step);
      var li = document.createElement('li');
      li.className = 'step-item';
      if (isCurrent) li.classList.add('is-current');
      if (isCompleted) li.classList.add('is-completed');
      if (isCurrent) li.setAttribute('aria-current', 'step');

      var inner =
        '<span class="step-bar" aria-hidden="true"></span>' +
        '<span class="step-label-row">' +
        '<span class="step-badge" aria-hidden="true">' +
        (isCompleted && !isCurrent ? STEP_CHECK_SVG : String(stepNum)) +
        '</span>' +
        '<span class="step-label-text"></span>' +
        '</span>';

      var container;
      if (stepNum < state.step) {
        container = document.createElement('button');
        container.type = 'button';
        container.className = 'step-trigger';
        container.addEventListener('click', function () {
          jumpToStep(stepNum);
        });
      } else {
        container = document.createElement('div');
        container.className = 'step-static';
      }

      container.innerHTML = inner;
      container.querySelector('.step-label-text').textContent = t.form.steps[stepNum].short;
      li.appendChild(container);
      list.appendChild(li);
    });
  }

  function renderContactToggle() {
    var isEmail = state.formData.contactMethod === 'email';
    byId('option-email').classList.toggle('is-selected', isEmail);
    byId('option-phone').classList.toggle('is-selected', !isEmail);
    byId('radio-contact-email').checked = isEmail;
    byId('radio-contact-phone').checked = !isEmail;
    byId('group-contact-email').hidden = !isEmail;
    byId('group-contact-phone').hidden = isEmail;
  }

  function renderMessageCounter() {
    var t = getT();
    var used = state.formData.message.length;
    var counter = byId('counter-message');
    counter.textContent = i18n.formatTemplate(t.form.fields.message.counterTemplate, {
      used: used,
      max: constants.MESSAGE_MAX_LENGTH,
    });
    counter.classList.toggle('is-over', used > constants.MESSAGE_MAX_LENGTH);
  }

  function renderReviewSummary() {
    var t = getT();
    var d = state.formData;
    var rows = [
      { label: t.form.review.childRow, value: d.childFirstName.trim() },
      {
        label: t.form.review.classRow,
        value: d.classApplyingFor ? t.classes[d.classApplyingFor] : t.form.review.notProvided,
      },
      {
        label: t.form.review.yearRow,
        value: d.academicYear ? t.years[d.academicYear] : t.form.review.notProvided,
      },
      { label: t.form.review.parentRow, value: d.parentName.trim() },
      {
        label: t.form.review.contactRow,
        value:
          d.contactMethod === 'email'
            ? d.contactEmail.trim()
            : d.contactPhone.trim(),
      },
      { label: t.form.review.timeRow, value: t.times[d.preferredTime] },
      {
        label: t.form.review.messageRow,
        value: d.message.trim() || t.form.review.notProvided,
      },
    ];

    var dl = byId('review-list');
    clearChildren(dl);
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      wrap.className = 'review-row';
      var dt = document.createElement('dt');
      dt.textContent = row.label;
      var dd = document.createElement('dd');
      dd.textContent = row.value;
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      dl.appendChild(wrap);
    });
  }

  function renderConsentCards() {
    var errorMap = {};
    state.errors.forEach(function (e) {
      errorMap[e.field] = e.message;
    });

    var pairs = [
      {
        field: 'isParentOrGuardian',
        cardId: 'card-consent-guardian',
        inputId: 'field-consent-guardian',
        checked: state.formData.isParentOrGuardian,
      },
      {
        field: 'consentToContact',
        cardId: 'card-consent-contact',
        inputId: 'field-consent-contact',
        checked: state.formData.consentToContact,
      },
      {
        field: 'consentToKeepEnquiry',
        cardId: 'card-consent-keep',
        inputId: 'field-consent-keep',
        checked: state.formData.consentToKeepEnquiry,
      },
    ];

    pairs.forEach(function (p) {
      var card = byId(p.cardId);
      byId(p.inputId).checked = p.checked;
      card.classList.toggle('is-checked', p.checked);
      card.classList.toggle('has-error', Boolean(errorMap[p.field]));
    });
  }

  function renderErrors() {
    var t = getT();
    var summary = byId('error-summary');
    var list = byId('error-summary-list');

    if (state.errors.length === 0) {
      summary.hidden = true;
      clearChildren(list);
    } else {
      summary.hidden = false;
      var title =
        state.errors.length === 1
          ? t.form.errorSummarySingle
          : i18n.formatTemplate(t.form.errorSummaryTitle, {
              count: state.errors.length,
            });
      setText('error-summary-title', title);
      setText('error-summary-hint', t.form.errorSummaryHint);
      clearChildren(list);

      state.errors.forEach(function (err) {
        var li = document.createElement('li');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'error-summary-link';
        btn.textContent = err.message;
        btn.addEventListener('click', function () {
          focusFieldById(validation.FIELD_ELEMENT_IDS[err.field]);
        });
        li.appendChild(btn);
        list.appendChild(li);
      });
    }

    var errorMap = {};
    state.errors.forEach(function (e) {
      errorMap[e.field] = e.message;
    });

    Object.keys(ERROR_IDS).forEach(function (fieldKey) {
      var inputEl = byId(validation.FIELD_ELEMENT_IDS[fieldKey]);
      var errEl = byId(ERROR_IDS[fieldKey]);
      var message = errorMap[fieldKey];

      if (message) {
        inputEl.setAttribute('aria-invalid', 'true');
        inputEl.setAttribute(
          'aria-describedby',
          BASE_DESCRIBED_BY[fieldKey] + ' ' + ERROR_IDS[fieldKey]
        );
        inputEl.classList.add('has-error');
        errEl.hidden = false;
        errEl.innerHTML = ALERT_ICON_SVG + '<span></span>';
        errEl.querySelector('span').textContent = message;
      } else {
        inputEl.setAttribute('aria-invalid', 'false');
        inputEl.setAttribute('aria-describedby', BASE_DESCRIBED_BY[fieldKey]);
        inputEl.classList.remove('has-error');
        errEl.hidden = true;
        errEl.textContent = '';
      }
    });

    var submitErrBox = byId('submit-error-box');
    if (state.submitError) {
      submitErrBox.hidden = false;
      setText('submit-error-text', t.form.errors.submitFailed);
    } else {
      submitErrBox.hidden = true;
    }
  }

  function renderFormView() {
    var t = getT();
    var formCard = byId('enquiry-form');
    var successCard = byId('success-card');

    if (state.submitResult && state.submitResult.ok) {
      formCard.hidden = true;
      successCard.hidden = false;

      setText('enquiry-success-heading', t.form.success.heading);
      setText('success-body', t.form.success.body);
      setText('success-ref-label', t.form.success.referenceLabel);
      setText('success-ref-value', state.submitResult.referenceId);
      setText('success-mode-label', t.form.success.modeLabel);
      setText(
        'success-mode-value',
        state.submitResult.mode === 'dummy'
          ? t.form.success.modeDummyValue
          : t.form.success.modeEndpointValue
      );
      setText('success-checks-title', t.form.success.whatWeRecorded);
      setText('success-draft-note', t.form.success.draftNoticeNote);

      var checksEl = byId('success-checks');
      clearChildren(checksEl);
      t.form.success.recordedItems.forEach(function (item) {
        var li = document.createElement('li');
        li.innerHTML = CHECK_ICON_SVG + '<span></span>';
        li.querySelector('span').textContent = item;
        checksEl.appendChild(li);
      });
      return;
    }

    formCard.hidden = false;
    successCard.hidden = true;

    renderStepProgress();
    setText('step-heading', t.form.steps[state.step].title);
    setText('step-subtitle', t.form.steps[state.step].subtitle);

    byId('step-panel-1').hidden = state.step !== 1;
    byId('step-panel-2').hidden = state.step !== 2;
    byId('step-panel-3').hidden = state.step !== 3;

    // Keep control values synced with in-memory state
    byId('field-child-first-name').value = state.formData.childFirstName;
    byId('field-class-applying-for').value = state.formData.classApplyingFor;
    byId('field-academic-year').value = state.formData.academicYear;
    byId('field-parent-name').value = state.formData.parentName;
    byId('field-contact-email').value = state.formData.contactEmail;
    byId('field-contact-phone').value = state.formData.contactPhone;
    byId('field-preferred-time').value = state.formData.preferredTime;
    byId('field-message').value = state.formData.message;

    renderContactToggle();
    renderMessageCounter();
    if (state.step === 3) {
      renderReviewSummary();
    }
    renderErrors();
    renderConsentCards();

    var backBtn = byId('btn-back');
    var nextBtn = byId('btn-next');
    var submitBtn = byId('btn-submit');
    var noteInline = byId('demo-note-inline');
    var noteBelow = byId('demo-note-below');

    backBtn.hidden = state.step === 1;
    noteInline.hidden = state.step > 1;
    noteBelow.hidden = state.step === 1;
    nextBtn.hidden = state.step === 3;
    submitBtn.hidden = state.step !== 3;
    submitBtn.disabled = state.isSubmitting;
  }

  function renderBanner() {
    var t = getT();
    var banner = byId('consent-banner');
    banner.hidden = !state.bannerOpen;
    document.body.classList.toggle('banner-open', state.bannerOpen);

    banner.setAttribute('aria-label', t.banner.regionLabel);
    setText('banner-heading', t.banner.heading);
    setText('banner-summary', t.banner.summary);
    setText('btn-banner-decline', t.banner.declineButton);
    setText('btn-banner-accept', t.banner.acceptButton);
    byId('btn-banner-close').setAttribute('aria-label', t.banner.closeButton);
    byId('btn-banner-close').hidden = !state.bannerReopened;

    var detailsEl = byId('banner-details');
    detailsEl.hidden = !state.bannerDetailsOpen;
    byId('btn-banner-details').setAttribute(
      'aria-expanded',
      String(state.bannerDetailsOpen)
    );
    setText(
      'label-banner-details',
      state.bannerDetailsOpen
        ? t.banner.detailsToggleHide
        : t.banner.detailsToggleShow
    );
    byId('icon-banner-chevron').innerHTML = state.bannerDetailsOpen
      ? '<path d="m18 15-6-6-6 6"></path>'
      : '<path d="m6 9 6 6 6-6"></path>';

    var detailsBody = byId('banner-details-body');
    clearChildren(detailsBody);
    t.banner.detailsBody.forEach(function (line) {
      var p = document.createElement('p');
      p.textContent = line;
      detailsBody.appendChild(p);
    });

    var statusText =
      state.analyticsChoice === 'accepted'
        ? t.banner.choiceAccepted
        : state.analyticsChoice === 'declined'
          ? t.banner.choiceDeclined
          : t.banner.choiceUnset;
    setText(
      'banner-current-choice',
      t.banner.currentChoicePrefix + ' ' + statusText
    );
  }

  function clearFieldError(field) {
    state.errors = state.errors.filter(function (err) {
      return err.field !== field;
    });
  }

  function updateField(field, value) {
    state.formData[field] = value;
    clearFieldError(field);
    state.submitError = false;
    if (field === 'message') {
      renderMessageCounter();
    }
    renderErrors();
    if (
      field === 'isParentOrGuardian' ||
      field === 'consentToContact' ||
      field === 'consentToKeepEnquiry'
    ) {
      renderConsentCards();
    }
  }

  function focusStepHeading() {
    window.requestAnimationFrame(function () {
      var heading = byId('step-heading');
      if (heading) heading.focus();
    });
  }

  function jumpToStep(target) {
    state.errors = [];
    state.submitError = false;
    state.step = target;
    renderFormView();
    focusStepHeading();
  }

  function handleNext() {
    var result = validation.canAdvanceStep(state.step, state.formData, state.lang);
    if (!result.allowed) {
      state.errors = result.errors;
      renderErrors();
      renderConsentCards();
      var firstId = validation.FIELD_ELEMENT_IDS[result.errors[0].field];
      window.requestAnimationFrame(function () {
        focusFieldById(firstId);
      });
      return;
    }

    state.errors = [];
    state.completedUpTo = Math.max(state.completedUpTo, state.step);
    state.step = result.nextStep;
    renderFormView();
    focusStepHeading();
  }

  function handleBack() {
    state.errors = [];
    state.submitError = false;
    state.step = validation.getPreviousStep(state.step);
    renderFormView();
    focusStepHeading();
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (state.step < 3) {
      handleNext();
      return;
    }

    var stepErrors = validation.validateStep(3, state.formData, state.lang);
    if (stepErrors.length > 0) {
      state.errors = stepErrors;
      renderErrors();
      renderConsentCards();
      var firstId = validation.FIELD_ELEMENT_IDS[stepErrors[0].field];
      window.requestAnimationFrame(function () {
        focusFieldById(firstId);
      });
      return;
    }

    state.errors = [];
    state.submitError = false;
    state.isSubmitting = true;
    renderFormView();

    try {
      var result = await submitAdapter(state.formData, state.lang);
      if (result.ok) {
        state.submitResult = result;
        state.isSubmitting = false;
        renderFormView();
        window.requestAnimationFrame(function () {
          var heading = byId('enquiry-success-heading');
          if (heading) heading.focus();
        });
      } else {
        state.isSubmitting = false;
        state.submitError = true;
        renderFormView();
      }
    } catch (err) {
      state.isSubmitting = false;
      state.submitError = true;
      renderFormView();
    }
  }

  function handleStartAnother() {
    state.formData = constants.createInitialFormData();
    state.errors = [];
    state.submitResult = null;
    state.submitError = false;
    state.completedUpTo = 0;
    state.step = 1;
    renderFormView();
    focusStepHeading();
  }

  function switchLanguage(newLang) {
    if (state.lang === newLang) return;
    state.lang = newLang;
    if (state.errors.length > 0) {
      state.errors = validation.translateErrors(state.errors, newLang);
    }
    renderStaticCopy();
    renderFormView();
    renderBanner();
  }

  function chooseAnalytics(choice) {
    var previousChoice = state.analyticsChoice;
    bannerKit.saveAnalyticsPreference(choice);
    state.analyticsChoice = choice;

    if (bannerKit.shouldRunAnalytics(choice)) {
      var activated = bannerKit.activateDeferredAnalyticsScripts(choice, document);
      if (activated > 0) {
        state.analyticsScriptsActivated = true;
      }
    }

    var recommendReload = bannerKit.needsReloadAfterWithdrawal(
      previousChoice,
      choice,
      state.analyticsScriptsActivated
    );

    state.bannerOpen = false;
    setText(
      'live-announcement',
      recommendReload
        ? getT().banner.withdrawnReloadNote
        : getT().banner.savedAnnouncement
    );
    renderBanner();
    if (state.bannerReopened) {
      state.bannerReopened = false;
      window.requestAnimationFrame(function () {
        byId('btn-reopen-banner').focus();
      });
    }
  }

  function closeBanner() {
    state.bannerOpen = false;
    renderBanner();
    if (state.bannerReopened) {
      state.bannerReopened = false;
      window.requestAnimationFrame(function () {
        byId('btn-reopen-banner').focus();
      });
    }
  }

  function openBannerPreferences() {
    state.bannerReopened = true;
    state.bannerOpen = true;
    renderBanner();
  }

  function bindEvents() {
    // Campus image fallback
    byId('campus-img').addEventListener('error', function () {
      byId('campus-img').hidden = true;
      byId('campus-fallback').hidden = false;
    });

    // Language switch
    byId('btn-lang-en').addEventListener('click', function () {
      switchLanguage('en');
    });
    byId('btn-lang-hi').addEventListener('click', function () {
      switchLanguage('hi');
    });

    // Form fields
    byId('field-child-first-name').addEventListener('input', function (e) {
      updateField('childFirstName', e.target.value);
    });
    byId('field-class-applying-for').addEventListener('change', function (e) {
      updateField('classApplyingFor', e.target.value);
    });
    byId('field-academic-year').addEventListener('change', function (e) {
      updateField('academicYear', e.target.value);
    });
    byId('field-parent-name').addEventListener('input', function (e) {
      updateField('parentName', e.target.value);
    });

    // Email OR Phone segmented radios + keyboard focus styling fallback
    [
      { radioId: 'radio-contact-email', labelId: 'option-email', method: 'email' },
      { radioId: 'radio-contact-phone', labelId: 'option-phone', method: 'phone' },
    ].forEach(function (cfg) {
      var radio = byId(cfg.radioId);
      var label = byId(cfg.labelId);
      radio.addEventListener('change', function () {
        state.formData.contactMethod = cfg.method;
        clearFieldError('contactEmail');
        clearFieldError('contactPhone');
        renderContactToggle();
        renderErrors();
      });
      radio.addEventListener('focus', function () {
        label.classList.add('is-focused');
      });
      radio.addEventListener('blur', function () {
        label.classList.remove('is-focused');
      });
    });

    byId('field-contact-email').addEventListener('input', function (e) {
      updateField('contactEmail', e.target.value);
    });
    byId('field-contact-phone').addEventListener('input', function (e) {
      updateField('contactPhone', e.target.value);
    });
    byId('field-preferred-time').addEventListener('change', function (e) {
      updateField('preferredTime', e.target.value);
    });
    byId('field-message').addEventListener('input', function (e) {
      updateField('message', e.target.value);
    });

    // Separate consent checkboxes
    byId('field-consent-guardian').addEventListener('change', function (e) {
      updateField('isParentOrGuardian', e.target.checked);
    });
    byId('field-consent-contact').addEventListener('change', function (e) {
      updateField('consentToContact', e.target.checked);
    });
    byId('field-consent-keep').addEventListener('change', function (e) {
      updateField('consentToKeepEnquiry', e.target.checked);
    });

    // Navigation & submission
    byId('btn-review-edit').addEventListener('click', function () {
      jumpToStep(1);
    });
    byId('btn-next').addEventListener('click', handleNext);
    byId('btn-back').addEventListener('click', handleBack);
    byId('admissions-form').addEventListener('submit', handleSubmit);
    byId('btn-start-another').addEventListener('click', handleStartAnother);

    // Consent Banner Kit v2
    byId('btn-banner-decline').addEventListener('click', function () {
      chooseAnalytics('declined');
    });
    byId('btn-banner-accept').addEventListener('click', function () {
      chooseAnalytics('accepted');
    });
    byId('btn-banner-details').addEventListener('click', function () {
      state.bannerDetailsOpen = !state.bannerDetailsOpen;
      renderBanner();
    });
    byId('btn-banner-close').addEventListener('click', closeBanner);
    byId('btn-reopen-banner').addEventListener('click', openBannerPreferences);

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.bannerOpen) {
        closeBanner();
      }
    });
  }

  // Initial render
  bindEvents();
  renderStaticCopy();
  renderFormView();
  renderBanner();
})();
