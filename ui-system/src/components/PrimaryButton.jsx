import React from 'react';

const PrimaryButton = ({ children, onClick, variant = 'primary', disabled = false, type = 'button' }) => {
  const variantStyles = {
    primary: 'bg-tech-primary text-white hover:bg-blue-600',
    success: 'bg-tech-success text-white hover:bg-emerald-600',
    warning: 'bg-tech-warning text-white hover:bg-amber-600',
    danger: 'bg-tech-danger text-white hover:bg-red-600',
  };

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`px-4 py-2.5 rounded-lg font-bold text-xs uppercase tracking-wider transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed ${
        variantStyles[variant] || variantStyles.primary
      }`}
    >
      {children}
    </button>
  );
};

export default PrimaryButton;
