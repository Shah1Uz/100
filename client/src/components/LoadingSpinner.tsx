interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-5 h-5 border-3',
    lg: 'w-8 h-8 border-4'
  };

  return (
    <div 
      className={`spinner ${sizeClasses[size]} ${className}`}
      data-testid="loading-spinner"
    />
  );
}
