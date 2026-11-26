import React, { useState } from 'react';
import InitialsAvatar from './InitialsAvatar';

const DoctorImage = ({ src, name = 'Doctor', alt = 'Doctor Profile', className = 'w-full h-full object-cover' }) => {
  const [hasError, setHasError] = useState(false);

  // If image URL is missing or fails to load, render initials avatar
  if (!src || hasError) {
    return <InitialsAvatar name={name} className={className} />;
  }

  // Handle local path resolution
  const resolvedSrc = src.startsWith('http') || src.startsWith('/') ? src : `/doctors/${src}`;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => setHasError(true)}
      loading="lazy"
      className={className}
    />
  );
};

export default DoctorImage;
