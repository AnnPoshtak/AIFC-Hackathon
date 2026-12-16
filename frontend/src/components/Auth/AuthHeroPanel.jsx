import { AUTH_CONTENT } from './constants';

export const AuthHeroPanel = () => (
  <aside className="relative hidden p-5 lg:col-span-6 lg:flex lg:items-center">
    <div className="relative h-[calc(100vh-2.5rem)] max-h-[780px] w-full overflow-hidden rounded-[2rem] border border-border/80 bg-surface shadow-sm">
      <img
        src={AUTH_CONTENT.HERO_IMAGE_URL}
        alt="CityQuest"
        className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/20 to-transparent" />

      <div className="absolute inset-x-0 bottom-0 p-12 text-white">
        <span className="inline-block rounded-full bg-white/15 px-3.5 py-1 text-xs font-medium backdrop-blur-md">
          {AUTH_CONTENT.BADGE_TEXT}
        </span>
        <h2 className="mt-4 max-w-md text-3xl font-bold leading-tight tracking-tight">
          {AUTH_CONTENT.HERO_TITLE}
        </h2>
        <p className="mt-2.5 max-w-md text-sm leading-relaxed text-white/80">
          {AUTH_CONTENT.HERO_SUBTITLE}
        </p>
      </div>
    </div>
  </aside>
);