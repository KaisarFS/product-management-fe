import clsx from 'clsx';

const variantClasses = {
  primary: 'bg-brand text-white hover:bg-brand-dark focus-visible:outline-brand',
  secondary:
    'bg-slate-100 text-slate-700 hover:bg-slate-200 focus-visible:outline-slate-400',
  outline:
    'border border-slate-300 bg-white text-slate-700 hover:border-brand hover:text-brand focus-visible:outline-brand',
  ghost: 'text-slate-600 hover:bg-slate-100 focus-visible:outline-brand',
};

const sizeClasses = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-3 text-base',
};

function Button({ variant = 'primary', size = 'md', className, children, ...props }) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2',
        'disabled:cursor-not-allowed disabled:opacity-60',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      type="button"
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
