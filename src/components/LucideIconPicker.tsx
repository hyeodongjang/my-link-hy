"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { ChevronDown, Search } from "lucide-react";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { Input } from "@/components/ui/input";
import {
  FEATURED_LUCIDE_ICONS,
  formatLucideIconLabel,
  loadLucideIconCatalog,
  searchLucideIcons,
  type LucideIconName,
} from "@/lib/lucideIcons";

const INITIAL_ALL_ICONS_COUNT = 30;
const INITIAL_SEARCH_ICONS_COUNT = 40;
const LOAD_MORE_STEP = 40;

interface LucideIconPickerProps {
  value: string | null;
  onChange: (iconName: string) => void;
  placeholder?: string;
  triggerLabel?: string;
  hasError?: boolean;
  errorId?: string;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}

/**
 * 클릭 시 검색형 Lucide 아이콘 그리드가 펼쳐지고, 아이콘 선택 시 자동으로 접히는 피커입니다.
 */
export function LucideIconPicker({
  value,
  onChange,
  placeholder = "아이콘을 선택해 주세요",
  triggerLabel = "선택",
  hasError = false,
  errorId,
  triggerRef,
}: LucideIconPickerProps) {
  const [expanded, setExpanded] = useState(false);
  const [query, setQuery] = useState("");
  const [allIconsLoadedCount, setAllIconsLoadedCount] = useState(
    INITIAL_ALL_ICONS_COUNT,
  );
  const [searchLoadedCount, setSearchLoadedCount] = useState(
    INITIAL_SEARCH_ICONS_COUNT,
  );
  const [isAllIconsHeaderActive, setIsAllIconsHeaderActive] = useState(false);
  const [allIconNames, setAllIconNames] = useState<readonly LucideIconName[]>([]);
  const [remainingIconNames, setRemainingIconNames] = useState<
    readonly LucideIconName[]
  >([]);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const listContainerRef = useRef<HTMLDivElement>(null);
  const allIconsHeaderRef = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!expanded || allIconNames.length > 0) return;
    let cancelled = false;
    void loadLucideIconCatalog().then((catalog) => {
      if (cancelled) return;
      setAllIconNames(catalog.allNames);
      setRemainingIconNames(catalog.remainingNames);
    });
    return () => {
      cancelled = true;
    };
  }, [expanded, allIconNames.length]);

  const isSearching = query.trim().length > 0;

  const searchMatches = useMemo(
    () =>
      isSearching
        ? searchLucideIcons(
            query,
            Infinity,
            allIconNames.length > 0 ? allIconNames : undefined,
          )
        : [],
    [isSearching, query, allIconNames],
  );

  const visibleSearchIcons = useMemo(
    () => searchMatches.slice(0, searchLoadedCount),
    [searchMatches, searchLoadedCount],
  );

  const visibleRemainingIcons = useMemo(
    () => remainingIconNames.slice(0, allIconsLoadedCount),
    [remainingIconNames, allIconsLoadedCount],
  );

  const hasMore = isSearching
    ? searchLoadedCount < searchMatches.length
    : allIconsLoadedCount < remainingIconNames.length;

  useEffect(() => {
    if (expanded && listContainerRef.current) {
      listContainerRef.current.scrollTop = 0;
    }
  }, [expanded, query]);

  useEffect(() => {
    if (!expanded || !hasMore) return;
    const rootEl = listContainerRef.current;
    const targetEl = sentinelRef.current;
    if (!rootEl || !targetEl) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        if (isSearching) {
          setSearchLoadedCount((prev) =>
            Math.min(prev + LOAD_MORE_STEP, searchMatches.length),
          );
        } else {
          setAllIconsLoadedCount((prev) =>
            Math.min(prev + LOAD_MORE_STEP, remainingIconNames.length),
          );
        }
      },
      { root: rootEl, rootMargin: "80px" },
    );

    observer.observe(targetEl);
    return () => observer.disconnect();
  }, [
    expanded,
    hasMore,
    isSearching,
    searchMatches.length,
    remainingIconNames.length,
  ]);

  const handleListScroll = () => {
    if (isSearching) {
      if (isAllIconsHeaderActive) {
        setIsAllIconsHeaderActive(false);
      }
      return;
    }

    const containerEl = listContainerRef.current;
    const headerEl = allIconsHeaderRef.current;
    if (!containerEl || !headerEl) return;

    const containerTop = containerEl.getBoundingClientRect().top;
    const headerTop = headerEl.getBoundingClientRect().top;
    const nextActive = headerTop <= containerTop + 1;

    if (nextActive !== isAllIconsHeaderActive) {
      setIsAllIconsHeaderActive(nextActive);
    }
  };

  const handleToggle = () => {
    setExpanded((prev) => {
      const next = !prev;
      setIsAllIconsHeaderActive(false);
      if (next) {
        window.setTimeout(() => {
          searchInputRef.current?.focus({ preventScroll: true });
        }, 0);
      }
      return next;
    });
  };

  const handleSelectIcon = (iconName: string) => {
    onChange(iconName);
    setExpanded(false);
    setQuery("");
    setSearchLoadedCount(INITIAL_SEARCH_ICONS_COUNT);
    setIsAllIconsHeaderActive(false);
  };

  const renderIconButton = (iconName: LucideIconName) => {
    const isSelected = value === iconName;
    return (
      <button
        key={iconName}
        type="button"
        role="option"
        aria-selected={isSelected}
        title={iconName}
        onClick={() => handleSelectIcon(iconName)}
        className={`flex flex-col items-center justify-center gap-1 rounded-[10px] border p-2 text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--mylink-accent)] ${
          isSelected
            ? "border-[var(--mylink-accent)] font-semibold text-[var(--mylink-accent)]"
            : "border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] hover:bg-[var(--grey-100)]"
        }`}
        style={
          isSelected
            ? { backgroundColor: "var(--mylink-accent-weak, var(--blue-50))" }
            : undefined
        }
      >
        <DynamicLucideIcon
          name={iconName}
          className="size-4 shrink-0"
          strokeWidth={1.85}
        />
        <span className="w-full truncate text-center leading-tight">
          {iconName}
        </span>
      </button>
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={expanded}
        aria-describedby={hasError && errorId ? errorId : undefined}
        className={`flex h-10 w-full items-center justify-between gap-2 rounded-[12px] border px-3 text-left text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mylink-accent)] ${
          hasError
            ? "border-[var(--red-500)] bg-[var(--grey-50)]"
            : expanded
              ? "border-[var(--mylink-accent)] bg-[var(--white)]"
              : "border-[var(--grey-200)] bg-[var(--grey-50)] hover:bg-[var(--grey-100)]"
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {value ? (
            <>
              <span
                className="flex size-6 shrink-0 items-center justify-center rounded-[8px] text-[var(--mylink-accent)]"
                style={{ backgroundColor: "var(--mylink-accent-weak, var(--blue-50))" }}
              >
                <DynamicLucideIcon name={value} className="size-3.5" strokeWidth={1.9} />
              </span>
              <span className="truncate font-semibold text-[var(--grey-900)]">
                {formatLucideIconLabel(value)}
              </span>
              <span className="hidden truncate text-[11px] text-[var(--grey-500)] sm:inline">
                ({value})
              </span>
            </>
          ) : (
            <span className="font-medium text-[var(--grey-500)]">{placeholder}</span>
          )}
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[var(--grey-600)]">
          <span>{value ? "변경" : triggerLabel}</span>
          <ChevronDown
            className={`size-3.5 transition-transform duration-150 ${expanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </span>
      </button>

      {expanded && (
        <div className="rounded-[14px] border border-[var(--grey-200)] bg-[var(--white)] p-2.5 shadow-[var(--shadow-1)]">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[var(--grey-500)]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <Input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSearchLoadedCount(INITIAL_SEARCH_ICONS_COUNT);
                setIsAllIconsHeaderActive(false);
              }}
              placeholder="영문 키워드 검색 (예: code, star, folder, globe)"
              aria-label="Lucide 아이콘 검색"
              className="h-9 rounded-[10px] border-[var(--grey-200)] bg-[var(--grey-50)] pl-9! pr-3 text-[13px] text-[var(--grey-900)]"
            />
          </div>

          <div className="mt-2 flex items-center justify-between px-0.5 text-[11px] font-normal text-[var(--grey-500)]">
            {isSearching ? (
              <span>검색 결과 {searchMatches.length.toLocaleString()}개</span>
            ) : isAllIconsHeaderActive ? (
              <>
                <span>전체 아이콘</span>
                <span>
                  {visibleRemainingIcons.length.toLocaleString()} /{" "}
                  {remainingIconNames.length.toLocaleString()}
                </span>
              </>
            ) : (
              <span>
                추천 아이콘 {FEATURED_LUCIDE_ICONS.length}개
                {allIconNames.length > 0
                  ? ` (전체 ${allIconNames.length.toLocaleString()}개 지원)`
                  : ""}
              </span>
            )}
          </div>

          {!isSearching || visibleSearchIcons.length > 0 ? (
            <div
              ref={listContainerRef}
              onScroll={handleListScroll}
              role="listbox"
              aria-label="Lucide 아이콘 목록"
              className="mt-2 max-h-[240px] overflow-y-auto pr-0.5"
            >
              {isSearching ? (
                <div className="grid grid-cols-5 gap-1.5">
                  {visibleSearchIcons.map(renderIconButton)}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-5 gap-1.5">
                    {FEATURED_LUCIDE_ICONS.map(renderIconButton)}
                  </div>

                  <div
                    ref={allIconsHeaderRef}
                    className="mt-3 mb-1.5 flex items-center justify-between border-t border-[var(--grey-200)] pt-2.5 text-[11px] font-normal text-[var(--grey-500)]"
                  >
                    <span>전체 아이콘</span>
                    <span>
                      {visibleRemainingIcons.length.toLocaleString()} /{" "}
                      {remainingIconNames.length.toLocaleString()}
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5">
                    {visibleRemainingIcons.map(renderIconButton)}
                  </div>
                </>
              )}

              {hasMore && (
                <div
                  ref={sentinelRef}
                  aria-hidden="true"
                  className="py-2 text-center text-[11px] text-[var(--grey-500)]"
                >
                  스크롤하여 더 불러오는 중...
                </div>
              )}
            </div>
          ) : (
            <p className="py-6 text-center text-[12px] text-[var(--grey-500)]">
              일치하는 아이콘이 없어요. 다른 영어 키워드를 입력해 보세요.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
