import './Button.css';

export default function Button({
  variant = 'primary', // 'primary' | 'ghost' | 'danger'
  size = 'md',         // 'md' | 'sm'
  loading = false,
  fullWidth = false,
  type = 'button',
  disabled,
  children,
  ...rest
}) {
  const cls = ['btn', `btn--${variant}`, `btn--${size}`, fullWidth && 'btn--full']
    .filter(Boolean)
    .join(' ');
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading} {...rest}>
      {loading ? 'Please wait…' : children}
    </button>
  );
}
