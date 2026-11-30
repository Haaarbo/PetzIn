export default function Button({ variant = 'primary', pending = false, className = '', children, ...props }) {
  return (
    <button
      type="button"
      {...props}
      className={`btn btn--${variant} ${className}`.trim()}
      disabled={pending || props.disabled}
    >
      {children}
    </button>
  );
}
