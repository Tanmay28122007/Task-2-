import { AlertCircle } from 'lucide-react';
import { formatTemplate, type Translations } from '../kit/i18n.ts';
import { FIELD_ELEMENT_IDS, type FieldError } from '../kit/validation.ts';

interface ErrorSummaryProps {
  errors: FieldError[];
  t: Translations;
  onJumpToField: (fieldId: string) => void;
}

export function ErrorSummary({ errors, t, onJumpToField }: ErrorSummaryProps) {
  if (errors.length === 0) return null;

  const heading =
    errors.length === 1
      ? t.form.errorSummarySingle
      : formatTemplate(t.form.errorSummaryTitle, { count: errors.length });

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mb-6 rounded-xl bg-[#FDF2F2] border border-[#E8C0C0] p-4"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle
          className="w-5 h-5 text-[#9F2323] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-[#7A1818]">{heading}</h3>
          <p className="text-xs text-[#7A1818]/90 mt-0.5">
            {t.form.errorSummaryHint}
          </p>
          <ul className="mt-2.5 space-y-1.5">
            {errors.map((err) => {
              const targetId = FIELD_ELEMENT_IDS[err.field];
              return (
                <li key={err.field}>
                  <button
                    type="button"
                    onClick={() => onJumpToField(targetId)}
                    className="text-left text-sm text-[#7A1818] underline underline-offset-2 decoration-[#9F2323]/60 hover:decoration-[#7A1818] focus-visible:outline-[#9F2323] min-h-[32px] py-0.5 cursor-pointer"
                  >
                    {err.message}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
