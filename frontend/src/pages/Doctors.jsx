import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import DoctorImage from '../components/DoctorImage';
import { specialityData } from '../components/SpecialityMenu';

const Doctors = () => {
  const { speciality } = useParams();
  const navigate = useNavigate();
  const { doctors, currencySymbol } = useContext(AppContext);
  const [filterDoc, setFilterDoc] = useState([]);
  const [showFilter, setShowFilter] = useState(false);

  const applyFilter = () => {
    if (speciality) {
      setFilterDoc(doctors.filter((doc) => doc.speciality.toLowerCase() === speciality.toLowerCase()));
    } else {
      setFilterDoc(doctors);
    }
  };

  useEffect(() => {
    applyFilter();
  }, [doctors, speciality]);

  return (
    <div className="my-8">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          {speciality ? `${speciality} Specialists` : 'All Medical Specialists'}
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Browse certified doctors and book verified clinical consultations.
        </p>
      </div>

      <div className="flex flex-col md:flex-row items-start gap-6">
        {/* Mobile filter toggle */}
        <button
          onClick={() => setShowFilter(!showFilter)}
          className="md:hidden py-2 px-4 border border-gray-300 rounded-lg text-sm font-medium flex items-center justify-between w-full bg-white"
        >
          <span>Filters: {speciality || 'All Specialities'}</span>
          <span>{showFilter ? '▲' : '▼'}</span>
        </button>

        {/* Sidebar Filters */}
        <div className={`flex-col gap-2.5 text-sm text-gray-600 w-full md:w-64 flex-shrink-0 ${showFilter ? 'flex' : 'hidden md:flex'}`}>
          <button
            onClick={() => {
              navigate('/doctors');
              setShowFilter(false);
            }}
            className={`w-full text-left pl-4 py-2.5 pr-8 border rounded-xl font-medium transition-all ${
              !speciality ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white hover:bg-gray-50 border-gray-200'
            }`}
          >
            All Specialities
          </button>
          {specialityData.map((item, index) => {
            const isSelected = speciality && speciality.toLowerCase() === item.speciality.toLowerCase();
            return (
              <button
                key={index}
                onClick={() => {
                  if (isSelected) {
                    navigate('/doctors');
                  } else {
                    navigate(`/doctors/${item.speciality}`);
                  }
                  setShowFilter(false);
                }}
                className={`w-full text-left pl-4 py-2.5 pr-8 border rounded-xl font-medium transition-all flex items-center justify-between ${
                  isSelected ? 'bg-primary text-white border-primary shadow-sm' : 'bg-white hover:bg-gray-50 border-gray-200'
                }`}
              >
                <span>{item.speciality}</span>
                <span className="text-base">{item.icon}</span>
              </button>
            );
          })}
        </div>

        {/* Doctor Grid */}
        <div className="w-full flex-1">
          {filterDoc.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-200/80">
              <p className="text-4xl">🩺</p>
              <h3 className="text-lg font-bold text-gray-800 mt-3">No Doctors Found</h3>
              <p className="text-xs text-gray-500 mt-1">Try selecting another speciality or view all doctors.</p>
              <button
                onClick={() => navigate('/doctors')}
                className="mt-4 px-6 py-2 bg-primary text-white text-xs font-semibold rounded-full"
              >
                View all doctors
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filterDoc.map((item, index) => (
                <div
                  key={index}
                  onClick={() => {
                    navigate(`/appointment/${item._id}`);
                    window.scrollTo(0, 0);
                  }}
                  className="border border-gray-200/80 rounded-2xl overflow-hidden cursor-pointer hover:-translate-y-1.5 transition-all duration-300 bg-white hover:shadow-xl flex flex-col"
                >
                  <div className="w-full h-48 bg-blue-50/50 overflow-hidden relative">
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
                      <p className="text-xs text-gray-500">{item.degree}</p>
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
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
