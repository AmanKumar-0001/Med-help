import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const DoctorContext = createContext();

const DoctorContextProvider = (props) => {
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  const getInitialToken = () => {
    const stored = localStorage.getItem('dToken') || localStorage.getItem('dtoken');
    if (!stored || stored === 'undefined' || stored === 'null') {
      localStorage.removeItem('dToken');
      localStorage.removeItem('dtoken');
      return '';
    }
    return stored;
  };

  const [dtoken, setDtoken] = useState(getInitialToken);
  const [appointments, setAppointments] = useState([]);
  const [dashData, setDashData] = useState(false);
  const [profileData, setProfileData] = useState(false);
  const [isValidated, setIsValidated] = useState(false);

  // Validate doctor token against backend on startup or token change
  const validateDoctorToken = async (tokenToVerify = dtoken) => {
    if (!tokenToVerify || tokenToVerify === 'undefined' || tokenToVerify === 'null') {
      handleDoctorLogout();
      setIsValidated(true);
      return false;
    }

    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/profile`, {
        headers: { dtoken: tokenToVerify },
      });
      if (data.success && data.profileData) {
        setProfileData(data.profileData);
        setIsValidated(true);
        return true;
      } else {
        handleDoctorLogout();
        setIsValidated(true);
        return false;
      }
    } catch (error) {
      console.warn('Doctor token validation failed. Clearing doctor session.');
      handleDoctorLogout();
      setIsValidated(true);
      return false;
    }
  };

  const handleDoctorLogout = () => {
    localStorage.removeItem('dToken');
    localStorage.removeItem('dtoken');
    setDtoken('');
    setProfileData(false);
    setDashData(false);
    setAppointments([]);
  };

  useEffect(() => {
    if (dtoken) {
      validateDoctorToken(dtoken);
    } else {
      setIsValidated(true);
    }
  }, [dtoken]);

  const getAppointments = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/appointments`, {
        headers: { dtoken },
      });
      if (data.success) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleDoctorLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const completeAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/doctor/complete-appointment`,
        { appointmentId },
        { headers: { dtoken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAppointments();
        getDashData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/doctor/cancel-appointment`,
        { appointmentId },
        { headers: { dtoken } }
      );
      if (data.success) {
        toast.success(data.message);
        getAppointments();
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
      const { data } = await axios.get(`${backendUrl}/api/doctor/dashboard`, {
        headers: { dtoken },
      });
      if (data.success) {
        setDashData(data.dashData);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleDoctorLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const getProfileData = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/profile`, {
        headers: { dtoken },
      });
      if (data.success) {
        setProfileData(data.profileData);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        handleDoctorLogout();
      }
      toast.error(error.response?.data?.message || error.message);
    }
  };

  const value = {
    dtoken,
    setDtoken,
    backendUrl,
    appointments,
    setAppointments,
    getAppointments,
    completeAppointment,
    cancelAppointment,
    dashData,
    getDashData,
    profileData,
    setProfileData,
    getProfileData,
    handleDoctorLogout,
    validateDoctorToken,
    isValidated,
  };

  return <DoctorContext.Provider value={value}>{props.children}</DoctorContext.Provider>;
};

export default DoctorContextProvider;
