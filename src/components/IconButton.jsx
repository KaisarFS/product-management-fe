import clsx from 'clsx';

const toneStyles = {
  neutral:
    'text-slate-500 hover:text-brand focus-visible:outline-brand focus-visible:outline-offset-2',
  danger:
    'text-red-500 hover:text-red-600 focus-visible:outline-red-500 focus-visible:outline-offset-2',
};

function IconButton({ label, tone = 'neutral', className, children, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        'inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm shadow-sm transition-all duration-200 ease-out',
        'hover:-translate-y-0.5 hover:shadow-md focus-visible:outline focus-visible:outline-2',
        'disabled:pointer-events-none disabled:opacity-50',
        toneStyles[tone] ?? toneStyles.neutral,
        tone === 'danger' ? 'hover:bg-red-50/70' : 'hover:bg-brand/5',
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export default IconButton;
