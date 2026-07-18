const variants = {
  primary: 'bg-herb-600 text-white hover:bg-herb-700',
  outline: 'border border-herb-300 text-herb-700 hover:bg-herb-50',
  danger: 'bg-terracotta-500 text-white hover:bg-terracotta-600',
  ghost: 'text-herb-700 hover:bg-herb-50',
};

export default function Button({ as: Comp = 'button', variant = 'primary', className = '', children, ...props }) {
  return (
    <Comp
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </Comp>
  );
}
