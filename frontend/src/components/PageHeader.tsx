import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
}

export default function PageHeader({ title, subtitle, actions }: PageHeaderProps) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
<<<<<<< HEAD
        <h1 className="font-heading text-[1.75rem] leading-tight font-black tracking-tight text-text sm:text-[2rem]">
          {title}
        </h1>
        {subtitle ? <p className="mt-1.5 text-sm text-text-muted sm:text-[0.95rem]">{subtitle}</p> : null}
=======
        <h1 className="font-heading text-3xl font-bold leading-tight text-text sm:text-[2.1rem]">{title}</h1>
        {subtitle ? <p className="mt-2 text-base text-text-muted">{subtitle}</p> : null}
>>>>>>> 42427c313602b808b379869e5bb389d7e08c62de
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}
