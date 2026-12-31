import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, X } from 'lucide-react';
import type { AnalyticsChoice } from '../kit/consentBanner.ts';
import type { Translations } from '../kit/i18n.ts';

interface ConsentBannerProps {
  isOpen: boolean;
  choice: AnalyticsChoice;
  t: Translations;
  onChoose: (choice: 'accepted' | 'declined') => void;
  onClose: () => void;
  isReopened: boolean;
}

export function ConsentBanner({
  isOpen,
  choice,
  t,
  onChoose,
  onClose,
  isReopened,
}: ConsentBannerProps) {
  const [showDetails, setShowDetails] = useState(false);

  // Close gracefully with Escape key (keeps analytics off if unset)
  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const statusText =
    choice === 'accepted'
      ? t.banner.choiceAccepted
      : choice === 'declined'
        ? t.banner.choiceDeclined
        : t.banner.choiceUnset;

  return (
    <div
      role="region"
      aria-label={t.banner.regionLabel}
      className="fixed bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-lg z-40 rounded-2xl bg-white border border-[#DDE2DC] shadow-[0_12px_36px_rgba(22,32,26,0.12)] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-[#16201A]">
            {t.banner.heading}
          </h2>
          <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#4B5850]">
            {t.banner.summary}
          </p>
        </div>
        {isReopened && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t.banner.closeButton}
            className="min-w-[40px] min-h-[40px] -m-1.5 inline-flex items-center justify-center rounded-lg text-[#4B5850] hover:bg-[#EFF2EE] hover:text-[#16201A] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showDetails && (
        <div className="mt-3 pt-3 border-t border-[#DDE2DC] space-y-2 text-xs leading-relaxed text-[#4B5850]">
          {t.banner.detailsBody.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="font-medium text-[#16201A] pt-1">
            {t.banner.currentChoicePrefix} {statusText}
          </p>
        </div>
      )}

      {/* Equal visual weight buttons (fixes Version 1 asymmetry dark pattern) */}
      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChoose('declined')}
          className="flex-1 min-w-[120px] min-h-[44px] px-4 py-2 rounded-lg border border-[#1B4D3E] bg-white text-xs sm:text-sm font-semibold text-[#1B4D3E] hover:bg-[#E9F0EC] transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          {t.banner.declineButton}
        </button>
        <button
          type="button"
          onClick={() => onChoose('accepted')}
          className="flex-1 min-w-[120px] min-h-[44px] px-4 py-2 rounded-lg border border-[#1B4D3E] bg-white text-xs sm:text-sm font-semibold text-[#1B4D3E] hover:bg-[#E9F0EC] transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          {t.banner.acceptButton}
        </button>
        <button
          type="button"
          aria-expanded={showDetails}
          onClick={() => setShowDetails((prev) => !prev)}
          className="inline-flex items-center justify-center gap-1 min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-medium text-[#4B5850] hover:text-[#16201A] hover:bg-[#EFF2EE] transition-colors duration-150 cursor-pointer whitespace-nowrap"
        >
          {showDetails ? t.banner.detailsToggleHide : t.banner.detailsToggleShow}
          {showDetails ? (
            <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
