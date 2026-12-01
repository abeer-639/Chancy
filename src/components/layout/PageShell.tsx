import { Reveal } from "@/components/motion/Reveal";

interface PageShellProps {
  title: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function PageShell({ title, description, actions, children }: PageShellProps) {
  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
      <Reveal>
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-glow">{title}</h1>
            {description ? <p className="max-w-xl text-muted-foreground">{description}</p> : null}
          </div>
          {actions}
        </header>
      </Reveal>
      {children}
    </section>
  );
}
