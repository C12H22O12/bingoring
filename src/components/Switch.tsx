export const Switch = ({ label, checked, onChange }: { label: string; checked: boolean; onChange: (on: boolean) => void }) => (
  <button type="button" role="switch" aria-label={label} aria-checked={checked} onClick={() => onChange(!checked)} className="group grid h-11 w-13 flex-none place-items-center">
    <span className="flex h-8 w-13 items-center rounded-full bg-line-strong p-1 transition-colors duration-150 group-aria-checked:bg-fill motion-reduce:transition-none">
      <span className="size-6 rounded-full bg-bg shadow-float transition-transform duration-150 group-aria-checked:translate-x-5 motion-reduce:transition-none" />
    </span>
  </button>
);
