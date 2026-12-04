"use client";

import { useState } from "react";
import { Loader2, Trash2, TriangleAlert, X } from "lucide-react";
import { SiteLogo } from "@/components/SiteLogo";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  deleteLinkFromFirestore,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";

interface DeleteLinkDialogProps {
  item: StoredLinkItem | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: (item: StoredLinkItem) => void;
}

export function DeleteLinkDialog({
  item,
  onOpenChange,
  onDeleted,
}: DeleteLinkDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [cachedItem, setCachedItem] = useState<StoredLinkItem | null>(item);

  if (item && item !== cachedItem) {
    setCachedItem(item);
  }

  const displayItem = item ?? cachedItem;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isDeleting) return;
    if (!nextOpen) {
      setDeleteError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleConfirmDelete = async () => {
    if (!item || isDeleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      await deleteLinkFromFirestore(item.id);
      onOpenChange(false);
      onDeleted?.(item);
    } catch (error) {
      console.error("[MyLink] Failed to delete link from Firestore:", error);
      setDeleteError(
        "링크를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={Boolean(item)} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <span
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklch,var(--red-500)_12%,transparent)] text-[var(--red-500)]"
              aria-hidden="true"
            >
              <Trash2 className="size-4" strokeWidth={2} />
            </span>
            <DialogTitle>정말 삭제하시겠습니까?</DialogTitle>
          </div>
          <DialogClose
            aria-label="닫기"
            disabled={isDeleting}
            className="inline-flex size-8 items-center justify-center rounded-full text-[var(--grey-500)] transition-colors hover:bg-[var(--grey-100)] hover:text-[var(--grey-800)] disabled:opacity-40"
          >
            <X className="size-4" strokeWidth={2} aria-hidden="true" />
          </DialogClose>
        </DialogHeader>

        {displayItem && (
          <div className="mt-4 flex flex-col gap-3">
            <div className="rounded-[12px] border border-[var(--grey-200)] bg-[var(--grey-50)] px-3.5 py-3">
              <p className="text-[12px] font-medium text-[var(--grey-500)]">
                삭제할 링크
              </p>
              <div className="mt-2 flex items-center gap-2.5">
                <span
                  className="flex size-9 shrink-0 items-center justify-center rounded-[12px] border border-[var(--grey-200)] bg-[var(--white)] p-1.5"
                  aria-hidden="true"
                >
                  <SiteLogo
                    href={displayItem.href}
                    emailAddress={displayItem.emailAddress}
                    title={displayItem.title}
                    className="size-5"
                  />
                </span>
                <p className="min-w-0 flex-1 truncate text-[15px] font-semibold text-[var(--grey-900)]">
                  {displayItem.title}
                </p>
              </div>
            </div>

            <DialogDescription className="mt-0 flex items-center gap-1.5 text-[13px] font-semibold text-[var(--red-500)]">
              <TriangleAlert className="size-4 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>이 작업은 되돌릴 수 없습니다.</span>
            </DialogDescription>

            {deleteError && (
              <p
                role="alert"
                className="rounded-[10px] border border-[color-mix(in_oklch,var(--red-500)_35%,transparent)] bg-[color-mix(in_oklch,var(--red-500)_6%,var(--white))] px-3 py-2 text-[12px] font-medium text-[var(--red-500)]"
              >
                {deleteError}
              </p>
            )}

            <div className="mt-1 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={isDeleting}
                onClick={() => handleOpenChange(false)}
                className="h-11 rounded-[14px] px-4 text-[14px] font-semibold"
              >
                취소
              </Button>
              <Button
                type="button"
                disabled={isDeleting}
                onClick={() => void handleConfirmDelete()}
                className="h-11 rounded-[14px] bg-[var(--red-500)] px-4 text-[14px] font-bold text-white hover:bg-[color-mix(in_oklch,var(--red-500)_88%,black)]"
              >
                <span className="relative inline-flex items-center justify-center">
                  <span className={isDeleting ? "invisible" : undefined}>
                    삭제하기
                  </span>
                  {isDeleting && (
                    <Loader2
                      className="absolute size-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                </span>
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
