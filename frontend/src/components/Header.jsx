import React from 'react';

const Header = () => {
  return (
    <div className="bg-primary rounded-2xl md:rounded-3xl px-6 md:px-12 lg:px-16 py-12 md:py-16 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl shadow-primary/20 my-6">
      {/* Left Column */}
      <div className="md:w-1/2 space-y-5 text-center md:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 text-xs font-semibold backdrop-blur-sm border border-white/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Verified Specialists Available Now</span>
        </div>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
          Book Appointments <br />
          With Trusted Doctors
        </h1>
        <p className="text-sm md:text-base text-blue-100 max-w-md leading-relaxed">
          Simply browse through our extensive roster of certified physicians, select a convenient consultation slot, and book your visit hassle-free.
        </p>
        <div>
          <a
            href="#speciality"
            className="inline-flex items-center gap-2 bg-white text-primary hover:bg-blue-50 px-8 py-3.5 rounded-full font-semibold text-sm transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <span>Book appointment</span>
            <span>→</span>
          </a>
        </div>
      </div>

      {/* Right Column / Hero Graphic */}
      <div className="md:w-1/2 flex justify-center items-center">
        <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-col items-center justify-center p-8 text-center shadow-inner">
          <div className="w-20 h-20 rounded-full bg-white text-primary flex items-center justify-center text-4xl font-bold shadow-lg mb-4">
            🩺
          </div>
          <p className="text-lg font-bold">15+ Expert Physicians</p>
          <p className="text-xs text-blue-200 mt-1">Across 6 Medical Disciplines</p>
          <div className="mt-4 flex -space-x-2">
            <span className="w-8 h-8 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-800">
              A
            </span>
            <span className="w-8 h-8 rounded-full bg-amber-400 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-800">
              S
            </span>
            <span className="w-8 h-8 rounded-full bg-rose-400 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-800">
              R
            </span>
            <span className="w-8 h-8 rounded-full bg-violet-400 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-800">
              M
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
