import React from 'react';
import { useNavigate } from 'react-router-dom';

const Banner = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-primary rounded-2xl md:rounded-3xl px-6 sm:px-10 md:px-14 lg:px-12 my-20 md:mx-10 flex flex-col md:flex-row items-center justify-between text-white shadow-xl shadow-primary/20">
      {/* Left side */}
      <div className="flex-1 py-10 md:py-16 space-y-4">
        <p className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight">
          Book Appointment <br />
          With 100+ Trusted Doctors
        </p>
        <p className="text-sm text-blue-100 max-w-sm leading-relaxed">
          Create a free patient account to manage visits, schedule appointments, and pay consultation fees digitally.
        </p>
        <div className="pt-2">
          <button
            onClick={() => {
              navigate('/login');
              window.scrollTo(0, 0);
            }}
            className="bg-white text-sm sm:text-base font-semibold text-primary px-8 py-3 rounded-full hover:bg-blue-50 transition-all shadow-md active:scale-95"
          >
            Create account
          </button>
        </div>
      </div>

      {/* Right side */}
      <div className="hidden md:flex justify-end items-center pr-8">
        <div className="w-48 h-48 rounded-full bg-white/10 flex items-center justify-center text-7xl shadow-inner border border-white/20">
          🏥
        </div>
      </div>
    </div>
  );
};

export default Banner;
