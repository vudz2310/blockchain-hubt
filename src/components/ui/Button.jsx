const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  disabled = false,
  className = '',
  type = 'button',
  ...props 
}) => {
  const baseClasses = 'font-semibold py-2 px-4 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-accent-blue hover:bg-accent-blue/80 text-white',
    secondary: 'bg-bg-card hover:bg-bg-card/80 text-text-primary border border-text-secondary',
    danger: 'bg-accent-red hover:bg-accent-red/80 text-white',
    success: 'bg-accent-green hover:bg-accent-green/80 text-white',
    outline: 'border-2 border-accent-blue text-accent-blue hover:bg-accent-blue hover:text-white'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;

