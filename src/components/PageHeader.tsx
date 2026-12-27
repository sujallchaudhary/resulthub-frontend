import type { ReactNode } from 'react';

/** Title + one-line description used at the top of every inner page. */
export function PageHeader({ title, description, actions, center = false }: {
    title: ReactNode;
    description?: ReactNode;
    actions?: ReactNode;
    center?: boolean;
}) {
    return (
        <header className={center ? 'text-center' : 'flex flex-wrap items-end justify-between gap-x-6 gap-y-3'}>
            <div className="min-w-0">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>
                    {title}
                </h1>
                {description && (
                    <p className={`text-sm mt-1.5 max-w-2xl leading-relaxed ${center ? 'mx-auto' : ''}`} style={{ color: 'var(--text-secondary)' }}>
                        {description}
                    </p>
                )}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
    );
}
