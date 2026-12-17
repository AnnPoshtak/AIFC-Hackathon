import { AUTH_CONTENT } from './constants';

export const AuthMobileBanner = () => (
  <div className="relative mb-7 aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border/80 bg-surface shadow-xs lg:hidden">
    <img
      src={AUTH_CONTENT.HERO_IMAGE_URL}
      alt="CityQuest"
      className="h-full w-full object-cover object-center"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-foreground/50 via-transparent to-transparent" />
    <span className="absolute bottom-3 left-3 rounded-full bg-white/85 px-3 py-1 text-[11px] font-semibold text-foreground backdrop-blur-md">
      {AUTH_CONTENT.BADGE_TEXT}
    </span>
  </div>
);