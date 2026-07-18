const variants = {
  primary: 'bg-herb-600 text-white hover:bg-herb-700',
  secondary: 'bg-turmeric-400 text-herb-900 hover:bg-turmeric-500',
  outline: 'border border-herb-600 text-herb-700 hover:bg-herb-50',
  ghost: 'text-herb-700 hover:bg-herb-50',
  danger: 'bg-terracotta-500 text-white hover:bg-terracotta-600',
};

export default function Button({
  as: Comp = 'button',
  variant = 'primary',
  className = '',
  children,
  disabled,
  ...props
}) {
  return (
    <Comp
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </Comp>
  );
}
