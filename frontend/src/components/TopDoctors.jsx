import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import DoctorImage from './DoctorImage';

const TopDoctors = () => {
  const navigate = useNavigate();
  const { doctors, currencySymbol } = useContext(AppContext);

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-gray-900 md:mx-10">
      <h2 className="text-3xl font-bold tracking-tight text-center">Top Doctors to Book</h2>
      <p className="sm:w-1/3 text-center text-sm text-gray-500">
        Certified clinicians verified for clinical excellence and instant appointment scheduling.
      </p>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 pt-6 gap-y-8 px-3 sm:px-0">
        {doctors.slice(0, 10).map((item, index) => (
          <div
            key={index}
            onClick={() => {
              navigate(`/appointment/${item._id}`);
              window.scrollTo(0, 0);
            }}
            className="border border-gray-200/80 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-2 transition-all duration-300 bg-white hover:shadow-xl hover:shadow-gray-200/50 flex flex-col"
          >
            <div className="w-full h-48 bg-blue-50/60 overflow-hidden relative">
              <DoctorImage
                src={item.image}
                name={item.name}
                alt={item.name}
                className="w-full h-full object-cover object-top hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-sm">
                <span className={`w-2 h-2 rounded-full ${item.available ? 'bg-emerald-500' : 'bg-gray-400'}`}></span>
                <span className={item.available ? 'text-emerald-700' : 'text-gray-500'}>
                  {item.available ? 'Available' : 'Unavailable'}
                </span>
              </div>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wide">{item.speciality}</p>
                <h3 className="text-base font-bold text-gray-900 mt-1 line-clamp-1">{item.name}</h3>
                <p className="text-xs text-gray-500 mt-0.5">{item.degree}</p>
                {item.address && (
                  <p className="text-[11px] text-gray-500 mt-1.5 flex items-center gap-1 line-clamp-1" title={item.address.fullAddress || item.address.clinicName}>
                    <span className="text-primary text-xs">📍</span>
                    <span>{item.address.clinicName ? `${item.address.clinicName}, ${item.address.city}` : (item.address.fullAddress || '')}</span>
                  </p>
                )}
              </div>
              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500">Consultation fee:</span>
                <span className="font-bold text-gray-900 text-sm">
                  {currencySymbol}
                  {item.fees}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => {
          navigate('/doctors');
          window.scrollTo(0, 0);
        }}
        className="bg-blue-50 text-primary hover:bg-primary hover:text-white px-10 py-3 rounded-full font-semibold text-sm mt-8 transition-colors border border-blue-200 shadow-sm"
      >
        View all doctors
      </button>
    </div>
  );
};

export default TopDoctors;
