import React from 'react';

const colors = [
  'bg-blue-600 text-white',
  'bg-teal-600 text-white',
  'bg-indigo-600 text-white',
  'bg-emerald-600 text-white',
  'bg-cyan-700 text-white',
  'bg-sky-600 text-white',
  'bg-violet-600 text-white',
];

export const getInitials = (name = '') => {
  const cleanName = name.replace(/^Dr\.\s*/i, '').trim();
  const parts = cleanName.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const InitialsAvatar = ({ name = 'Doctor', className = 'w-full h-full text-xl font-bold' }) => {
  const initials = getInitials(name);
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colorIndex = Math.abs(hash) % colors.length;
  const colorClass = colors[colorIndex];

  return (
    <div
      className={`flex items-center justify-center select-none font-semibold uppercase tracking-wider rounded-lg ${colorClass} ${className}`}
      title={name}
    >
      <span>{initials}</span>
    </div>
  );
};

export default InitialsAvatar;
