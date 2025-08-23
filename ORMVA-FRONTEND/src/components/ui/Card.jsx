import React from 'react';

const Card = ({ children, className = '', ...props }) => {
  return (
    <div 
      className={`bg-white/80 backdrop-blur-sm shadow-nature border border-green-100 rounded-xl p-8 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;