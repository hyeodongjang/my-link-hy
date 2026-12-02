import { Check } from "lucide-react";

interface TdsToastProps {
  message: string | null;
}

export function TdsToast({ message }: TdsToastProps) {
  if (!message) return null;

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center px-4"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-2.5 rounded-full bg-[var(--grey-900)] px-4 py-2.5 text-[14px] font-medium text-[var(--white)] shadow-[var(--shadow-toast)]">
        <span
          className="flex size-5 items-center justify-center rounded-full bg-[var(--green-500)] text-white"
          aria-hidden="true"
        >
          <Check className="size-3" strokeWidth={2.8} />
        </span>
        <span>{message}</span>
      </div>
    </div>
  );
}
