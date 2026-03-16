const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`bg-bg-card rounded-lg p-6 border border-text-secondary/20 shadow-lg ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

