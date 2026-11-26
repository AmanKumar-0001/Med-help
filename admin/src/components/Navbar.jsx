import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminContext } from '../context/AdminContext';
import { DoctorContext } from '../context/DoctorContext';

const Navbar = () => {
  const { atoken, handleAdminLogout } = useContext(AdminContext);
  const { dtoken, handleDoctorLogout } = useContext(DoctorContext);
  const navigate = useNavigate();

  const logout = () => {
    if (atoken) {
      handleAdminLogout();
    }
    if (dtoken) {
      handleDoctorLogout();
    }
    navigate('/');
  };

  return (
    <div className="flex justify-between items-center px-4 sm:px-10 py-3.5 border-b border-gray-200 bg-white sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
          +
        </div>
        <span className="text-xl font-bold tracking-tight text-gray-900">
          Med<span className="text-primary">.Help</span>
        </span>
        <span className="border border-gray-300 text-gray-600 text-[11px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider bg-gray-50">
          {atoken ? 'Admin' : 'Doctor'}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <a
          href="http://localhost:5173"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-medium text-gray-500 hover:text-primary transition-colors hidden sm:inline"
        >
          View Patient Site ↗
        </a>
        <button
          onClick={logout}
          className="bg-primary hover:bg-primaryDark text-white text-xs font-semibold px-6 py-2 rounded-full transition-all shadow-sm cursor-pointer"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default Navbar;
