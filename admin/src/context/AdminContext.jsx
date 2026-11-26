import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const AdminContext = createContext();

const AdminContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  const getInitialToken = () => {
    const stored = localStorage.getItem('aToken') || localStorage.getItem('atoken');
    if (!stored || stored === 'undefined' || stored === 'null') {
      localStorage.removeItem('aToken');
      localStorage.removeItem('atoken');
      return '';
    }
    return stored;
  };

  const [atoken, setAtoken] = useState(getInitialToken);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [dashData, setDashData] = useState(false);
  const [isValidated, setIsValidated] = useState(false);

  // Validate admin token against backend on startup or token change
  const validateAdminToken = async (tokenToVerify = atoken) => {
    if (!tokenToVerify || tokenToVerify === 'undefined' || tokenToVerify === 'null') {
      handleAdminLogout();
      setIsValidated(true);
      return false;
    }

    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/dashboard`, {
        headers: { atoken: tokenToVerify },
      });
      if (data.success) {
        setDashData(data.dashData);
        setIsValidated(true);
        return true;
      } else {
        handleAdminLogout();
        setIsValidated(true);
        return false;
      }
    } catch (error) {
      console.warn('Admin token validation failed. Clearing admin session.');
      handleAdminLogout();
      setIsValidated(true);
      return false;
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('aToken');
    localStorage.removeItem('atoken');
    setAtoken('');
    setDashData(false);
  };

  useEffect(() => {
    if (atoken) {
      validateAdminToken(atoken);
    } else {
      setIsValidated(true);
    }
  }, [atoken]);

  const getAllDoctors = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/all-doctors`, {
        headers: { atoken },
      });
      if (data.success) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleAdminLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const changeAvailability = async (docId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/admin/change-availability`,
        { docId },
        { headers: { atoken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllDoctors();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const getAllAppointments = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/appointments`, {
        headers: { atoken },
      });
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleAdminLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/admin/cancel-appointment`,
        { appointmentId },
        { headers: { atoken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAllAppointments();
        getDashData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const getDashData = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/admin/dashboard`, {
        headers: { atoken },
      });
      if (data.success) {
        setDashData(data.dashData);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleAdminLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const value = {
    atoken,
    setAtoken,
    backendUrl,
    doctors,
    getAllDoctors,
    changeAvailability,
    appointments,
    setAppointments,
    getAllAppointments,
    cancelAppointment,
    dashData,
    getDashData,
    handleAdminLogout,
    validateAdminToken,
    isValidated,
  };

  return <AdminContext.Provider value={value}>{props.children}</AdminContext.Provider>;
};

export default AdminContextProvider;
