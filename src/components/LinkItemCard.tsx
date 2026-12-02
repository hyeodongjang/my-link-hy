import { ChevronRight, Compass, Copy, ExternalLink, Layers, Mail } from "lucide-react";
import { EmailModalTrigger } from "@/components/EmailModalTrigger";
import { SocialIcon } from "@/components/SocialIcon";
import { Badge } from "@/components/ui/badge";
import type { StoredLinkItem } from "@/lib/mylinkStorage";

function LinkRowIcon({
  iconType,
}: {
  iconType: "github" | "mail" | "compass" | "layers";
}) {
  switch (iconType) {
    case "github":
      return <SocialIcon platform="github" className="size-5" />;
    case "mail":
      return <Mail className="size-5" strokeWidth={1.7} aria-hidden="true" />;
    case "compass":
      return <Compass className="size-5" strokeWidth={1.7} aria-hidden="true" />;
    case "layers":
      return <Layers className="size-5" strokeWidth={1.7} aria-hidden="true" />;
  }
}

function LinkActionIcon({ item }: { item: StoredLinkItem }) {
  if (item.emailAddress || item.href.startsWith("mailto:")) {
    return <Copy className="size-4" strokeWidth={1.9} aria-hidden="true" />;
  }
  if (item.external) {
    return <ExternalLink className="size-4" strokeWidth={1.9} aria-hidden="true" />;
  }
  return <ChevronRight className="size-4" strokeWidth={1.9} aria-hidden="true" />;
}

interface LinkItemCardProps {
  item: StoredLinkItem;
  onSelect: (linkId: string) => void;
}

export function LinkItemCard({ item, onSelect }: LinkItemCardProps) {
  const rowContent = (
    <>
      <span
        className="flex size-9 shrink-0 items-center justify-center rounded-[12px] text-[var(--mylink-accent)] sm:size-11 sm:rounded-[14px]"
        style={{ backgroundColor: "var(--mylink-accent-weak)" }}
        aria-hidden="true"
      >
        <LinkRowIcon iconType={item.iconType} />
      </span>

      <span className="min-w-0 flex-1 text-left">
        <span className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2">
          <span className="w-full truncate text-[15px] font-semibold leading-[1.35] text-[var(--grey-900)] sm:w-auto">
            {item.title}
          </span>
          {item.badge && (
            <Badge variant="default" size="sm" className="w-fit shrink-0">
              {item.badge}
            </Badge>
          )}
        </span>
        <span className="mt-1 block line-clamp-2 break-keep text-[13px] leading-[1.4] text-[var(--grey-600)] sm:mt-0.5">
          {item.subtitle}
        </span>
      </span>

      <span
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--grey-100)] text-[var(--grey-600)] transition-colors duration-[120ms] group-hover:bg-[var(--mylink-accent-weak)] group-hover:text-[var(--mylink-accent)]"
        aria-hidden="true"
      >
        <LinkActionIcon item={item} />
      </span>
    </>
  );

  const rowClass =
    "group flex w-full items-center gap-2.5 rounded-[16px] border border-[var(--grey-200)] bg-[var(--white)] px-3 py-3.5 transition-colors duration-[120ms] hover:border-[var(--grey-300)] hover:bg-[var(--grey-50)] active:opacity-85 sm:gap-3.5 sm:p-3.5";

  if (item.emailAddress) {
    return (
      <EmailModalTrigger email={item.emailAddress} className={rowClass}>
        {rowContent}
      </EmailModalTrigger>
    );
  }

  return (
    <a
      href={item.href}
      target={item.external ? "_blank" : undefined}
      rel={item.external ? "noopener noreferrer" : undefined}
      onClick={() => onSelect(item.id)}
      className={rowClass}
    >
      {rowContent}
    </a>
  );
}
