import { useEffect, useRef, useState } from "react";

export interface FilterSection {
  key: string;
  label: string;
  activeCount: number;
  options: Array<{ value: string; label: string; pressed: boolean }>;
  onToggle: (value: string) => void;
}

export function FilterPanel({ sections }: { sections: FilterSection[] }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const totalActive = sections.reduce((sum, section) => sum + section.activeCount, 0);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="filter-menu" ref={rootRef}>
      <button
        type="button"
        className={totalActive > 0 ? "chip filter-trigger is-active" : "chip filter-trigger"}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        筛选
        {totalActive > 0 ? <span className="filter-count">{totalActive}</span> : null}
        <span className={open ? "menu-caret is-open" : "menu-caret"} aria-hidden="true" />
      </button>
      {open ? (
        <div className="filter-panel" role="group" aria-label="筛选">
          {sections.map((section) => {
            const isExpanded = expanded === section.key;
            return (
              <div key={section.key} className="filter-section">
                <button
                  type="button"
                  className="section-trigger"
                  aria-expanded={isExpanded}
                  onClick={() => setExpanded(isExpanded ? null : section.key)}
                >
                  <span className="section-label">
                    {section.label}
                    {section.activeCount > 0 ? (
                      <span className="filter-count">{section.activeCount}</span>
                    ) : null}
                  </span>
                  <span
                    className={isExpanded ? "menu-caret is-open" : "menu-caret"}
                    aria-hidden="true"
                  />
                </button>
                {isExpanded ? (
                  <div className="section-options" role="group" aria-label={`${section.label}筛选`}>
                    {section.options.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        className="menu-item"
                        aria-pressed={option.pressed}
                        onClick={() => section.onToggle(option.value)}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
