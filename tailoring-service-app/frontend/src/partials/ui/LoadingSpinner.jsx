const LoadingSpinner = ({ 
  size = 'md', 
  className = '', 
  color = 'blue',
  ...props 
}) => {
  const baseClasses = 'animate-spin rounded-full border-2 border-solid border-current border-r-transparent';
  
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-8 w-8',
    xl: 'h-12 w-12'
  };
  
  const colors = {
    blue: 'text-blue-600',
    gray: 'text-gray-400',
    white: 'text-white',
    red: 'text-red-600',
    green: 'text-green-600'
  };
  
  const classes = `${baseClasses} ${sizes[size]} ${colors[color]} ${className}`;
  
  return (
    <div
      role="status"
      aria-label="Loading"
      className={classes}
      {...props}
    >
      <span className="sr-only">Loading...</span>
    </div>
  );
};

export default LoadingSpinner;