import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

export const AppContext = createContext();

const AppContextProvider = (props) => {
  const currencySymbol = '₹';
  const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:4000';

  const [doctors, setDoctors] = useState([]);
  // Use userToken per specification; sanitize against stringified "undefined" / "null"
  const getInitialToken = () => {
    const stored = localStorage.getItem('userToken') || localStorage.getItem('token');
    if (!stored || stored === 'undefined' || stored === 'null') {
      localStorage.removeItem('userToken');
      localStorage.removeItem('token');
      return '';
    }
    return stored;
  };

  const [token, setToken] = useState(getInitialToken);
  const [userData, setUserData] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);

  const getDoctorsData = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/doctor/list`);
      if (data.success) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.error('Failed to load doctors catalog:', error);
    }
  };

  const loadUserProfileData = async (activeToken = token) => {
    if (!activeToken || activeToken === 'undefined' || activeToken === 'null') {
      setUserData(false);
      setAuthLoading(false);
      return false;
    }

    try {
      const { data } = await axios.get(`${backendUrl}/api/user/get-profile`, {
        headers: { token: activeToken },
      });
      if (data.success && data.userData) {
        setUserData(data.userData);
        setAuthLoading(false);
        return true;
      } else {
        // Invalid session response
        handleLogout();
        return false;
      }
    } catch (error) {
      // 401 or network error - clear invalid token
      console.warn('User token verification failed. Clearing session.');
      handleLogout();
      return false;
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userToken');
    localStorage.removeItem('token');
    setToken('');
    setUserData(false);
    setAuthLoading(false);
  };

  useEffect(() => {
    getDoctorsData();
  }, []);

  useEffect(() => {
    if (token) {
      loadUserProfileData(token);
    } else {
      setUserData(false);
      setAuthLoading(false);
    }
  }, [token]);

  const value = {
    doctors,
    getDoctorsData,
    currencySymbol,
    token,
    setToken,
    backendUrl,
    userData,
    setUserData,
    loadUserProfileData,
    handleLogout,
    authLoading,
  };

  return <AppContext.Provider value={value}>{props.children}</AppContext.Provider>;
};

export default AppContextProvider;
