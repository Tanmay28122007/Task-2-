import { useEffect, useRef, useState } from 'react';
import { SchoolCrest } from './components/SchoolCrest.tsx';
import { EnquiryForm } from './components/EnquiryForm.tsx';
import { ConsentBanner } from './components/ConsentBanner.tsx';
import {
  loadAnalyticsPreference,
  saveAnalyticsPreference,
  type AnalyticsChoice,
} from './kit/consentBanner.ts';
import type { Language } from './kit/constants.ts';
import { TRANSLATIONS } from './kit/i18n.ts';

const CAMPUS_IMAGE_PATH = '/src/assets/images/greenfield_campus_jaipur_1798706108323.jpg';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [imageError, setImageError] = useState(false);

  const [analyticsChoice, setAnalyticsChoice] = useState<AnalyticsChoice>(() => {
    const saved = loadAnalyticsPreference();
    return saved ? saved.choice : 'unset';
  });
  const [bannerOpen, setBannerOpen] = useState<boolean>(() => {
    return loadAnalyticsPreference() === null;
  });
  const [bannerReopened, setBannerReopened] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const reopenButtonRef = useRef<HTMLButtonElement | null>(null);
  const t = TRANSLATIONS[lang];

  // Keep <html lang> and document title aligned with the chosen language
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.meta.pageTitle;
  }, [lang, t.meta.pageTitle]);

  function handleChooseAnalytics(choice: 'accepted' | 'declined') {
    saveAnalyticsPreference(choice);
    setAnalyticsChoice(choice);
    setBannerOpen(false);
    setAnnouncement(t.banner.savedAnnouncement);
    if (bannerReopened) {
      setBannerReopened(false);
      requestAnimationFrame(() => reopenButtonRef.current?.focus());
    }
  }

  function handleCloseBanner() {
    setBannerOpen(false);
    if (bannerReopened) {
      setBannerReopened(false);
      requestAnimationFrame(() => reopenButtonRef.current?.focus());
    }
  }

  function handleOpenBannerPreferences() {
    setBannerReopened(true);
    setBannerOpen(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F5] text-[#16201A]">
      {/* Keyboard skip link */}
      <a href="#enquiry-form" className="skip-link">
        {t.header.skipToForm}
      </a>

      {/* Polite screen reader announcement for banner preference saves */}
      <div className="sr-only" role="status" aria-live="polite">
        {announcement}
      </div>

      {/* Top Navigation Bar: single-line 3-zone contract */}
      <header className="border-b border-[#DDE2DC] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-line school wordmark */}
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 min-w-0 whitespace-nowrap shrink-0 text-[#16201A]"
          >
            <SchoolCrest className="w-7 h-7 shrink-0" />
            <span className="font-display text-base sm:text-lg font-semibold tracking-tight whitespace-nowrap">
              {t.header.schoolShort}
            </span>
          </a>

          {/* Zone 2: Concise single-line navigation links (desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#4B5850]"
          >
            <a
              href="#enquiry-form"
              className="hover:text-[#16201A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.header.navAdmissions}
            </a>
            <a
              href="#data-notice"
              className="hover:text-[#16201A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.header.navNotice}
            </a>
            <a
              href="#about"
              className="hover:text-[#16201A] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              {t.header.navAbout}
            </a>
          </nav>

          {/* Zone 3: Language switch (keeps all typed form values) */}
          <div
            role="group"
            aria-label={t.header.langSwitchLabel}
            className="inline-flex items-center gap-0.5 p-1 rounded-lg bg-[#EFF2EE] shrink-0"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              aria-pressed={lang === 'en'}
              lang="en"
              className={`min-h-[36px] min-w-[44px] px-2.5 py-1 text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'en'
                  ? 'bg-white text-[#16201A] shadow-sm'
                  : 'text-[#4B5850] hover:text-[#16201A]'
              }`}
            >
              {t.header.langEn}
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              aria-pressed={lang === 'hi'}
              lang="hi"
              className={`min-h-[36px] min-w-[44px] px-2.5 py-1 text-xs font-semibold rounded-md transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                lang === 'hi'
                  ? 'bg-white text-[#16201A] shadow-sm'
                  : 'text-[#4B5850] hover:text-[#16201A]'
              }`}
            >
              {t.header.langHi}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {/* Admissions Hero + 3-Step Form Split */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-14 sm:pt-12 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Editorial School Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-8">
              <p className="text-xs sm:text-[13px] font-medium text-[#1B4D3E]">
                {t.hero.eyebrow}
              </p>
              <h1 className="mt-2.5 font-display text-[clamp(2rem,3.6vw,2.85rem)] font-medium leading-[1.12] tracking-[-0.02em] text-[#16201A] text-balance">
                {t.hero.title}
              </h1>
              <p className="mt-4 text-[15px] sm:text-base leading-relaxed text-[#4B5850] max-w-prose">
                {t.hero.subtitle}
              </p>

              {/* Quick operational facts separated by hairlines (zero pills) */}
              <dl className="mt-7 divide-y divide-[#DDE2DC] border-y border-[#DDE2DC]">
                {t.hero.quickFacts.map((fact) => (
                  <div
                    key={fact.label}
                    className="py-3 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <dt className="text-[#4B5850]">{fact.label}</dt>
                    <dd className="font-medium text-[#16201A] text-right">
                      {fact.value}
                    </dd>
                  </div>
                ))}
              </dl>

              {/* Campus photograph (shown on desktop or below intro on larger mobile) */}
              <figure className="mt-7 hidden sm:block">
                <div className="overflow-hidden rounded-2xl border border-[#DDE2DC] bg-[#EFF2EE] aspect-[4/3]">
                  {!imageError ? (
                    <img
                      src={CAMPUS_IMAGE_PATH}
                      alt={t.hero.campusAlt}
                      referrerPolicy="no-referrer"
                      onError={() => setImageError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#E9F0EC]">
                      <SchoolCrest className="w-12 h-12 mb-3" />
                      <p className="font-display text-base text-[#16201A]">
                        {t.footer.schoolName}
                      </p>
                    </div>
                  )}
                </div>
                <figcaption className="mt-2 text-xs text-[#4B5850]">
                  {t.hero.campusCaption}
                </figcaption>
              </figure>
            </div>

            {/* Interactive Three-Step Form */}
            <div className="lg:col-span-7">
              <EnquiryForm lang={lang} />
            </div>
          </div>
        </div>

        {/* Data Minimization & Careful Handling Section */}
        <section
          id="data-notice"
          aria-labelledby="data-notice-heading"
          className="border-t border-[#DDE2DC] bg-white"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1B4D3E]">
                {t.dataNoticeSection.eyebrow}
              </p>
              <h2
                id="data-notice-heading"
                className="mt-2 font-display text-2xl sm:text-3xl font-medium leading-tight text-[#16201A] text-balance"
              >
                {t.dataNoticeSection.heading}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5850]">
                {t.dataNoticeSection.intro}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Fields table */}
              <div className="lg:col-span-7 overflow-x-auto">
                <h3 className="text-sm font-semibold text-[#16201A] mb-3">
                  {t.dataNoticeSection.askHeading}
                </h3>
                <table className="w-full text-left text-sm border-t border-[#DDE2DC]">
                  <tbody className="divide-y divide-[#DDE2DC]">
                    {t.dataNoticeSection.askItems.map((row) => (
                      <tr key={row.field}>
                        <th
                          scope="row"
                          className="py-3 pr-4 font-medium text-[#16201A] align-top whitespace-nowrap"
                        >
                          {row.field}
                        </th>
                        <td className="py-3 pr-4 text-[#4B5850] align-top">
                          {row.purpose}
                        </td>
                        <td className="py-3 text-right text-xs font-medium text-[#4B5850] align-top whitespace-nowrap">
                          {row.required}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Excluded fields + handling notes */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <h3 className="text-sm font-semibold text-[#16201A]">
                    {t.dataNoticeSection.dontAskHeading}
                  </h3>
                  <ul className="mt-3 space-y-2 text-sm text-[#4B5850] list-disc list-inside">
                    {t.dataNoticeSection.dontAskItems.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 border-t border-[#DDE2DC]">
                  <h3 className="text-sm font-semibold text-[#16201A]">
                    {t.dataNoticeSection.handlingHeading}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#4B5850]">
                    {t.dataNoticeSection.handlingBody}
                  </p>
                  <p className="mt-3 text-xs leading-relaxed text-[#4B5850]">
                    {t.dataNoticeSection.toConfirmNote}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* About Fictional School Section */}
        <section
          id="about"
          aria-labelledby="about-heading"
          className="border-t border-[#DDE2DC] bg-[#F6F7F5]"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-[#1B4D3E]">
                {t.aboutSection.eyebrow}
              </p>
              <h2
                id="about-heading"
                className="mt-2 font-display text-xl sm:text-2xl font-medium text-[#16201A]"
              >
                {t.aboutSection.heading}
              </h2>
              <p className="mt-3 text-[15px] leading-relaxed text-[#4B5850]">
                {t.aboutSection.body}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-[#4B5850]">
                {t.aboutSection.disclaimer}
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer with working Analytics Choice reopen trigger */}
      <footer className="border-t border-[#DDE2DC] bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-xs text-[#4B5850]">
          <div>
            <p className="font-semibold text-[#16201A]">{t.footer.schoolName}</p>
            <p className="mt-0.5">{t.footer.exerciseMeta}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href="#enquiry-form"
              className="hover:text-[#16201A] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t.footer.links.admissions}
            </a>
            <a
              href="#data-notice"
              className="hover:text-[#16201A] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t.footer.links.notice}
            </a>
            <a
              href="#about"
              className="hover:text-[#16201A] hover:underline underline-offset-4 whitespace-nowrap"
            >
              {t.footer.links.about}
            </a>
            <button
              ref={reopenButtonRef}
              type="button"
              onClick={handleOpenBannerPreferences}
              className="text-[#1B4D3E] font-semibold underline underline-offset-4 hover:text-[#143A2F] min-h-[36px] cursor-pointer whitespace-nowrap"
            >
              {t.footer.analyticsChoiceButton}
            </button>
          </div>
        </div>
      </footer>

      {/* Reused Consent Banner Kit v2 (strictly separate from child-data form consent) */}
      <ConsentBanner
        isOpen={bannerOpen}
        choice={analyticsChoice}
        t={t}
        onChoose={handleChooseAnalytics}
        onClose={handleCloseBanner}
        isReopened={bannerReopened}
      />
    </div>
  );
}
