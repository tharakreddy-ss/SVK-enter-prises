type Props = {
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
};

export function MarketingPageHero({ title, description, children }: Props) {
  return (
    <section className="relative overflow-hidden border-b border-primary/15 bg-gradient-to-br from-card via-primary/[0.06] to-card">
      <div
        className="pointer-events-none absolute inset-0 opacity-90"
        style={{
          backgroundImage:
            "radial-gradient(700px 280px at 8% -20%, rgba(15,118,110,0.16), transparent 55%), radial-gradient(520px 240px at 92% 0%, rgba(15,118,110,0.08), transparent 50%)",
        }}
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <h1 className="font-display text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          {title}
        </h1>
        <div className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          {description}
        </div>
        {children ? <div className="mt-6">{children}</div> : null}
      </div>
    </section>
  );
}
