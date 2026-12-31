import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, Phone, AlertCircle, RotateCcw } from 'lucide-react';
import {
  ACADEMIC_YEARS,
  CLASS_OPTIONS,
  INITIAL_FORM_DATA,
  MESSAGE_MAX_LENGTH,
  NOTICE_VERSION,
  PREFERRED_TIMES,
  type AcademicYear,
  type ClassOption,
  type ContactMethod,
  type EnquiryFormData,
  type Language,
  type PreferredTime,
  type StepNumber,
} from '../kit/constants.ts';
import { formatTemplate, TRANSLATIONS } from '../kit/i18n.ts';
import { createSubmitAdapter, type SubmitResult } from '../kit/submitAdapter.ts';
import {
  FIELD_ELEMENT_IDS,
  translateErrors,
  validateStep,
  type ErrorFieldKey,
  type FieldError,
} from '../kit/validation.ts';
import { ErrorSummary } from './ErrorSummary.tsx';
import { StepProgress } from './StepProgress.tsx';

interface EnquiryFormProps {
  lang: Language;
}

export function EnquiryForm({ lang }: EnquiryFormProps) {
  const t = TRANSLATIONS[lang];
  const [step, setStep] = useState<StepNumber>(1);
  const [completedUpTo, setCompletedUpTo] = useState<number>(0);
  const [formData, setFormData] = useState<EnquiryFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [submitErrorMsg, setSubmitErrorMsg] = useState<string>('');

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const successHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const prevStepRef = useRef<StepNumber>(1);

  // Configurable submit adapter running in built-in dummy mode (no network calls, no console logs)
  const submitAdapter = useMemo(() => createSubmitAdapter({ mode: 'dummy' }), []);

  // Re-translate any active errors immediately when switching EN/HI
  useEffect(() => {
    setErrors((prev) => (prev.length > 0 ? translateErrors(prev, lang) : prev));
    if (submitErrorMsg) {
      setSubmitErrorMsg(TRANSLATIONS[lang].form.errors.submitFailed);
    }
  }, [lang, submitErrorMsg]);

  // Move focus to the new step heading when advancing/going back between steps
  useEffect(() => {
    if (prevStepRef.current !== step && !submitResult) {
      prevStepRef.current = step;
      stepHeadingRef.current?.focus();
    }
  }, [step, submitResult]);

  // Move focus to confirmation heading after demo submission completes
  useEffect(() => {
    if (submitResult?.ok) {
      successHeadingRef.current?.focus();
    }
  }, [submitResult]);

  const errorMap = useMemo(() => {
    const map: Partial<Record<ErrorFieldKey, string>> = {};
    for (const err of errors) {
      map[err.field] = err.message;
    }
    return map;
  }, [errors]);

  function clearFieldError(field: ErrorFieldKey) {
    setErrors((prev) => prev.filter((item) => item.field !== field));
  }

  function updateField<K extends keyof EnquiryFormData>(key: K, value: EnquiryFormData[K]) {
    setFormData((prev) => ({ ...prev, [key]: value }));
    if (key in FIELD_ELEMENT_IDS) {
      clearFieldError(key as ErrorFieldKey);
    }
    if (submitErrorMsg) setSubmitErrorMsg('');
  }

  function handleContactMethodChange(method: ContactMethod) {
    setFormData((prev) => ({ ...prev, contactMethod: method }));
    // Clear error for the inactive contact field while keeping both typed values intact
    setErrors((prev) =>
      prev.filter((item) => item.field !== 'contactEmail' && item.field !== 'contactPhone'),
    );
  }

  function focusFieldById(elementId: string) {
    const el = document.getElementById(elementId);
    if (!el) return;
    el.focus();
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function handleNext() {
    const stepErrors = validateStep(step, formData, lang);
    if (stepErrors.length > 0) {
      setErrors(stepErrors);
      const firstId = FIELD_ELEMENT_IDS[stepErrors[0].field];
      requestAnimationFrame(() => focusFieldById(firstId));
      return;
    }

    setErrors([]);
    setCompletedUpTo((prev) => Math.max(prev, step));
    setStep((prev) => (prev < 3 ? ((prev + 1) as StepNumber) : prev));
  }

  function handleBack() {
    setErrors([]);
    setSubmitErrorMsg('');
    setStep((prev) => (prev > 1 ? ((prev - 1) as StepNumber) : prev));
  }

  function handleJumpToStep(target: StepNumber) {
    setErrors([]);
    setSubmitErrorMsg('');
    setStep(target);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();

    if (step < 3) {
      handleNext();
      return;
    }

    const stepErrors = validateStep(3, formData, lang);
    if (stepErrors.length > 0) {
      setErrors(stepErrors);
      const firstId = FIELD_ELEMENT_IDS[stepErrors[0].field];
      requestAnimationFrame(() => focusFieldById(firstId));
      return;
    }

    setErrors([]);
    setSubmitErrorMsg('');
    setIsSubmitting(true);

    try {
      const result = await submitAdapter(formData, lang);
      if (result.ok) {
        setSubmitResult(result);
      } else {
        setSubmitErrorMsg(t.form.errors.submitFailed);
      }
    } catch {
      setSubmitErrorMsg(t.form.errors.submitFailed);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleStartAnother() {
    setFormData(INITIAL_FORM_DATA);
    setErrors([]);
    setSubmitResult(null);
    setSubmitErrorMsg('');
    setCompletedUpTo(0);
    setStep(1);
    prevStepRef.current = 1;
    requestAnimationFrame(() => stepHeadingRef.current?.focus());
  }

  if (submitResult?.ok) {
    return (
      <section
        aria-labelledby="enquiry-success-heading"
        className="rounded-2xl bg-white border border-[#DDE2DC] p-6 sm:p-8"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="w-7 h-7 text-[#1B4D3E] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h2
              id="enquiry-success-heading"
              ref={successHeadingRef}
              tabIndex={-1}
              className="font-display text-2xl sm:text-[1.75rem] leading-tight text-[#16201A] focus:outline-none"
            >
              {t.form.success.heading}
            </h2>
            <p className="mt-2.5 text-[15px] leading-relaxed text-[#4B5850]">
              {t.form.success.body}
            </p>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#DDE2DC]">
          <div>
            <dt className="text-xs text-[#4B5850]">{t.form.success.referenceLabel}</dt>
            <dd className="mt-1 font-mono text-sm font-medium text-[#16201A] tabular-nums">
              {submitResult.referenceId}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#4B5850]">{t.form.success.modeLabel}</dt>
            <dd className="mt-1 text-sm font-medium text-[#16201A]">
              {submitResult.mode === 'dummy'
                ? t.form.success.modeDummyValue
                : t.form.success.modeEndpointValue}
            </dd>
          </div>
        </dl>

        <div className="mt-6">
          <h3 className="text-sm font-semibold text-[#16201A]">
            {t.form.success.whatWeRecorded}
          </h3>
          <ul className="mt-2.5 space-y-2 text-sm text-[#4B5850]">
            {t.form.success.recordedItems.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2
                  className="w-4 h-4 text-[#1B4D3E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-6 text-xs leading-relaxed text-[#4B5850] bg-[#EFF2EE] rounded-lg p-3.5">
          {t.form.success.draftNoticeNote}
        </p>

        <div className="mt-6">
          <button
            type="button"
            onClick={handleStartAnother}
            className="inline-flex items-center justify-center gap-2 min-h-[48px] w-full sm:w-auto px-6 py-3 rounded-lg bg-[#1B4D3E] text-white text-sm font-semibold hover:bg-[#143A2F] transition-colors duration-150 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            {t.form.buttons.startAnother}
          </button>
        </div>
      </section>
    );
  }

  const inputBaseClass = (hasError: boolean) =>
    `w-full min-h-[48px] rounded-lg bg-white px-3.5 py-2.5 text-[15px] text-[#16201A] placeholder:text-[#4B5850]/65 border transition-colors duration-150 ${
      hasError
        ? 'border-[#9F2323] bg-[#FDF2F2]/40'
        : 'border-[#B9C3BA] hover:border-[#1B4D3E]/70 focus:border-[#1B4D3E]'
    }`;

  return (
    <section
      id="enquiry-form"
      aria-label={t.form.formLabel}
      className="rounded-2xl bg-white border border-[#DDE2DC] p-5 sm:p-8"
    >
      <StepProgress
        currentStep={step}
        t={t}
        onSelectStep={handleJumpToStep}
        completedUpTo={completedUpTo}
      />

      <div className="mb-6">
        <h2
          ref={stepHeadingRef}
          tabIndex={-1}
          className="font-display text-2xl sm:text-[1.75rem] leading-tight text-[#16201A] focus:outline-none text-balance"
        >
          {t.form.steps[step].title}
        </h2>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[#4B5850]">
          {t.form.steps[step].subtitle}
        </p>
      </div>

      <ErrorSummary errors={errors} t={t} onJumpToField={focusFieldById} />

      {submitErrorMsg && (
        <div
          role="alert"
          className="mb-6 rounded-xl bg-[#FDF2F2] border border-[#E8C0C0] p-4 flex items-start gap-2.5"
        >
          <AlertCircle className="w-5 h-5 text-[#9F2323] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#7A1818]">{submitErrorMsg}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {step === 1 && (
          <div className="space-y-5">
            {/* Child's first name */}
            <div>
              <label
                htmlFor={FIELD_ELEMENT_IDS.childFirstName}
                className="block text-sm font-semibold text-[#16201A]"
              >
                {t.form.fields.childFirstName.label}
                <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
              </label>
              <p
                id="hint-child-first-name"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.childFirstName.hint}
              </p>
              <input
                id={FIELD_ELEMENT_IDS.childFirstName}
                name="childFirstName"
                type="text"
                autoComplete="given-name"
                required
                aria-required="true"
                aria-invalid={Boolean(errorMap.childFirstName)}
                aria-describedby={
                  errorMap.childFirstName
                    ? 'hint-child-first-name error-child-first-name'
                    : 'hint-child-first-name'
                }
                value={formData.childFirstName}
                onChange={(e) => updateField('childFirstName', e.target.value)}
                placeholder={t.form.fields.childFirstName.placeholder}
                className={`mt-2 ${inputBaseClass(Boolean(errorMap.childFirstName))}`}
              />
              {errorMap.childFirstName && (
                <p
                  id="error-child-first-name"
                  className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMap.childFirstName}</span>
                </p>
              )}
            </div>

            {/* Class applying for */}
            <div>
              <label
                htmlFor={FIELD_ELEMENT_IDS.classApplyingFor}
                className="block text-sm font-semibold text-[#16201A]"
              >
                {t.form.fields.classApplyingFor.label}
                <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
              </label>
              <p
                id="hint-class-applying-for"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.classApplyingFor.hint}
              </p>
              <select
                id={FIELD_ELEMENT_IDS.classApplyingFor}
                name="classApplyingFor"
                required
                aria-required="true"
                aria-invalid={Boolean(errorMap.classApplyingFor)}
                aria-describedby={
                  errorMap.classApplyingFor
                    ? 'hint-class-applying-for error-class-applying-for'
                    : 'hint-class-applying-for'
                }
                value={formData.classApplyingFor}
                onChange={(e) => updateField('classApplyingFor', e.target.value as ClassOption | '')}
                className={`mt-2 ${inputBaseClass(Boolean(errorMap.classApplyingFor))}`}
              >
                <option value="">{t.form.fields.classApplyingFor.placeholder}</option>
                {CLASS_OPTIONS.map((cls) => (
                  <option key={cls} value={cls}>
                    {t.classes[cls]}
                  </option>
                ))}
              </select>
              {errorMap.classApplyingFor && (
                <p
                  id="error-class-applying-for"
                  className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMap.classApplyingFor}</span>
                </p>
              )}
            </div>

            {/* Academic year */}
            <div>
              <label
                htmlFor={FIELD_ELEMENT_IDS.academicYear}
                className="block text-sm font-semibold text-[#16201A]"
              >
                {t.form.fields.academicYear.label}
                <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
              </label>
              <p
                id="hint-academic-year"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.academicYear.hint}
              </p>
              <select
                id={FIELD_ELEMENT_IDS.academicYear}
                name="academicYear"
                required
                aria-required="true"
                aria-invalid={Boolean(errorMap.academicYear)}
                aria-describedby={
                  errorMap.academicYear
                    ? 'hint-academic-year error-academic-year'
                    : 'hint-academic-year'
                }
                value={formData.academicYear}
                onChange={(e) => updateField('academicYear', e.target.value as AcademicYear | '')}
                className={`mt-2 ${inputBaseClass(Boolean(errorMap.academicYear))}`}
              >
                <option value="">{t.form.fields.academicYear.placeholder}</option>
                {ACADEMIC_YEARS.map((yr) => (
                  <option key={yr} value={yr}>
                    {t.years[yr]}
                  </option>
                ))}
              </select>
              {errorMap.academicYear && (
                <p
                  id="error-academic-year"
                  className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMap.academicYear}</span>
                </p>
              )}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            {/* Parent / guardian name */}
            <div>
              <label
                htmlFor={FIELD_ELEMENT_IDS.parentName}
                className="block text-sm font-semibold text-[#16201A]"
              >
                {t.form.fields.parentName.label}
                <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
              </label>
              <p
                id="hint-parent-name"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.parentName.hint}
              </p>
              <input
                id={FIELD_ELEMENT_IDS.parentName}
                name="parentName"
                type="text"
                autoComplete="name"
                required
                aria-required="true"
                aria-invalid={Boolean(errorMap.parentName)}
                aria-describedby={
                  errorMap.parentName
                    ? 'hint-parent-name error-parent-name'
                    : 'hint-parent-name'
                }
                value={formData.parentName}
                onChange={(e) => updateField('parentName', e.target.value)}
                placeholder={t.form.fields.parentName.placeholder}
                className={`mt-2 ${inputBaseClass(Boolean(errorMap.parentName))}`}
              />
              {errorMap.parentName && (
                <p
                  id="error-parent-name"
                  className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMap.parentName}</span>
                </p>
              )}
            </div>

            {/* Single contact method selector (Email OR Phone) */}
            <fieldset>
              <legend className="text-sm font-semibold text-[#16201A]">
                {t.form.fields.contactMethod.legend}
                <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
              </legend>
              <p className="mt-1 text-xs leading-relaxed text-[#4B5850]">
                {t.form.fields.contactMethod.hint}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                {(['email', 'phone'] as ContactMethod[]).map((method) => {
                  const selected = formData.contactMethod === method;
                  return (
                    <label
                      key={method}
                      className={`flex items-center justify-center gap-2 min-h-[48px] px-3 py-2.5 rounded-lg border text-sm font-semibold cursor-pointer transition-colors duration-150 ${
                        selected
                          ? 'bg-[#E9F0EC] border-[#1B4D3E] text-[#1B4D3E]'
                          : 'bg-white border-[#B9C3BA] text-[#16201A] hover:border-[#1B4D3E]/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name="contactMethod"
                        value={method}
                        checked={selected}
                        onChange={() => handleContactMethodChange(method)}
                        className="sr-only"
                      />
                      {method === 'email' ? (
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                      <span className="whitespace-nowrap">
                        {method === 'email'
                          ? t.form.fields.contactMethod.emailOption
                          : t.form.fields.contactMethod.phoneOption}
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Active contact field */}
            {formData.contactMethod === 'email' ? (
              <div>
                <label
                  htmlFor={FIELD_ELEMENT_IDS.contactEmail}
                  className="block text-sm font-semibold text-[#16201A]"
                >
                  {t.form.fields.contactEmail.label}
                  <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
                </label>
                <p
                  id="hint-contact-email"
                  className="mt-1 text-xs leading-relaxed text-[#4B5850]"
                >
                  {t.form.fields.contactEmail.hint}
                </p>
                <input
                  id={FIELD_ELEMENT_IDS.contactEmail}
                  name="contactEmail"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errorMap.contactEmail)}
                  aria-describedby={
                    errorMap.contactEmail
                      ? 'hint-contact-email error-contact-email'
                      : 'hint-contact-email'
                  }
                  value={formData.contactEmail}
                  onChange={(e) => updateField('contactEmail', e.target.value)}
                  placeholder={t.form.fields.contactEmail.placeholder}
                  className={`mt-2 ${inputBaseClass(Boolean(errorMap.contactEmail))}`}
                />
                {errorMap.contactEmail && (
                  <p
                    id="error-contact-email"
                    className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.contactEmail}</span>
                  </p>
                )}
              </div>
            ) : (
              <div>
                <label
                  htmlFor={FIELD_ELEMENT_IDS.contactPhone}
                  className="block text-sm font-semibold text-[#16201A]"
                >
                  {t.form.fields.contactPhone.label}
                  <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
                </label>
                <p
                  id="hint-contact-phone"
                  className="mt-1 text-xs leading-relaxed text-[#4B5850]"
                >
                  {t.form.fields.contactPhone.hint}
                </p>
                <input
                  id={FIELD_ELEMENT_IDS.contactPhone}
                  name="contactPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  aria-required="true"
                  aria-invalid={Boolean(errorMap.contactPhone)}
                  aria-describedby={
                    errorMap.contactPhone
                      ? 'hint-contact-phone error-contact-phone'
                      : 'hint-contact-phone'
                  }
                  value={formData.contactPhone}
                  onChange={(e) => updateField('contactPhone', e.target.value)}
                  placeholder={t.form.fields.contactPhone.placeholder}
                  className={`mt-2 ${inputBaseClass(Boolean(errorMap.contactPhone))}`}
                />
                {errorMap.contactPhone && (
                  <p
                    id="error-contact-phone"
                    className="mt-1.5 flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.contactPhone}</span>
                  </p>
                )}
              </div>
            )}

            {/* Preferred time (Optional) */}
            <div className="pt-2 border-t border-[#DDE2DC]">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="field-preferred-time"
                  className="block text-sm font-semibold text-[#16201A]"
                >
                  {t.form.fields.preferredTime.label}
                </label>
                <span className="text-xs text-[#4B5850]">{t.form.optionalTag}</span>
              </div>
              <p
                id="hint-preferred-time"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.preferredTime.hint}
              </p>
              <select
                id="field-preferred-time"
                name="preferredTime"
                aria-describedby="hint-preferred-time"
                value={formData.preferredTime}
                onChange={(e) => updateField('preferredTime', e.target.value as PreferredTime)}
                className={`mt-2 ${inputBaseClass(false)}`}
              >
                {PREFERRED_TIMES.map((timeKey) => (
                  <option key={timeKey} value={timeKey}>
                    {t.times[timeKey]}
                  </option>
                ))}
              </select>
            </div>

            {/* Optional short message */}
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor={FIELD_ELEMENT_IDS.message}
                  className="block text-sm font-semibold text-[#16201A]"
                >
                  {t.form.fields.message.label}
                </label>
                <span className="text-xs text-[#4B5850]">{t.form.optionalTag}</span>
              </div>
              <p
                id="hint-message"
                className="mt-1 text-xs leading-relaxed text-[#4B5850]"
              >
                {t.form.fields.message.hint}
              </p>
              <textarea
                id={FIELD_ELEMENT_IDS.message}
                name="message"
                rows={3}
                aria-invalid={Boolean(errorMap.message)}
                aria-describedby={
                  errorMap.message
                    ? 'hint-message counter-message error-message'
                    : 'hint-message counter-message'
                }
                value={formData.message}
                onChange={(e) => updateField('message', e.target.value)}
                placeholder={t.form.fields.message.placeholder}
                className={`mt-2 resize-y ${inputBaseClass(Boolean(errorMap.message))}`}
              />
              <div className="mt-1.5 flex items-center justify-between gap-2">
                {errorMap.message ? (
                  <p
                    id="error-message"
                    className="flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.message}</span>
                  </p>
                ) : (
                  <span />
                )}
                <p
                  id="counter-message"
                  className={`text-xs tabular-nums shrink-0 ${
                    formData.message.length > MESSAGE_MAX_LENGTH
                      ? 'text-[#9F2323] font-semibold'
                      : 'text-[#4B5850]'
                  }`}
                >
                  {formatTemplate(t.form.fields.message.counterTemplate, {
                    used: formData.message.length,
                    max: MESSAGE_MAX_LENGTH,
                  })}
                </p>
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            {/* Review summary */}
            <div className="rounded-xl bg-[#F6F7F5] border border-[#DDE2DC] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DDE2DC]">
                <h3 className="text-sm font-semibold text-[#16201A]">
                  {t.form.review.heading}
                </h3>
                <button
                  type="button"
                  onClick={() => handleJumpToStep(1)}
                  className="text-xs font-semibold text-[#1B4D3E] underline underline-offset-2 hover:text-[#143A2F] min-h-[32px] px-1 cursor-pointer whitespace-nowrap"
                >
                  {t.form.review.editButton}
                </button>
              </div>
              <dl className="mt-3 divide-y divide-[#DDE2DC]/70 text-sm">
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.childRow}</dt>
                  <dd className="font-medium text-[#16201A] break-words">{formData.childFirstName.trim()}</dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.classRow}</dt>
                  <dd className="font-medium text-[#16201A]">
                    {formData.classApplyingFor ? t.classes[formData.classApplyingFor] : t.form.review.notProvided}
                  </dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.yearRow}</dt>
                  <dd className="font-medium text-[#16201A] tabular-nums">
                    {formData.academicYear ? t.years[formData.academicYear] : t.form.review.notProvided}
                  </dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.parentRow}</dt>
                  <dd className="font-medium text-[#16201A] break-words">{formData.parentName.trim()}</dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.contactRow}</dt>
                  <dd className="font-medium text-[#16201A] break-all">
                    {formData.contactMethod === 'email'
                      ? formData.contactEmail.trim()
                      : formData.contactPhone.trim()}
                  </dd>
                </div>
                <div className="py-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.timeRow}</dt>
                  <dd className="font-medium text-[#16201A]">{t.times[formData.preferredTime]}</dd>
                </div>
                <div className="pt-2 flex flex-col sm:flex-row sm:justify-between gap-0.5 sm:gap-4">
                  <dt className="text-[#4B5850]">{t.form.review.messageRow}</dt>
                  <dd className="font-medium text-[#16201A] sm:text-right break-words max-w-prose">
                    {formData.message.trim() || t.form.review.notProvided}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Plain-language child-data notice box with version */}
            <div className="rounded-xl bg-[#EFF2EE] border border-[#DDE2DC] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-[#DDE2DC]">
                <h3 className="text-sm font-semibold text-[#16201A]">
                  {t.form.notice.heading}
                </h3>
                <span className="text-xs text-[#4B5850] font-mono tabular-nums">
                  {t.form.notice.versionLabel}: {NOTICE_VERSION}
                </span>
              </div>
              <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#16201A]">
                {t.form.notice.paragraphs.map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>
              <p className="mt-3 pt-2.5 border-t border-[#DDE2DC] text-xs leading-relaxed text-[#4B5850]">
                {t.form.notice.noMarketingLine}
              </p>
            </div>

            {/* Separate unticked consent checkboxes — zero marketing/tracking mixed in */}
            <fieldset className="space-y-3">
              <legend className="text-sm font-semibold text-[#16201A]">
                {t.form.consent.legend}
              </legend>
              <p className="text-xs leading-relaxed text-[#4B5850]">
                {t.form.consent.hint}
              </p>

              {/* Checkbox 1: Parent or lawful guardian */}
              <div
                className={`rounded-xl border transition-colors duration-150 ${
                  errorMap.isParentOrGuardian
                    ? 'border-[#9F2323] bg-[#FDF2F2]/50'
                    : formData.isParentOrGuardian
                      ? 'border-[#1B4D3E] bg-[#E9F0EC]/50'
                      : 'border-[#B9C3BA] bg-white hover:border-[#1B4D3E]/70'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 sm:p-4 cursor-pointer min-h-[48px]">
                  <input
                    id={FIELD_ELEMENT_IDS.isParentOrGuardian}
                    type="checkbox"
                    name="isParentOrGuardian"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errorMap.isParentOrGuardian)}
                    aria-describedby={
                      errorMap.isParentOrGuardian
                        ? 'detail-consent-guardian error-consent-guardian'
                        : 'detail-consent-guardian'
                    }
                    checked={formData.isParentOrGuardian}
                    onChange={(e) => updateField('isParentOrGuardian', e.target.checked)}
                    className="mt-0.5 w-5 h-5 shrink-0 rounded accent-[#1B4D3E] cursor-pointer"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#16201A]">
                      {t.form.consent.guardianLabel}
                      <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
                    </span>
                    <span
                      id="detail-consent-guardian"
                      className="block mt-0.5 text-xs leading-relaxed text-[#4B5850]"
                    >
                      {t.form.consent.guardianDetail}
                    </span>
                  </span>
                </label>
                {errorMap.isParentOrGuardian && (
                  <p
                    id="error-consent-guardian"
                    className="px-4 pb-3 flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.isParentOrGuardian}</span>
                  </p>
                )}
              </div>

              {/* Checkbox 2: (a) Contact about admission */}
              <div
                className={`rounded-xl border transition-colors duration-150 ${
                  errorMap.consentToContact
                    ? 'border-[#9F2323] bg-[#FDF2F2]/50'
                    : formData.consentToContact
                      ? 'border-[#1B4D3E] bg-[#E9F0EC]/50'
                      : 'border-[#B9C3BA] bg-white hover:border-[#1B4D3E]/70'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 sm:p-4 cursor-pointer min-h-[48px]">
                  <input
                    id={FIELD_ELEMENT_IDS.consentToContact}
                    type="checkbox"
                    name="consentToContact"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errorMap.consentToContact)}
                    aria-describedby={
                      errorMap.consentToContact
                        ? 'detail-consent-contact error-consent-contact'
                        : 'detail-consent-contact'
                    }
                    checked={formData.consentToContact}
                    onChange={(e) => updateField('consentToContact', e.target.checked)}
                    className="mt-0.5 w-5 h-5 shrink-0 rounded accent-[#1B4D3E] cursor-pointer"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#16201A]">
                      {t.form.consent.contactLabel}
                      <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
                    </span>
                    <span
                      id="detail-consent-contact"
                      className="block mt-0.5 text-xs leading-relaxed text-[#4B5850]"
                    >
                      {t.form.consent.contactDetail}
                    </span>
                  </span>
                </label>
                {errorMap.consentToContact && (
                  <p
                    id="error-consent-contact"
                    className="px-4 pb-3 flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.consentToContact}</span>
                  </p>
                )}
              </div>

              {/* Checkbox 3: (b) Keep enquiry for stated purpose */}
              <div
                className={`rounded-xl border transition-colors duration-150 ${
                  errorMap.consentToKeepEnquiry
                    ? 'border-[#9F2323] bg-[#FDF2F2]/50'
                    : formData.consentToKeepEnquiry
                      ? 'border-[#1B4D3E] bg-[#E9F0EC]/50'
                      : 'border-[#B9C3BA] bg-white hover:border-[#1B4D3E]/70'
                }`}
              >
                <label className="flex items-start gap-3 p-3.5 sm:p-4 cursor-pointer min-h-[48px]">
                  <input
                    id={FIELD_ELEMENT_IDS.consentToKeepEnquiry}
                    type="checkbox"
                    name="consentToKeepEnquiry"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(errorMap.consentToKeepEnquiry)}
                    aria-describedby={
                      errorMap.consentToKeepEnquiry
                        ? 'detail-consent-keep error-consent-keep'
                        : 'detail-consent-keep'
                    }
                    checked={formData.consentToKeepEnquiry}
                    onChange={(e) => updateField('consentToKeepEnquiry', e.target.checked)}
                    className="mt-0.5 w-5 h-5 shrink-0 rounded accent-[#1B4D3E] cursor-pointer"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#16201A]">
                      {t.form.consent.keepLabel}
                      <span className="text-[#9F2323] ml-1" aria-hidden="true">*</span>
                    </span>
                    <span
                      id="detail-consent-keep"
                      className="block mt-0.5 text-xs leading-relaxed text-[#4B5850]"
                    >
                      {t.form.consent.keepDetail}
                    </span>
                  </span>
                </label>
                {errorMap.consentToKeepEnquiry && (
                  <p
                    id="error-consent-keep"
                    className="px-4 pb-3 flex items-start gap-1.5 text-sm text-[#9F2323]"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMap.consentToKeepEnquiry}</span>
                  </p>
                )}
              </div>
            </fieldset>
          </div>
        )}

        {/* Navigation actions */}
        <div className="mt-8 pt-5 border-t border-[#DDE2DC] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-lg border border-[#B9C3BA] bg-white text-sm font-semibold text-[#16201A] hover:bg-[#EFF2EE] transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t.form.buttons.back}
            </button>
          ) : (
            <p className="text-xs text-[#4B5850] text-center sm:text-left">
              {t.form.demoNote}
            </p>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-lg bg-[#1B4D3E] text-white text-sm font-semibold hover:bg-[#143A2F] transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              {t.form.buttons.next}
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-lg bg-[#1B4D3E] text-white text-sm font-semibold hover:bg-[#143A2F] disabled:opacity-60 transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              {isSubmitting ? t.form.buttons.submitting : t.form.buttons.submit}
            </button>
          )}
        </div>

        {step > 1 && (
          <p className="mt-3 text-xs text-[#4B5850] text-center sm:text-right">
            {t.form.demoNote}
          </p>
        )}
      </form>
    </section>
  );
}
