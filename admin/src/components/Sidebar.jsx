import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AdminContext } from '../context/AdminContext';
import { DoctorContext } from '../context/DoctorContext';

const Sidebar = () => {
  const { atoken } = useContext(AdminContext);
  const { dtoken } = useContext(DoctorContext);

  const navItemClass = ({ isActive }) =>
    `flex items-center gap-3 py-3.5 px-6 md:px-8 cursor-pointer text-xs font-semibold tracking-wide transition-colors ${
      isActive
        ? 'bg-blue-50/80 text-primary border-r-4 border-primary'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`;

  return (
    <div className="min-h-[calc(100vh-61px)] bg-white border-r border-gray-200 w-64 flex-shrink-0">
      {atoken && (
        <ul className="text-gray-600 pt-5 space-y-1">
          <NavLink to="/admin-dashboard" className={navItemClass}>
            <span className="text-base">📊</span>
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/all-appointments" className={navItemClass}>
            <span className="text-base">📅</span>
            <span>All Appointments</span>
          </NavLink>
          <NavLink to="/add-doctor" className={navItemClass}>
            <span className="text-base">➕</span>
            <span>Add Doctor</span>
          </NavLink>
          <NavLink to="/doctor-list" className={navItemClass}>
            <span className="text-base">👨‍⚕️</span>
            <span>Doctors Directory</span>
          </NavLink>
        </ul>
      )}

      {dtoken && (
        <ul className="text-gray-600 pt-5 space-y-1">
          <NavLink to="/doctor-dashboard" className={navItemClass}>
            <span className="text-base">📊</span>
            <span>Dashboard</span>
          </NavLink>
          <NavLink to="/doctor-appointments" className={navItemClass}>
            <span className="text-base">📅</span>
            <span>My Bookings</span>
          </NavLink>
          <NavLink to="/doctor-profile" className={navItemClass}>
            <span className="text-base">👤</span>
            <span>My Profile</span>
          </NavLink>
        </ul>
      )}
    </div>
  );
};

export default Sidebar;
