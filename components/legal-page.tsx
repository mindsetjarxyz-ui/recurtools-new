export function LegalPage({
  title,
  updated,
  intro,
  sections,
  children,
}: {
  title: string
  updated?: string
  intro: string
  sections?: { heading: string; body: React.ReactNode }[]
  children?: React.ReactNode
}) {
  return (
    <article className="mx-auto flex max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
        {updated && <p className="text-sm text-muted-foreground">Last updated {updated}</p>}
        <p className="text-base leading-relaxed text-muted-foreground">{intro}</p>
      </header>
      {sections?.map((section) => (
        <section key={section.heading} className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">{section.heading}</h2>
          <div className="flex flex-col gap-3 text-sm leading-relaxed text-muted-foreground">{section.body}</div>
        </section>
      ))}
      {children}
    </article>
  )
}
