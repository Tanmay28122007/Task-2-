import { Check } from 'lucide-react';
import type { StepNumber } from '../kit/constants.ts';
import type { Translations } from '../kit/i18n.ts';
import { formatTemplate } from '../kit/i18n.ts';

interface StepProgressProps {
  currentStep: StepNumber;
  t: Translations;
  onSelectStep: (step: StepNumber) => void;
  completedUpTo: number;
}

const STEPS: StepNumber[] = [1, 2, 3];

export function StepProgress({
  currentStep,
  t,
  onSelectStep,
  completedUpTo,
}: StepProgressProps) {
  return (
    <div className="mb-7">
      <div className="flex items-baseline justify-between gap-2 mb-3">
        <p className="text-sm font-medium text-[#1B4D3E] tabular-nums">
          {formatTemplate(t.form.progressTemplate, { current: currentStep, total: 3 })}
        </p>
        <p className="text-xs text-[#4B5850]">
          {t.form.requiredNote}
        </p>
      </div>

      <nav aria-label={t.form.formLabel}>
        <ol className="grid grid-cols-3 gap-2 sm:gap-3">
          {STEPS.map((step) => {
            const isCurrent = step === currentStep;
            const isCompleted = step < currentStep || step <= completedUpTo && step !== currentStep;
            const canJump = step < currentStep || step <= completedUpTo + 1 && step !== currentStep;
            const label = t.form.steps[step].short;

            const inner = (
              <div className="flex flex-col gap-1.5 text-left w-full">
                <div
                  className={`h-1.5 w-full rounded-full transition-colors duration-200 ${
                    isCurrent
                      ? 'bg-[#1B4D3E]'
                      : isCompleted
                        ? 'bg-[#1B4D3E]/65'
                        : 'bg-[#DDE2DC]'
                  }`}
                  aria-hidden="true"
                />
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className={`inline-flex items-center justify-center w-5 h-5 shrink-0 text-xs font-semibold rounded-full tabular-nums ${
                      isCurrent
                        ? 'bg-[#1B4D3E] text-white'
                        : isCompleted
                          ? 'bg-[#E9F0EC] text-[#1B4D3E]'
                          : 'bg-[#EFF2EE] text-[#4B5850]'
                    }`}
                    aria-hidden="true"
                  >
                    {isCompleted && !isCurrent ? <Check className="w-3 h-3" strokeWidth={2.5} /> : step}
                  </span>
                  <span
                    className={`text-xs leading-tight truncate ${
                      isCurrent
                        ? 'font-semibold text-[#16201A]'
                        : isCompleted
                          ? 'font-medium text-[#16201A]'
                          : 'text-[#4B5850]'
                    }`}
                  >
                    {label}
                  </span>
                </div>
              </div>
            );

            return (
              <li
                key={step}
                aria-current={isCurrent ? 'step' : undefined}
                className="min-w-0"
              >
                {canJump && step < currentStep ? (
                  <button
                    type="button"
                    onClick={() => onSelectStep(step)}
                    className="w-full min-h-[44px] flex items-center rounded-lg px-1 -mx-1 hover:bg-[#EFF2EE]/70 transition-colors duration-150 cursor-pointer"
                  >
                    {inner}
                  </button>
                ) : (
                  <div className="w-full min-h-[44px] flex items-center px-1 -mx-1">
                    {inner}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </div>
  );
}
