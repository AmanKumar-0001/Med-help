import React, { useContext, useEffect } from 'react';
import { AdminContext } from '../../context/AdminContext';
import DoctorImage from '../../components/DoctorImage';

const DoctorsList = () => {
  const { doctors, atoken, getAllDoctors, changeAvailability } = useContext(AdminContext);

  useEffect(() => {
    if (atoken) {
      getAllDoctors();
    }
  }, [atoken]);

  return (
    <div className="m-5 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Specialists Directory</h1>
      <p className="text-xs text-gray-500">Toggle live booking availability for any doctor on the platform.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-2">
        {doctors.map((item, index) => (
          <div
            key={index}
            className="border border-gray-200/80 rounded-2xl overflow-hidden bg-white shadow-sm flex flex-col justify-between"
          >
            <div className="w-full h-44 bg-blue-50/60 overflow-hidden relative">
              <DoctorImage
                src={item.image}
                name={item.name}
                alt={item.name}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-primary uppercase">{item.speciality}</p>
                <h3 className="text-sm font-bold text-gray-900 mt-0.5 line-clamp-1">{item.name}</h3>
                <p className="text-[11px] text-gray-500">{item.degree}</p>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={item.available}
                    onChange={() => changeAvailability(item._id)}
                    className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary cursor-pointer"
                  />
                  <span>Available</span>
                </label>
                <span className={`text-[11px] font-bold ${item.available ? 'text-emerald-600' : 'text-gray-400'}`}>
                  {item.available ? 'Active' : 'Offline'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DoctorsList;
