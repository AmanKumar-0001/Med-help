import React from 'react';

const About = () => {
  return (
    <div className="my-10 space-y-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">About Med.Help</h1>
        <p className="text-sm text-gray-500 max-w-xl mx-auto leading-relaxed">
          A modern medical appointment platform engineered for instant scheduling, clinical integrity, and verified physician directories.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center bg-white p-8 md:p-12 rounded-3xl border border-gray-200/80 shadow-sm">
        <div className="space-y-4">
          <span className="text-xs font-bold text-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
            Our Mission
          </span>
          <h2 className="text-2xl font-bold text-gray-900">Simplifying Access to Verified Healthcare Specialists</h2>
          <p className="text-sm text-gray-600 leading-relaxed">
            Med.Help bridges the gap between individuals seeking high-quality clinical guidance and verified specialists across six fundamental disciplines: General Medicine, Gynecology, Dermatology, Pediatrics, Neurology, and Gastroenterology.
          </p>
          <p className="text-sm text-gray-600 leading-relaxed">
            Our platform guarantees real-time slot coordination, zero double-booking, and transparent consultation scheduling designed with privacy and user clarity at its center.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100/60 text-center">
            <p className="text-3xl font-extrabold text-primary">15+</p>
            <p className="text-xs text-gray-600 mt-1 font-medium">Verified Specialists</p>
          </div>
          <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100/60 text-center">
            <p className="text-3xl font-extrabold text-primary">6</p>
            <p className="text-xs text-gray-600 mt-1 font-medium">Core Clinical Fields</p>
          </div>
          <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100/60 text-center">
            <p className="text-3xl font-extrabold text-primary">100%</p>
            <p className="text-xs text-gray-600 mt-1 font-medium">Atomic Booking Lock</p>
          </div>
          <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100/60 text-center">
            <p className="text-3xl font-extrabold text-primary">7-Day</p>
            <p className="text-xs text-gray-600 mt-1 font-medium">Live Slot Window</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;
