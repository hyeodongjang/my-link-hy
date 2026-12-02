import { Badge } from "@/components/ui/badge";
import { SocialIcon } from "@/components/SocialIcon";
import {
  isSafeHref,
  type ProfileData,
  type SocialLinkItem,
} from "@/lib/mylinkStorage";

interface ProfileHeaderProps {
  profile: ProfileData;
  socialLinks: SocialLinkItem[];
}

export function ProfileHeader({ profile, socialLinks }: ProfileHeaderProps) {
  return (
    <div className="flex flex-col items-center text-center">
      <div
        className="flex size-[88px] items-center justify-center rounded-full text-[26px] font-bold tracking-[-0.02em] text-[var(--mylink-accent)] md:size-[96px]"
        style={{ backgroundColor: "var(--mylink-accent-weak)" }}
        aria-hidden="true"
      >
        {profile.avatarInitials}
      </div>

      <h1 className="mt-4 text-[24px] font-bold leading-[1.3] tracking-[-0.02em] text-[var(--grey-900)]">
        {profile.nickname}
      </h1>

      <Badge variant="default" size="lg" className="mt-1.5">
        @{profile.username}
      </Badge>

      <p className="mt-3 max-w-[380px] text-[15px] leading-[1.5] text-[var(--grey-600)]">
        {profile.bio}
      </p>

      {socialLinks.length > 0 && (
        <nav aria-label="소셜 미디어 링크" className="mt-5">
          <ul className="flex flex-wrap items-center justify-center gap-2.5 md:gap-3">
            {socialLinks.map((social) =>
              isSafeHref(social.url) ? (
                <li key={social.id}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label} 바로가기`}
                    title={social.label}
                    className="flex size-10 items-center justify-center rounded-full border border-[var(--grey-200)] bg-[var(--grey-50)] text-[var(--grey-700)] transition-colors duration-[120ms] hover:border-[var(--mylink-accent)] hover:text-[var(--mylink-accent)]"
                  >
                    <SocialIcon platform={social.platform} />
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </nav>
      )}
    </div>
  );
}
