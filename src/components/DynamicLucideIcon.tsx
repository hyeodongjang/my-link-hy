"use client";

import { memo, useEffect, useState, type ComponentType } from "react";
import { Compass, Layers, Link as LinkIcon, Mail, type LucideProps } from "lucide-react";
import { SocialIcon } from "@/components/SocialIcon";
import {
  isValidLucideIconName,
  loadLucideIconCatalog,
  type LucideIconName,
} from "@/lib/lucideIcons";

type IconComponent = ComponentType<LucideProps>;

const iconModuleCache = new Map<string, IconComponent>();
const iconPromiseCache = new Map<string, Promise<IconComponent | null>>();

function loadLucideIcon(name: LucideIconName): Promise<IconComponent | null> {
  const cached = iconModuleCache.get(name);
  if (cached) {
    return Promise.resolve(cached);
  }
  const pending = iconPromiseCache.get(name);
  if (pending) {
    return pending;
  }

  const promise = loadLucideIconCatalog()
    .then(({ importers }) => {
      const importer = importers[name];
      if (!importer) return null;
      return importer().then((mod) => {
        const Icon = mod.default as IconComponent;
        iconModuleCache.set(name, Icon);
        return Icon;
      });
    })
    .catch(() => null)
    .finally(() => {
      iconPromiseCache.delete(name);
    });

  iconPromiseCache.set(name, promise);
  return promise;
}

interface DynamicLucideIconProps {
  name?: string;
  iconType?: string;
  className?: string;
  strokeWidth?: number;
}

/**
 * 기본 아이콘 타입(github, mail, compass, layers)과 임의의 lucide-react 아이콘 이름을
 * 모두 안전하게 렌더링하는 동적 아이콘 컴포넌트입니다.
 */
export const DynamicLucideIcon = memo(function DynamicLucideIcon({
  name,
  iconType,
  className = "size-4",
  strokeWidth = 1.8,
}: DynamicLucideIconProps) {
  const isBuiltInStatic =
    !name &&
    (iconType === "github" ||
      iconType === "mail" ||
      iconType === "compass" ||
      iconType === "layers");

  const resolvedName =
    !isBuiltInStatic && name && isValidLucideIconName(name)
      ? name
      : !isBuiltInStatic && iconType && isValidLucideIconName(iconType)
        ? iconType
        : null;

  const [LoadedIcon, setLoadedIcon] = useState<IconComponent | null>(() =>
    resolvedName ? (iconModuleCache.get(resolvedName) ?? null) : null,
  );

  useEffect(() => {
    let active = true;
    if (!resolvedName) {
      setLoadedIcon(null);
      return;
    }

    const cached = iconModuleCache.get(resolvedName);
    if (cached) {
      setLoadedIcon(() => cached);
      return;
    }

    void loadLucideIcon(resolvedName).then((icon) => {
      if (active && icon) {
        setLoadedIcon(() => icon);
      }
    });

    return () => {
      active = false;
    };
  }, [resolvedName]);

  if (!name && iconType === "github") {
    return <SocialIcon platform="github" className={className} />;
  }
  if (!name && iconType === "mail") {
    return <Mail className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  if (!name && iconType === "compass") {
    return <Compass className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
  if (!name && iconType === "layers") {
    return <Layers className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }

  if (LoadedIcon) {
    return <LoadedIcon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }

  return <LinkIcon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
});
