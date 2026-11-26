import React, { useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AdminContext } from './context/AdminContext';
import { DoctorContext } from './context/DoctorContext';
import Login from './pages/Login';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

import Dashboard from './pages/Admin/Dashboard';
import AllAppointments from './pages/Admin/AllAppointments';
import AddDoctor from './pages/Admin/AddDoctor';
import DoctorsList from './pages/Admin/DoctorsList';

import DoctorDashboard from './pages/Doctor/DoctorDashboard';
import DoctorAppointments from './pages/Doctor/DoctorAppointments';
import DoctorProfile from './pages/Doctor/DoctorProfile';

// ProtectedRoute component ensuring only authenticated users with matching role can access views
const ProtectedRoute = ({ isAllowed, children, fallback = <Login /> }) => {
  if (!isAllowed) {
    return fallback;
  }
  return children;
};

const App = () => {
  const { atoken, isValidated: adminValidated } = useContext(AdminContext);
  const { dtoken, isValidated: doctorValidated } = useContext(DoctorContext);

  // If token validation on load is still in flight, wait briefly
  if (!adminValidated || !doctorValidated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // If neither token is authenticated and verified, strictly show Login view
  if (!atoken && !dtoken) {
    return (
      <>
        <ToastContainer position="top-right" autoClose={3000} />
        <Login />
      </>
    );
  }

  return (
    <div className="bg-gray-50/50 min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} />
      <Navbar />
      <div className="flex items-start">
        <Sidebar />
        <main className="flex-1 min-h-[calc(100vh-61px)] overflow-x-hidden">
          <Routes>
            {/* Admin Routes */}
            <Route
              path="/admin-dashboard"
              element={
                <ProtectedRoute isAllowed={Boolean(atoken)}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/all-appointments"
              element={
                <ProtectedRoute isAllowed={Boolean(atoken)}>
                  <AllAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-doctor"
              element={
                <ProtectedRoute isAllowed={Boolean(atoken)}>
                  <AddDoctor />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-list"
              element={
                <ProtectedRoute isAllowed={Boolean(atoken)}>
                  <DoctorsList />
                </ProtectedRoute>
              }
            />

            {/* Doctor Routes */}
            <Route
              path="/doctor-dashboard"
              element={
                <ProtectedRoute isAllowed={Boolean(dtoken)}>
                  <DoctorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-appointments"
              element={
                <ProtectedRoute isAllowed={Boolean(dtoken)}>
                  <DoctorAppointments />
                </ProtectedRoute>
              }
            />
            <Route
              path="/doctor-profile"
              element={
                <ProtectedRoute isAllowed={Boolean(dtoken)}>
                  <DoctorProfile />
                </ProtectedRoute>
              }
            />

            {/* Index Root Route */}
            <Route
              path="/"
              element={
                atoken ? (
                  <Dashboard />
                ) : dtoken ? (
                  <DoctorDashboard />
                ) : (
                  <Login />
                )
              }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default App;
