import React from 'react';
import { Link } from 'react-router-dom';

export const specialityData = [
  { speciality: 'General physician', icon: '🩺' },
  { speciality: 'Gynecologist', icon: '👩‍⚕️' },
  { speciality: 'Dermatologist', icon: '✨' },
  { speciality: 'Pediatricians', icon: '👶' },
  { speciality: 'Neurologist', icon: '🧠' },
  { speciality: 'Gastroenterologist', icon: '🔬' },
];

const SpecialityMenu = () => {
  return (
    <div id="speciality" className="flex flex-col items-center gap-4 py-16 text-gray-800">
      <h2 className="text-3xl font-bold tracking-tight text-center">Find by Speciality</h2>
      <p className="sm:w-1/2 text-center text-sm text-gray-500 leading-relaxed">
        Explore clinical specialists across key medical categories to connect with the right care provider for your health needs.
      </p>

      <div className="flex sm:justify-center gap-4 pt-6 w-full overflow-x-auto pb-4 px-2">
        {specialityData.map((item, index) => (
          <Link
            key={index}
            to={`/doctors/${item.speciality}`}
            onClick={() => window.scrollTo(0, 0)}
            className="flex flex-col items-center text-xs cursor-pointer flex-shrink-0 hover:-translate-y-2 transition-all duration-300 group"
          >
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-blue-50 group-hover:bg-primary border border-blue-100 flex items-center justify-center text-3xl transition-colors shadow-sm">
              <span className="transition-transform group-hover:scale-110">{item.icon}</span>
            </div>
            <p className="mt-2.5 font-medium text-gray-700 group-hover:text-primary text-center max-w-[80px]">
              {item.speciality}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default SpecialityMenu;
