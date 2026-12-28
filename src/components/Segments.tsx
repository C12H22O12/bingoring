export function Segments<T extends string>({ value, onChange, options }: { value: T; onChange: (value: T) => void; options: readonly T[] }) {
  return (
    <div className="mx-auto grid w-52 flex-none grid-cols-2 rounded-12 bg-fill-subtle p-1">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === value}
          onClick={() => onChange(option)}
          className="num min-h-11 rounded-8 text-ink-muted aria-pressed:bg-bg aria-pressed:font-bold aria-pressed:text-ink aria-pressed:shadow-float"
        >
          {option}
        </button>
      ))}
    </div>
  );
}
