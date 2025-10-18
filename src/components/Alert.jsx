import clsx from 'clsx';

const variantStyles = {
  info: 'border border-blue-100 bg-blue-50 text-blue-700',
  success: 'border border-emerald-100 bg-emerald-50 text-emerald-700',
  warning: 'border border-amber-100 bg-amber-50 text-amber-700',
  error: 'border border-red-200 bg-red-50 text-red-700',
};

function Alert({ title, children, variant = 'info', className }) {
  return (
    <div className={clsx('rounded-xl px-4 py-3 text-sm', variantStyles[variant], className)}>
      {title && <p className="font-semibold">{title}</p>}
      {children && <p className="mt-1 text-sm">{children}</p>}
    </div>
  );
}

export default Alert;
