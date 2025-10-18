import clsx from 'clsx';

function TextField({
  label,
  error,
  description,
  className,
  multiline = false,
  required,
  ...props
}) {
  const Component = multiline ? 'textarea' : 'input';

  return (
    <label className={clsx('flex flex-col gap-1 text-sm text-slate-700', className)}>
      {label && (
        <span className="font-semibold">
          {label}
          {required ? <span className="ml-0.5 text-red-500">*</span> : null}
        </span>
      )}
      <Component
        className={clsx(
          'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/40',
          multiline && 'min-h-[120px] resize-y',
          error && 'border-red-400 focus:border-red-500 focus:ring-red-200'
        )}
        {...props}
      />
      {description && <span className="text-xs font-normal text-slate-500">{description}</span>}
      {error && <span className="text-xs font-semibold text-red-500">{error}</span>}
    </label>
  );
}

export default TextField;
