import React, { useState } from 'react';
import InitialsAvatar from './InitialsAvatar';

const DoctorImage = ({ src, name = 'Doctor', alt = 'Doctor Profile', className = 'w-full h-full object-cover' }) => {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return <InitialsAvatar name={name} className={className} />;
  }

  // Handle backend upload path or local doctor public image
  const resolvedSrc = src.startsWith('http')
    ? src
    : src.startsWith('doc_')
    ? `http://localhost:4000/uploads/doctors/${src}`
    : `http://localhost:4000/uploads/doctors/${src}`;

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
