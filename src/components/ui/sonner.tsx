"use client";

import type { CSSProperties } from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react";

const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      className="toaster group"
      icons={{
        success: (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--green-500)] text-white">
            <CheckIcon className="size-3" strokeWidth={2.8} />
          </span>
        ),
        info: (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--blue-50)] text-[var(--blue-500)]">
            <InfoIcon className="size-3.5" strokeWidth={2.2} />
          </span>
        ),
        warning: (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--yellow-500)]/20 text-[var(--orange-500)]">
            <TriangleAlertIcon className="size-3.5" strokeWidth={2.2} />
          </span>
        ),
        error: (
          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--red-500)]/15 text-[var(--red-500)]">
            <OctagonXIcon className="size-3.5" strokeWidth={2.2} />
          </span>
        ),
        loading: (
          <Loader2Icon className="size-4 shrink-0 animate-spin text-[var(--blue-500)]" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--grey-200)",
          "--border-radius": "var(--radius-2xl)",
          fontFamily: "inherit",
        } as CSSProperties
      }
      toastOptions={{
        classNames: {
          toast:
            "cn-toast !mx-auto !w-fit !max-w-[calc(100vw-32px)] !rounded-[var(--radius-2xl)] !border !border-[var(--grey-200)] !bg-[var(--popover)] !px-4 !py-3 !text-[14px] !font-medium !leading-[1.45] !tracking-[-0.005em] !text-[var(--popover-foreground)] !shadow-[var(--shadow-toast)] !gap-2.5",
          title: "!text-[14px] !font-medium !leading-[1.45] !tracking-[-0.005em]",
          description:
            "!text-[13px] !font-normal !leading-[1.45] !text-[var(--grey-600)]",
          icon: "!m-0 !size-5 !shrink-0",
          actionButton:
            "!rounded-full !bg-[var(--primary)] !px-3 !py-1.5 !text-[13px] !font-semibold !text-[var(--primary-foreground)]",
          cancelButton:
            "!rounded-full !bg-[var(--secondary)] !px-3 !py-1.5 !text-[13px] !font-semibold !text-[var(--secondary-foreground)]",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
