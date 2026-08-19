export function TopNavBar() {
  return (
    <header className="fixed top-0 z-50 w-full border-b border-outline-variant/30 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-container-max items-center gap-3 px-margin-mobile md:px-margin-desktop">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-secondary text-sm font-bold text-white">
          ✦
        </span>
        <span className="font-headline-md text-headline-md font-bold tracking-tight text-on-background">
          AI Builder
        </span>
      </div>
    </header>
  );
}
