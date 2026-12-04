"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  BarChart3,
  ChevronDown,
  ExternalLink,
  Link2,
  Loader2,
  LogOut,
  Moon,
  MousePointerClick,
  Pencil,
  PieChart as PieChartIcon,
  Share2,
  Sparkles,
  Sun,
  TrendingUp,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { DynamicLucideIcon } from "@/components/DynamicLucideIcon";
import { SiteLogo } from "@/components/SiteLogo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  ACCENT_PRESETS,
  DEFAULT_DISPLAY_NAME,
  DEFAULT_PROFILE,
  fetchDailyStatsFromFirestore,
  getActiveCategoryOptions,
  getMyLinkClientSnapshot,
  getMyLinkServerSnapshot,
  subscribeFirestoreWorkspace,
  subscribeMyLinkStorage,
  syncAuthenticatedUserProfile,
  updateProfileInStorage,
  type AccentPreset,
  type DailyStatItem,
  type StoredLinkItem,
} from "@/lib/mylinkStorage";
import {
  applyThemeTokensToRoot,
  runSmoothThemeTransition,
} from "@/lib/themeTransition";
import { useFirebaseAuth } from "@/lib/useFirebaseAuth";

type DateRangeOption = 7 | 30;
type MetricTab = "total" | "unique";

// 10가지 시그니처 컬러별 보색 매핑 (고유 클릭 추이 라인/영역용)
const COMPLEMENTARY_ACCENT_MAP: Record<AccentPreset, AccentPreset> = {
  red: "teal",
  orange: "blue",
  amber: "violet",
  emerald: "rose",
  teal: "red",
  blue: "orange",
  violet: "amber",
  rose: "emerald",
  brown: "teal",
  mono: "blue",
};

// 2순위 이하 카테고리 색상 고정 순서 (시그니처 컬러와 겹치지 않게 필터링)
const CATEGORY_SECONDARY_ORDER: readonly AccentPreset[] = [
  "emerald",
  "orange",
  "violet",
  "amber",
  "teal",
  "rose",
  "blue",
  "red",
  "brown",
  "mono",
];

function getLinkClicks(link: StoredLinkItem): number {
  return Math.max(link.totalClicks ?? 0, link.clickCount ?? 0);
}

function formatShortDate(dateStr: string): string {
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;
  return `${Number(parts[1])}/${Number(parts[2])}`;
}

function truncateLabel(text: string, maxLen = 14): string {
  if (text.length <= maxLen) return text;
  return `${text.slice(0, maxLen - 1)}…`;
}

interface CategoryMeta {
  name: string;
  iconName: string;
}

interface LinkRankingCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  links: StoredLinkItem[];
  getValue: (link: StoredLinkItem) => number;
  totalValue: number;
  topValue: number;
  categoryMetaMap: Map<string, CategoryMeta>;
  accentColor: string;
  accentWeakColor: string;
}

function LinkRankingCard({
  title,
  description,
  icon,
  links,
  getValue,
  totalValue,
  topValue,
  categoryMetaMap,
  accentColor,
  accentWeakColor,
}: LinkRankingCardProps) {
  return (
    <Card className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-[17px] font-bold">
          {icon}
          {title}
        </CardTitle>
        <CardDescription className="text-[13px] text-[var(--grey-500)]">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {links.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-[var(--grey-50)] py-10 text-center">
            <p className="text-[14px] font-medium text-[var(--grey-600)]">
              아직 등록된 링크가 없어요.
            </p>
            <Button
              size="sm"
              nativeButton={false}
              render={<Link href="/" />}
              className="rounded-full"
            >
              링크 추가하러 가기
            </Button>
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-[var(--grey-100)]">
            {links.map((link, index) => {
              const value = getValue(link);
              const sharePct =
                totalValue > 0 ? Math.round((value / totalValue) * 100) : 0;
              const barWidth =
                topValue > 0
                  ? Math.max(4, Math.round((value / topValue) * 100))
                  : 0;
              const catMeta = categoryMetaMap.get(link.category);
              const catLabel = catMeta?.name ?? link.category;

              return (
                <div
                  key={link.id}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`flex size-6 shrink-0 items-center justify-center rounded-full text-[12px] font-bold tabular-nums ${
                        index === 0 && value > 0
                          ? ""
                          : "bg-[var(--grey-100)] text-[var(--grey-600)]"
                      }`}
                      style={
                        index === 0 && value > 0
                          ? {
                              backgroundColor: accentWeakColor,
                              color: accentColor,
                            }
                          : undefined
                      }
                    >
                      {index + 1}
                    </span>
                    <span
                      className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-[var(--grey-100)]"
                      aria-hidden="true"
                    >
                      <SiteLogo
                        href={link.href}
                        emailAddress={link.emailAddress}
                        title={link.title}
                        className="size-4"
                      />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <p className="min-w-0 max-w-full truncate text-[14px] font-semibold text-[var(--grey-900)]">
                          {link.title}
                        </p>
                        <Badge variant="secondary" className="gap-1 text-[11px]">
                          {catMeta?.iconName && (
                            <DynamicLucideIcon
                              name={catMeta.iconName}
                              className="size-3 shrink-0"
                              strokeWidth={2}
                            />
                          )}
                          <span>{catLabel}</span>
                        </Badge>
                        {!link.isActive && (
                          <Badge
                            variant="outline"
                            className="text-[11px] text-[var(--grey-500)]"
                          >
                            숨김
                          </Badge>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-[var(--grey-500)]">
                        {link.href}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden h-1.5 w-16 overflow-hidden rounded-full bg-[var(--grey-100)] sm:block">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${value > 0 ? barWidth : 0}%`,
                          backgroundColor: accentColor,
                        }}
                      />
                    </div>
                    <div className="min-w-[56px] text-right tabular-nums sm:min-w-[68px]">
                      <p className="text-[14px] font-bold text-[var(--grey-900)]">
                        {value.toLocaleString()}회
                      </p>
                      <p className="text-[11px] font-medium text-[var(--grey-500)]">
                        {sharePct}%
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface CategoryPieItem {
  key: string;
  name: string;
  clicks: number;
  fill: string;
  links: StoredLinkItem[];
}

interface LinkBarDatum {
  id: string;
  name: string;
  fullTitle: string;
  href: string;
  emailAddress?: string;
  clicks: number;
  uniqueClicks: number;
}

function LinkBarYAxisTick({
  x = 0,
  y = 0,
  payload,
  data,
}: {
  x?: number | string;
  y?: number | string;
  payload?: { value?: string };
  data: LinkBarDatum[];
}) {
  const numX = typeof x === "number" ? x : Number(x) || 0;
  const numY = typeof y === "number" ? y : Number(y) || 0;
  const label = payload?.value ?? "";
  const item = data.find((d) => d.name === label);

  return (
    <g transform={`translate(${numX},${numY})`}>
      <foreignObject x={-134} y={-12} width={128} height={24}>
        <div className="flex h-full items-center justify-end gap-1.5 pr-1">
          {item && (
            <SiteLogo
              href={item.href}
              emailAddress={item.emailAddress}
              title={item.fullTitle}
              className="size-3.5 shrink-0"
            />
          )}
          <span className="truncate text-[11px] font-medium text-[var(--grey-600)]">
            {label}
          </span>
        </div>
      </foreignObject>
    </g>
  );
}

function CategoryPieCard({
  title,
  description,
  data,
  config,
  totalClicks,
}: {
  title: string;
  description: string;
  data: CategoryPieItem[];
  config: ChartConfig;
  totalClicks: number;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const activeItem = activeIndex !== null ? data[activeIndex] : null;

  return (
    <Card className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-[17px] font-bold">
          <PieChartIcon
            className="size-4 text-[var(--mylink-accent,var(--blue-500))]"
            aria-hidden="true"
          />
          {title}
        </CardTitle>
        <CardDescription className="text-[13px] text-[var(--grey-500)]">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <div className="flex h-[240px] flex-col items-center justify-center rounded-2xl bg-[var(--grey-50)] px-4 text-center">
            <BarChart3
              className="mb-2 size-6 text-[var(--grey-400)]"
              aria-hidden="true"
            />
            <p className="text-[13px] font-medium text-[var(--grey-600)]">
              카테고리별 클릭 데이터가 아직 없어요.
            </p>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="relative h-[220px] w-full sm:w-1/2">
              <ChartContainer config={config} className="h-full w-full">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="clicks"
                    nameKey="name"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={3}
                    strokeWidth={2}
                    isAnimationActive={false}
                    onMouseEnter={(_, index) => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {data.map((entry, index) => (
                      <Cell
                        key={entry.key}
                        fill={entry.fill}
                        opacity={
                          activeIndex === null || activeIndex === index
                            ? 1
                            : 0.35
                        }
                        className="transition-opacity duration-150 outline-none"
                      />
                    ))}
                  </Pie>
                </PieChart>
              </ChartContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <div
                  key={activeItem ? activeItem.key : "total"}
                  className="flex min-h-[56px] flex-col items-center justify-center animate-in fade-in-0 zoom-in-95 duration-150"
                >
                  {activeItem ? (
                    <>
                      <span className="max-w-[92px] truncate text-[11px] font-medium text-[var(--grey-500)]">
                        {activeItem.name}
                      </span>
                      <span className="mt-0.5 text-[18px] font-bold tracking-tight tabular-nums text-[var(--grey-900)]">
                        {activeItem.clicks.toLocaleString()}회
                      </span>
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: activeItem.fill }}
                      >
                        {totalClicks > 0
                          ? Math.round((activeItem.clicks / totalClicks) * 100)
                          : 0}
                        %
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="text-[11px] font-medium text-[var(--grey-500)]">
                        총 클릭
                      </span>
                      <span className="mt-0.5 text-[18px] font-bold tracking-tight tabular-nums text-[var(--grey-900)]">
                        {totalClicks.toLocaleString()}회
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div
              className="flex w-full flex-col gap-2 sm:w-1/2"
              onMouseLeave={() => setActiveIndex(null)}
            >
              {data.map((item, index) => {
                const pct =
                  totalClicks > 0
                    ? Math.round((item.clicks / totalClicks) * 100)
                    : 0;
                const isHovered = activeIndex === index;
                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => setActiveIndex(index)}
                    className="flex cursor-default flex-col gap-2 rounded-2xl bg-[var(--grey-50)] px-3.5 py-2.5 transition-[background-color,box-shadow] duration-150"
                    style={
                      isHovered
                        ? {
                            backgroundColor: `color-mix(in oklch, ${item.fill} 14%, transparent)`,
                            boxShadow: `inset 0 0 0 1px color-mix(in oklch, ${item.fill} 38%, transparent)`,
                          }
                        : undefined
                    }
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: item.fill }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-[13px] font-semibold text-[var(--grey-800)]">
                          {item.name}
                        </span>
                      </div>
                      <div className="shrink-0 text-right text-[12px] tabular-nums">
                        <span className="font-bold text-[var(--grey-900)]">
                          {item.clicks.toLocaleString()}회
                        </span>
                        <span className="ml-1.5 text-[var(--grey-500)]">
                          ({pct}%)
                        </span>
                      </div>
                    </div>

                    {item.links.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {item.links.map((catLink) => (
                          <span
                            key={catLink.id}
                            className="inline-flex max-w-[140px] items-center gap-1 rounded-full bg-[var(--white)]/90 px-2 py-0.5 text-[11px] font-medium text-[var(--grey-700)] ring-1 ring-[var(--grey-200)]/70"
                          >
                            <SiteLogo
                              href={catLink.href}
                              emailAddress={catLink.emailAddress}
                              title={catLink.title}
                              className="size-3 shrink-0"
                            />
                            <span className="truncate">{catLink.title}</span>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function StatsDashboard() {
  const router = useRouter();
  const { user, isAuthLoading, signOutUser } = useFirebaseAuth();
  const { snapshot } = useSyncExternalStore(
    subscribeMyLinkStorage,
    () => getMyLinkClientSnapshot(DEFAULT_DISPLAY_NAME),
    () => getMyLinkServerSnapshot(DEFAULT_DISPLAY_NAME),
  );

  const [dateRange, setDateRange] = useState<DateRangeOption>(7);
  const [metricTab, setMetricTab] = useState<MetricTab>("total");
  const [failedHeaderAvatarUrl, setFailedHeaderAvatarUrl] = useState<string | null>(null);
  const [dailyResult, setDailyResult] = useState<{
    uid: string;
    range: DateRangeOption;
    items: DailyStatItem[];
    error: string | null;
  } | null>(null);
  const redirectedRef = useRef(false);

  // 비로그인 시 '/'로 리다이렉트
  useEffect(() => {
    if (isAuthLoading) return;
    if (!user && !redirectedRef.current) {
      redirectedRef.current = true;
      toast.info("로그인이 필요한 페이지예요.");
      router.replace("/");
    }
  }, [isAuthLoading, user, router]);

  // Firestore 실시간 워크스페이스(프로필/링크/카테고리) 구독
  useEffect(() => {
    if (!user) return;
    syncAuthenticatedUserProfile({
      uid: user.uid,
      displayName: user.displayName,
      email: user.email,
      photoURL: user.photoURL,
    });
    return subscribeFirestoreWorkspace(user.uid);
  }, [user]);

  // 일별 클릭 통계 조회
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const uid = user.uid;

    fetchDailyStatsFromFirestore(uid, dateRange)
      .then((items) => {
        if (!cancelled) {
          setDailyResult({ uid, range: dateRange, items, error: null });
        }
      })
      .catch((error) => {
        const code =
          typeof error === "object" && error !== null && "code" in error
            ? String((error as { code?: unknown }).code)
            : "";
        if (code === "permission-denied") {
          console.warn(
            "[MyLink] dailyStats read blocked by Firestore rules. Deploy firestore.rules to enable daily stats.",
          );
          if (!cancelled) {
            setDailyResult({
              uid,
              range: dateRange,
              items: [],
              error:
                "일별 클릭 추이를 불러올 권한이 없어요. Firebase에 최신 firestore.rules를 배포해 주세요.",
            });
          }
          return;
        }
        console.warn("[MyLink] Failed to load daily stats:", error);
        if (!cancelled) {
          setDailyResult({
            uid,
            range: dateRange,
            items: [],
            error: "일별 클릭 추이를 불러오지 못했어요.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, dateRange]);

  const isDailyLoading =
    Boolean(user) &&
    (dailyResult === null ||
      dailyResult.uid !== user?.uid ||
      dailyResult.range !== dateRange);
  const dailyStats = useMemo(
    () =>
      user && dailyResult?.uid === user.uid && dailyResult.range === dateRange
        ? dailyResult.items
        : [],
    [user, dailyResult, dateRange],
  );
  const dailyError =
    user && dailyResult?.uid === user.uid && dailyResult.range === dateRange
      ? dailyResult.error
      : null;

  const myProfile = useMemo(() => {
    if (user && snapshot.profile.userId === user.uid) {
      return snapshot.profile;
    }
    return DEFAULT_PROFILE;
  }, [snapshot.profile, user]);

  const headerAvatarSrc =
    myProfile.avatarUrl && myProfile.avatarUrl !== failedHeaderAvatarUrl
      ? myProfile.avatarUrl
      : null;

  // 사용자 테마/포인트 컬러 동기화
  useEffect(() => {
    if (!user) return;
    const isDark = myProfile.themePreset === "dark";
    const accent = ACCENT_PRESETS[myProfile.accentColor] ?? ACCENT_PRESETS.blue;
    applyThemeTokensToRoot(
      isDark,
      isDark ? accent.dark : accent.light,
      isDark ? accent.weakDark : accent.weakLight,
    );
  }, [user, myProfile.themePreset, myProfile.accentColor]);

  const myLinks = useMemo(() => {
    if (!user) return [];
    return snapshot.links.filter((link) => link.userId === user.uid);
  }, [snapshot.links, user]);

  const categoryOptions = useMemo(
    () => getActiveCategoryOptions(snapshot),
    [snapshot],
  );

  const categoryMetaMap = useMemo(() => {
    const map = new Map<string, CategoryMeta>();
    for (const cat of categoryOptions) {
      map.set(cat.id, { name: cat.name, iconName: cat.iconName });
    }
    return map;
  }, [categoryOptions]);

  const sortedLinks = useMemo(
    () =>
      [...myLinks].sort(
        (a, b) =>
          getLinkClicks(b) - getLinkClicks(a) ||
          (b.uniqueClicks ?? 0) - (a.uniqueClicks ?? 0),
      ),
    [myLinks],
  );

  const sortedLinksByUnique = useMemo(
    () =>
      [...myLinks].sort(
        (a, b) =>
          (b.uniqueClicks ?? 0) - (a.uniqueClicks ?? 0) ||
          getLinkClicks(b) - getLinkClicks(a),
      ),
    [myLinks],
  );

  const totalClicks = useMemo(
    () => myLinks.reduce((sum, link) => sum + getLinkClicks(link), 0),
    [myLinks],
  );

  const totalUniqueClicks = useMemo(
    () => myLinks.reduce((sum, link) => sum + (link.uniqueClicks ?? 0), 0),
    [myLinks],
  );

  const activeLinksCount = useMemo(
    () => myLinks.filter((link) => link.isActive).length,
    [myLinks],
  );

  const topLink = sortedLinks[0] ?? null;
  const topLinkClicks = topLink ? getLinkClicks(topLink) : 0;

  // 일별 추이 차트 데이터
  const dailyChartData = useMemo(
    () =>
      dailyStats.map((item) => ({
        ...item,
        shortDate: formatShortDate(item.date),
      })),
    [dailyStats],
  );

  const periodTotalClicks = useMemo(
    () => dailyStats.reduce((sum, item) => sum + item.totalClicks, 0),
    [dailyStats],
  );

  const activeSortedLinks =
    metricTab === "total" ? sortedLinks : sortedLinksByUnique;
  const activeTotalClicks =
    metricTab === "total" ? totalClicks : totalUniqueClicks;
  const activeTopClicks = activeSortedLinks[0]
    ? metricTab === "total"
      ? getLinkClicks(activeSortedLinks[0])
      : (activeSortedLinks[0].uniqueClicks ?? 0)
    : 0;

  // 링크별 클릭수 차트 데이터 (상위 8개)
  const linkBarData = useMemo<LinkBarDatum[]>(
    () =>
      activeSortedLinks.slice(0, 8).map((link) => ({
        id: link.id,
        name: truncateLabel(link.title, 12),
        fullTitle: link.title,
        href: link.href,
        emailAddress: link.emailAddress,
        clicks:
          metricTab === "total"
            ? getLinkClicks(link)
            : (link.uniqueClicks ?? 0),
        uniqueClicks: link.uniqueClicks ?? 0,
      })),
    [activeSortedLinks, metricTab],
  );

  const isDark = myProfile.themePreset === "dark";
  const accent = ACCENT_PRESETS[myProfile.accentColor] ?? ACCENT_PRESETS.blue;
  const accentColorValue = isDark ? accent.dark : accent.light;
  const accentWeakColorValue = isDark ? accent.weakDark : accent.weakLight;
  const compKey = COMPLEMENTARY_ACCENT_MAP[myProfile.accentColor] ?? "orange";
  const compAccent = ACCENT_PRESETS[compKey] ?? ACCENT_PRESETS.orange;
  const complementaryColorValue = isDark ? compAccent.dark : compAccent.light;

  const dailyChartConfig = useMemo<ChartConfig>(
    () => ({
      totalClicks: {
        label: "전체 클릭",
        color: accentColorValue,
      },
      uniqueClicks: {
        label: "고유 클릭",
        color: complementaryColorValue,
      },
    }),
    [accentColorValue, complementaryColorValue],
  );

  const linkBarChartConfig = useMemo<ChartConfig>(
    () => ({
      clicks: {
        label: metricTab === "total" ? "총 클릭수" : "고유 클릭수",
        color: accentColorValue,
      },
    }),
    [accentColorValue, metricTab],
  );

  // 카테고리별 클릭 비중 차트 데이터 (1위: 시그니처 컬러, 2위~: 고정 순서 팔레트)
  const categoryPieData = useMemo(() => {
    const grouped = new Map<
      string,
      { clicks: number; links: StoredLinkItem[] }
    >();
    for (const link of activeSortedLinks) {
      const clicks =
        metricTab === "total" ? getLinkClicks(link) : (link.uniqueClicks ?? 0);
      const label = categoryMetaMap.get(link.category)?.name ?? link.category;
      const entry = grouped.get(label) ?? { clicks: 0, links: [] };
      entry.clicks += clicks;
      entry.links.push(link);
      grouped.set(label, entry);
    }

    const secondaryPalette = CATEGORY_SECONDARY_ORDER.filter(
      (key) => key !== myProfile.accentColor,
    ).map((key) =>
      isDark ? ACCENT_PRESETS[key].dark : ACCENT_PRESETS[key].light,
    );

    return Array.from(grouped.entries())
      .map(([name, entry]) => ({
        name,
        clicks: entry.clicks,
        links: entry.links,
      }))
      .filter((item) => item.clicks > 0)
      .sort((a, b) => b.clicks - a.clicks)
      .map((item, index) => ({
        key: `cat_${index}`,
        name: item.name,
        clicks: item.clicks,
        links: item.links,
        fill:
          index === 0
            ? accentColorValue
            : secondaryPalette[(index - 1) % secondaryPalette.length],
      }));
  }, [
    activeSortedLinks,
    metricTab,
    categoryMetaMap,
    myProfile.accentColor,
    isDark,
    accentColorValue,
  ]);

  const categoryPieConfig = useMemo<ChartConfig>(() => {
    const config: ChartConfig = {
      clicks: { label: "클릭수" },
    };
    categoryPieData.forEach((item) => {
      config[item.key] = {
        label: item.name,
        color: item.fill,
      };
    });
    return config;
  }, [categoryPieData]);

  const handleSignOut = async () => {
    await signOutUser();
    toast.success("로그아웃되었어요.");
    router.replace("/");
  };

  const myDisplayName = myProfile.displayName || DEFAULT_DISPLAY_NAME;
  const myPublicPath = `/${encodeURIComponent(myDisplayName)}`;

  const handleToggleTheme = () => {
    if (!user) return;
    const nextIsDark = !isDark;
    const nextTheme = nextIsDark ? "dark" : "light";
    const nextAccentColor = nextIsDark ? accent.dark : accent.light;
    const nextAccentWeakColor = nextIsDark ? accent.weakDark : accent.weakLight;

    runSmoothThemeTransition(() => {
      applyThemeTokensToRoot(nextIsDark, nextAccentColor, nextAccentWeakColor);
      updateProfileInStorage(user.uid, {
        themePreset: nextTheme,
      });
    });
  };

  const handleCopyProfileUrl = async () => {
    const shareUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}${myPublicPath}`
        : myPublicPath;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("프로필 링크를 클립보드에 복사했어요");
    } catch {
      toast.error("링크를 복사하지 못했어요. 주소창에서 복사해 주세요");
    }
  };

  const handleSelectAccent = (nextAccent: AccentPreset) => {
    if (!user) return;
    updateProfileInStorage(user.uid, {
      accentColor: nextAccent,
    });
  };

  // 인증 확인 중이거나 비로그인 상태일 때 로딩 화면 표시
  if (isAuthLoading || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--grey-background)] px-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <Loader2
            className="size-7 animate-spin text-[var(--primary)]"
            aria-hidden="true"
          />
          <p className="text-[14px] font-medium text-[var(--grey-600)]">
            통계 대시보드를 불러오는 중이에요...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[var(--grey-background)] text-[var(--grey-900)]">
      {/* TopAppBar (56px) - 루트 페이지 헤더와 동일한 디자인 */}
      <header className="sticky top-0 z-30 border-b border-[var(--grey-200)] bg-[color-mix(in_oklch,var(--white)_88%,transparent)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1040px] items-center justify-between gap-1.5 px-3 sm:gap-2 sm:px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/"
              className="shrink-0 text-[15px] font-bold tracking-[-0.02em] text-[var(--grey-900)] transition-opacity hover:opacity-80 sm:text-[18px]"
              aria-label="MyLink 홈으로 이동"
            >
              MyLink
            </Link>

            <span className="h-3.5 w-px shrink-0 bg-[var(--grey-200)] sm:h-4" aria-hidden="true" />

            <div className="inline-flex min-w-0 items-center gap-1 rounded-full bg-[var(--grey-100)] px-2 py-0.5 sm:gap-1.5 sm:px-2.5 sm:py-1">
              <BarChart3
                className="size-3 shrink-0 text-[var(--mylink-accent,var(--blue-500))] sm:size-3.5"
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <h1 className="truncate text-[11px] font-semibold tracking-[-0.01em] text-[var(--grey-800)] sm:text-[14px]">
                클릭 통계
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleToggleTheme}
              aria-label={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              title={isDark ? "라이트 모드로 전환" : "다크 모드로 전환"}
              className="relative size-8 shrink-0 rounded-full border-[var(--grey-200)] bg-[var(--white)] text-[var(--grey-700)] hover:bg-[var(--grey-100)] sm:size-9"
            >
              <Sun
                className={`size-[17px] transition-[opacity,transform] duration-200 ease-[var(--ease)] ${
                  isDark ? "scale-100 rotate-0 opacity-100" : "scale-75 -rotate-45 opacity-0"
                }`}
                strokeWidth={1.8}
                aria-hidden="true"
              />
              <Moon
                className={`absolute size-[17px] transition-[opacity,transform] duration-200 ease-[var(--ease)] ${
                  isDark ? "scale-75 rotate-45 opacity-0" : "scale-100 rotate-0 opacity-100"
                }`}
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleCopyProfileUrl}
              className="h-8 shrink-0 gap-1 rounded-full border-[var(--grey-200)] bg-[var(--white)] px-2 text-[11px] font-semibold whitespace-nowrap text-[var(--grey-800)] hover:bg-[var(--grey-100)] sm:h-9 sm:gap-1.5 sm:px-3.5 sm:text-[13px]"
            >
              <Share2 className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span className="md:hidden">공유</span>
              <span className="hidden md:inline">URL 복사</span>
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                aria-label="프로필 메뉴 열기"
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--grey-200)] bg-[var(--white)] px-1.5 text-[12px] font-semibold whitespace-nowrap text-[var(--grey-700)] transition-colors duration-[120ms] outline-none hover:bg-[var(--grey-100)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 sm:h-9 sm:gap-1.5 sm:px-3 sm:text-[13px]"
              >
                {headerAvatarSrc ? (
                  <Image
                    src={headerAvatarSrc}
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    referrerPolicy="no-referrer"
                    onError={() => setFailedHeaderAvatarUrl(headerAvatarSrc)}
                    className="size-5 shrink-0 rounded-full border border-[var(--grey-200)] bg-[var(--grey-100)] object-cover"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[var(--mylink-accent)]"
                    style={{ backgroundColor: "var(--mylink-accent-weak)" }}
                  >
                    {myProfile.avatarInitials.slice(0, 1)}
                  </span>
                )}
                <span className="hidden max-w-[84px] truncate md:inline">
                  {myProfile.nickname}
                </span>
                <ChevronDown
                  className="size-3.5 shrink-0 text-[var(--grey-500)]"
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <p className="truncate text-[14px] font-semibold text-[var(--grey-900)]">
                    {myProfile.nickname}
                  </p>
                  <p className="mt-0.5 truncate text-[12px] text-[var(--grey-500)]">
                    {myProfile.email || `@${myDisplayName}`}
                  </p>
                </DropdownMenuLabel>

                <DropdownMenuSeparator />

                <DropdownMenuLinkItem render={<Link href="/" />}>
                  <Pencil
                    className="size-4 shrink-0 text-[var(--grey-500)]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span>내 페이지 수정하기</span>
                </DropdownMenuLinkItem>

                <DropdownMenuLinkItem render={<Link href={myPublicPath} />}>
                  <ExternalLink
                    className="size-4 shrink-0 text-[var(--grey-500)]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span>공개 페이지 미리보기</span>
                </DropdownMenuLinkItem>

                <DropdownMenuLinkItem render={<Link href="/stats" />}>
                  <BarChart3
                    className="size-4 shrink-0 text-[var(--grey-500)]"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span>클릭 통계</span>
                </DropdownMenuLinkItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                  <LogOut
                    className="size-4 shrink-0"
                    strokeWidth={1.9}
                    aria-hidden="true"
                  />
                  <span>로그아웃</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-3 py-6 sm:px-4 sm:py-8 md:px-6">
        {/* 상단 KPI 요약 카드 4종 */}
        <section
          aria-label="주요 통계 요약"
          className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4"
        >
          <Card size="sm" className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between text-[13px] font-medium text-[var(--grey-600)]">
                <span>총 클릭수 (전체 합산)</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                  <MousePointerClick className="size-3.5" aria-hidden="true" />
                </span>
              </CardDescription>
              <CardTitle className="text-[28px] font-bold tracking-tight tabular-nums text-[var(--grey-900)]">
                {totalClicks.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-[12px] text-[var(--grey-500)]">
              등록된 모든 링크의 누적 클릭 합계
            </CardContent>
          </Card>

          <Card size="sm" className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between text-[13px] font-medium text-[var(--grey-600)]">
                <span>고유 클릭수</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                  <Users className="size-3.5" aria-hidden="true" />
                </span>
              </CardDescription>
              <CardTitle className="text-[28px] font-bold tracking-tight tabular-nums text-[var(--grey-900)]">
                {totalUniqueClicks.toLocaleString()}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-[12px] text-[var(--grey-500)]">
              24시간 기준 중복 제외 방문자 클릭
            </CardContent>
          </Card>

          <Card size="sm" className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between text-[13px] font-medium text-[var(--grey-600)]">
                <span>활성 링크</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                  <Link2 className="size-3.5" aria-hidden="true" />
                </span>
              </CardDescription>
              <CardTitle className="text-[28px] font-bold tracking-tight tabular-nums text-[var(--grey-900)]">
                {activeLinksCount}
                <span className="ml-1 text-[15px] font-medium text-[var(--grey-500)]">
                  / {myLinks.length}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-[12px] text-[var(--grey-500)]">
              공개 페이지에 노출 중인 링크 수
            </CardContent>
          </Card>

          <Card size="sm" className="rounded-3xl border-0 shadow-[var(--shadow-1)]">
            <CardHeader className="pb-1">
              <CardDescription className="flex items-center justify-between text-[13px] font-medium text-[var(--grey-600)]">
                <span>최다 클릭 링크</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-[var(--mylink-accent-weak,var(--blue-50))] text-[var(--mylink-accent,var(--blue-500))]">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                </span>
              </CardDescription>
              <CardTitle className="flex items-center gap-2 truncate text-[18px] font-bold tracking-tight text-[var(--grey-900)]">
                {topLink && topLinkClicks > 0 && (
                  <SiteLogo
                    href={topLink.href}
                    emailAddress={topLink.emailAddress}
                    title={topLink.title}
                    className="size-4.5 shrink-0"
                  />
                )}
                <span className="truncate">
                  {topLink && topLinkClicks > 0 ? topLink.title : "아직 없음"}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 text-[12px] text-[var(--grey-500)]">
              {topLink && topLinkClicks > 0
                ? `${topLinkClicks.toLocaleString()}회 클릭 (${totalClicks > 0 ? Math.round((topLinkClicks / totalClicks) * 100) : 0}%)`
                : "첫 클릭이 발생하면 표시돼요"}
            </CardContent>
          </Card>
        </section>

        {/* 차트 1: 일별 클릭 추이 (AreaChart) */}
        <Card className="overflow-visible rounded-3xl border-0 shadow-[var(--shadow-1)]">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-[17px] font-bold">
                <TrendingUp
                  className="size-4 text-[var(--mylink-accent,var(--blue-500))]"
                  aria-hidden="true"
                />
                일별 클릭 추이
              </CardTitle>
              <CardDescription className="mt-1 text-[13px] text-[var(--grey-500)]">
                최근 {dateRange}일 동안 총{" "}
                <span className="font-semibold text-[var(--grey-800)]">
                  {periodTotalClicks.toLocaleString()}회
                </span>{" "}
                클릭되었어요.
              </CardDescription>
            </div>

            <div
              role="tablist"
              aria-label="일별 통계 기간 선택"
              className="inline-flex self-start rounded-full bg-[var(--grey-100)] p-1 sm:self-auto"
            >
              {([7, 30] as const).map((days) => {
                const selected = dateRange === days;
                return (
                  <button
                    key={days}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setDateRange(days)}
                    className={`cursor-pointer rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition-all duration-150 ${
                      selected
                        ? "bg-[var(--white)] text-[var(--grey-900)] shadow-xs"
                        : "text-[var(--grey-600)] hover:text-[var(--grey-900)]"
                    }`}
                  >
                    최근 {days}일
                  </button>
                );
              })}
            </div>
          </CardHeader>

          <CardContent>
            {dailyError ? (
              <div className="flex h-[240px] items-center justify-center rounded-2xl bg-[var(--grey-50)] px-4 text-center text-[13px] text-[var(--red-500)]">
                {dailyError}
              </div>
            ) : isDailyLoading && dailyChartData.length === 0 ? (
              <div className="flex h-[240px] items-center justify-center rounded-2xl bg-[var(--grey-50)]">
                <Loader2
                  className="size-5 animate-spin text-[var(--primary)]"
                  aria-hidden="true"
                />
              </div>
            ) : (
              <>
                <ChartContainer
                  config={dailyChartConfig}
                  className="h-[240px] w-full"
                >
                  <AreaChart
                    data={dailyChartData}
                    margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="fillTotalClicks"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-totalClicks)"
                          stopOpacity={0.32}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-totalClicks)"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                      <linearGradient
                        id="fillUniqueClicks"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="var(--color-uniqueClicks)"
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor="var(--color-uniqueClicks)"
                          stopOpacity={0.02}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} strokeDasharray="3 3" />
                    <XAxis
                      dataKey="shortDate"
                      tickLine={false}
                      axisLine={false}
                      tickMargin={8}
                      interval={dateRange === 30 ? 4 : 0}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                      width={36}
                    />
                    <ChartTooltip
                      isAnimationActive={false}
                      position={{ y: -8 }}
                      allowEscapeViewBox={{ x: true, y: true }}
                      wrapperStyle={{ zIndex: 50, pointerEvents: "none" }}
                      cursor={{
                        stroke: "var(--grey-300)",
                        strokeWidth: 1,
                        strokeDasharray: "3 3",
                      }}
                      content={
                        <ChartTooltipContent
                          className="rounded-xl border-[var(--grey-200)] bg-[var(--white)]/95 px-3 py-2 shadow-[var(--shadow-2)] backdrop-blur-xs"
                          labelFormatter={(_, payload) => {
                            const rawDate = payload?.[0]?.payload?.date;
                            return typeof rawDate === "string"
                              ? rawDate
                              : "";
                          }}
                        />
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="totalClicks"
                      stroke="var(--color-totalClicks)"
                      strokeWidth={2.2}
                      fill="url(#fillTotalClicks)"
                    />
                    <Area
                      type="monotone"
                      dataKey="uniqueClicks"
                      stroke="var(--color-uniqueClicks)"
                      strokeWidth={2}
                      fill="url(#fillUniqueClicks)"
                    />
                    <ChartLegend content={<ChartLegendContent />} />
                  </AreaChart>
                </ChartContainer>

                {periodTotalClicks === 0 && (
                  <p className="mt-3 text-center text-[12px] text-[var(--grey-500)]">
                    아직 최근 {dateRange}일 동안 기록된 일별 클릭 데이터가 없어요. 링크가 클릭되면 날짜별 추이가 자동으로 쌓여요.
                  </p>
                )}
              </>
            )}
          </CardContent>
        </Card>

        {/* 총 클릭 수 / 고유 클릭 수 전환 탭 */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-start sm:gap-3">
          <div
            role="tablist"
            aria-label="클릭 지표 기준 선택"
            className="inline-flex self-start rounded-full border border-[var(--grey-200)] bg-[var(--white)] p-1 shadow-[var(--shadow-1)] sm:self-auto"
          >
            {(
              [
                { id: "total", label: "총 클릭 수", icon: MousePointerClick },
                { id: "unique", label: "고유 클릭 수", icon: Users },
              ] as const
            ).map((tab) => {
              const selected = metricTab === tab.id;
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setMetricTab(tab.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all duration-200 ${
                    selected
                      ? "text-white shadow-xs"
                      : "text-[var(--grey-700)] hover:bg-[var(--grey-100)] hover:text-[var(--grey-900)]"
                  }`}
                  style={
                    selected ? { backgroundColor: accentColorValue } : undefined
                  }
                >
                  <TabIcon className="size-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <p
            key={`desc-${metricTab}`}
            className="text-[12px] font-medium text-[var(--grey-600)] animate-in fade-in-0 duration-150"
          >
            {metricTab === "total"
              ? "방문자 중복을 포함한 전체 누적 클릭 기준으로 표시해요."
              : "24시간 기준 중복 제외 방문자 클릭 기준으로 표시해요."}
          </p>
        </div>

        <div
          key={metricTab}
          className="flex flex-col gap-5 animate-in fade-in-0 slide-in-from-bottom-1 duration-200 ease-[var(--ease-out)]"
        >
        {/* 차트 2 & 3: 링크별 클릭수 (BarChart) + 카테고리별 클릭 비중 (PieChart) */}
        <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* 링크별 클릭수 막대 차트 */}
          <Card className="overflow-visible rounded-3xl border-0 shadow-[var(--shadow-1)]">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-[17px] font-bold">
                <BarChart3
                  className="size-4 text-[var(--mylink-accent,var(--blue-500))]"
                  aria-hidden="true"
                />
                {metricTab === "total"
                  ? "링크별 총 클릭 수"
                  : "링크별 고유 클릭 수"}
              </CardTitle>
              <CardDescription className="text-[13px] text-[var(--grey-500)]">
                {metricTab === "total"
                  ? "상위 링크(최대 8개)의 총 클릭수를 비교해요."
                  : "상위 링크(최대 8개)의 고유 클릭수를 비교해요."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {linkBarData.length === 0 || activeTotalClicks === 0 ? (
                <div className="flex h-[240px] flex-col items-center justify-center rounded-2xl bg-[var(--grey-50)] px-4 text-center">
                  <MousePointerClick
                    className="mb-2 size-6 text-[var(--grey-400)]"
                    aria-hidden="true"
                  />
                  <p className="text-[13px] font-medium text-[var(--grey-600)]">
                    아직 집계된 링크 클릭이 없어요.
                  </p>
                </div>
              ) : (
                <ChartContainer
                  config={linkBarChartConfig}
                  className="h-[260px] w-full"
                >
                  <BarChart
                    data={linkBarData}
                    layout="vertical"
                    margin={{ top: 4, right: 44, left: 4, bottom: 4 }}
                  >
                    <CartesianGrid horizontal={false} strokeDasharray="3 3" />
                    <XAxis
                      type="number"
                      tickLine={false}
                      axisLine={false}
                      allowDecimals={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      width={136}
                      tick={(tickProps) => (
                        <LinkBarYAxisTick
                          x={tickProps.x}
                          y={tickProps.y}
                          payload={tickProps.payload}
                          data={linkBarData}
                        />
                      )}
                    />
                    <ChartTooltip
                      isAnimationActive={false}
                      position={{ x: 140 }}
                      allowEscapeViewBox={{ x: true, y: true }}
                      wrapperStyle={{ zIndex: 50, pointerEvents: "none" }}
                      cursor={{ fill: "var(--grey-100)", opacity: 0.45 }}
                      content={
                        <ChartTooltipContent
                          hideIndicator
                          className="rounded-xl border-[var(--grey-200)] bg-[var(--white)]/95 px-3 py-2 shadow-[var(--shadow-2)] backdrop-blur-xs"
                          labelFormatter={(_, payload) => {
                            const full = payload?.[0]?.payload?.fullTitle;
                            return typeof full === "string" ? full : "";
                          }}
                        />
                      }
                    />
                    <Bar
                      dataKey="clicks"
                      fill="var(--color-clicks)"
                      radius={[0, 6, 6, 0]}
                      barSize={20}
                      isAnimationActive={false}
                    >
                      <LabelList
                        dataKey="clicks"
                        position="right"
                        formatter={(val: unknown) =>
                          `${Number(val ?? 0).toLocaleString()}회`
                        }
                        className="fill-[var(--grey-600)] text-[11px] font-semibold"
                      />
                    </Bar>
                  </BarChart>
                </ChartContainer>
              )}
            </CardContent>
          </Card>

          {/* 카테고리별 클릭 비중 도넛 차트 */}
          <CategoryPieCard
            title={
              metricTab === "total"
                ? "카테고리별 총 클릭 수 비중"
                : "카테고리별 고유 클릭 수 비중"
            }
            description={
              metricTab === "total"
                ? "카테고리별 총 클릭 분포를 한눈에 확인해요."
                : "카테고리별 고유 클릭 분포를 한눈에 확인해요."
            }
            data={categoryPieData}
            config={categoryPieConfig}
            totalClicks={activeTotalClicks}
          />
        </section>

        {/* 선택된 탭 기준 전체 링크 상세 순위 (1열) */}
        <section aria-label="전체 링크 상세 순위">
          <LinkRankingCard
            title={
              metricTab === "total" ? "총 클릭 수 순위" : "고유 클릭 수 순위"
            }
            description={
              metricTab === "total"
                ? "방문자 중복을 포함한 전체 누적 클릭수 기준이에요."
                : "24시간 기준 중복 제외 방문자 클릭수 기준이에요."
            }
            icon={
              metricTab === "total" ? (
                <MousePointerClick
                  className="size-4"
                  style={{ color: accentColorValue }}
                  aria-hidden="true"
                />
              ) : (
                <Users
                  className="size-4"
                  style={{ color: accentColorValue }}
                  aria-hidden="true"
                />
              )
            }
            links={activeSortedLinks}
            getValue={(link) =>
              metricTab === "total"
                ? getLinkClicks(link)
                : (link.uniqueClicks ?? 0)
            }
            totalValue={activeTotalClicks}
            topValue={activeTopClicks}
            categoryMetaMap={categoryMetaMap}
            accentColor={accentColorValue}
            accentWeakColor={accentWeakColorValue}
          />
        </section>
        </div>

        <footer className="mt-6 flex flex-col items-center gap-3 pb-6 text-center">
          <div
            className="flex flex-wrap items-center justify-center gap-2"
            role="group"
            aria-label="포인트 컬러 선택"
          >
            {(Object.keys(ACCENT_PRESETS) as AccentPreset[]).map((key) => {
              const preset = ACCENT_PRESETS[key];
              const isSelected = myProfile.accentColor === key;
              return (
                <Button
                  key={key}
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => handleSelectAccent(key)}
                  aria-label={`${preset.label} 포인트 컬러`}
                  aria-pressed={isSelected}
                  title={preset.label}
                  className={`size-5 rounded-full p-0 transition-transform duration-[120ms] ${
                    isSelected
                      ? "scale-110 ring-2 ring-[var(--grey-900)] ring-offset-2 ring-offset-[var(--grey-background)]"
                      : "opacity-80 hover:opacity-100"
                  }`}
                  style={{
                    backgroundColor: isDark ? preset.dark : preset.light,
                  }}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-[12px] text-[var(--grey-500)]">
            <span>© 2026 MyLink · @{myDisplayName}</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
