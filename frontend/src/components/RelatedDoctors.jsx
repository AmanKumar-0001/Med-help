import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import DoctorImage from './DoctorImage';

const RelatedDoctors = ({ speciality, docId }) => {
  const { doctors, currencySymbol } = useContext(AppContext);
  const navigate = useNavigate();
  const [relDoc, setRelDoc] = useState([]);

  useEffect(() => {
    if (doctors.length > 0 && speciality) {
      const doctorsData = doctors.filter((doc) => doc.speciality === speciality && doc._id !== docId);
      setRelDoc(doctorsData);
    }
  }, [doctors, speciality, docId]);

  if (relDoc.length === 0) return null;

  return (
    <div className="flex flex-col items-center gap-4 my-16 text-gray-900">
      <h2 className="text-2xl font-bold tracking-tight">Related Specialists</h2>
      <p className="sm:w-1/3 text-center text-xs text-gray-500">
        Other verified clinicians specialized in {speciality}.
      </p>

      <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 pt-4 px-3 sm:px-0">
        {relDoc.slice(0, 4).map((item, index) => (
          <div
            key={index}
            onClick={() => {
              navigate(`/appointment/${item._id}`);
              window.scrollTo(0, 0);
            }}
            className="border border-gray-200/80 rounded-xl overflow-hidden cursor-pointer hover:-translate-y-1.5 transition-all bg-white hover:shadow-lg flex flex-col"
          >
            <div className="w-full h-40 bg-blue-50/50 overflow-hidden relative">
              <DoctorImage
                src={item.image}
                name={item.name}
                alt={item.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-primary">{item.speciality}</p>
                <h4 className="text-sm font-bold text-gray-900 mt-0.5 line-clamp-1">{item.name}</h4>
                <p className="text-xs text-gray-500">{item.degree}</p>
              </div>
              <div className="mt-2.5 pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                <span className="text-gray-500">Fee:</span>
                <span className="font-bold text-gray-900">
                  {currencySymbol}
                  {item.fees}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RelatedDoctors;
