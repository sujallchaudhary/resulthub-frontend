"use client";

export interface SegmentedOption<T extends string | number> {
    value: T;
    label: string;
}

export function Segmented<T extends string | number>({ label, options, value, onChange }: {
    /** Accessible name; render a visible label next to the control. */
    label: string;
    options: SegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div className="segmented" role="group" aria-label={label}>
            {options.map((o) => (
                <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
                    {o.label}
                </button>
            ))}
        </div>
    );
}
