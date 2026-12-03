import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onRetry, onDismiss }: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-[#C93B2B]/35 bg-[#FDECE9] p-4 sm:p-5 text-[#1E1B4B]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-[#C93B2B] mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-[#1E1B4B]">Something went wrong</p>
            <p className="mt-1 text-sm text-[#433E70]">{message}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#C93B2B] hover:bg-[#AD2F21] text-white text-xs font-semibold px-3.5 py-2.5 min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try again
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="rounded-xl border border-[#1E1B4B]/20 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#1E1B4B] hover:bg-[#F4EFE6] min-h-[44px] cursor-pointer whitespace-nowrap"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

interface LoadingCardProps {
  title: string;
  subtitle: string;
}

export function LoadingCard({ title, subtitle }: LoadingCardProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-3xl border border-[#1E1B4B]/10 bg-white p-6 sm:p-8 flex items-center gap-4"
    >
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FDECE9] text-[#C93B2B]">
        <Loader2 className="h-5 w-5 animate-spin" />
      </div>
      <div>
        <p className="font-display text-lg font-semibold text-[#1E1B4B]">{title}</p>
        <p className="mt-0.5 text-sm text-[#433E70]">{subtitle}</p>
      </div>
    </div>
  );
}
