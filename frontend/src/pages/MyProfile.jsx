import React, { useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import InitialsAvatar from '../components/InitialsAvatar';

const MyProfile = () => {
  const { userData, setUserData, token, backendUrl, loadUserProfileData } = useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateUserProfileData = async () => {
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/update-profile`,
        {
          name: userData.name,
          phone: userData.phone,
          address: userData.address,
          gender: userData.gender,
          dob: userData.dob,
        },
        { headers: { token } }
      );

      if (data.success) {
        toast.success(data.message);
        await loadUserProfileData();
        setIsEdit(false);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!userData) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-sm text-gray-500 mt-2">Loading profile details...</p>
      </div>
    );
  }

  return (
    <div className="max-w-lg flex flex-col gap-4 text-sm my-10 bg-white p-8 rounded-2xl border border-gray-200/80 shadow-sm mx-auto">
      {/* Profile Avatar */}
      <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/20 shadow-md">
        <InitialsAvatar name={userData.name || 'Patient'} className="w-full h-full text-2xl font-bold" />
      </div>

      {isEdit ? (
        <input
          type="text"
          value={userData.name}
          onChange={(e) => setUserData((prev) => ({ ...prev, name: e.target.value }))}
          className="text-2xl font-bold border border-gray-300 rounded-lg p-2 focus:outline-none focus:border-primary"
        />
      ) : (
        <h1 className="text-2xl font-bold text-gray-900">{userData.name}</h1>
      )}

      <hr className="bg-gray-200 h-[1px] border-none my-1" />

      {/* Contact Info */}
      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Contact Information</p>
        <div className="grid grid-cols-[1fr_2fr] gap-y-2.5 text-xs text-gray-700">
          <span className="font-semibold text-gray-500">Email id:</span>
          <span className="text-primary font-medium">{userData.email}</span>

          <span className="font-semibold text-gray-500">Phone:</span>
          {isEdit ? (
            <input
              type="text"
              value={userData.phone || ''}
              onChange={(e) => setUserData((prev) => ({ ...prev, phone: e.target.value }))}
              placeholder="+91 98765 43210"
              className="border border-gray-300 rounded p-1 text-xs"
            />
          ) : (
            <span>{userData.phone || 'Not Provided'}</span>
          )}

          <span className="font-semibold text-gray-500">Address:</span>
          {isEdit ? (
            <div className="space-y-1">
              <input
                type="text"
                value={userData.address?.line1 || ''}
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line1: e.target.value },
                  }))
                }
                placeholder="Address Line 1"
                className="border border-gray-300 rounded p-1 text-xs w-full"
              />
              <input
                type="text"
                value={userData.address?.line2 || ''}
                onChange={(e) =>
                  setUserData((prev) => ({
                    ...prev,
                    address: { ...prev.address, line2: e.target.value },
                  }))
                }
                placeholder="Address Line 2"
                className="border border-gray-300 rounded p-1 text-xs w-full"
              />
            </div>
          ) : (
            <span>
              {userData.address?.line1 || 'Primary Residence'}
              {userData.address?.line2 && `, ${userData.address?.line2}`}
            </span>
          )}
        </div>
      </div>

      <hr className="bg-gray-200 h-[1px] border-none my-1" />

      {/* Basic Demographics */}
      <div className="space-y-3">
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Basic Information</p>
        <div className="grid grid-cols-[1fr_2fr] gap-y-2.5 text-xs text-gray-700">
          <span className="font-semibold text-gray-500">Gender:</span>
          {isEdit ? (
            <select
              value={userData.gender}
              onChange={(e) => setUserData((prev) => ({ ...prev, gender: e.target.value }))}
              className="border border-gray-300 rounded p-1 text-xs max-w-28"
            >
              <option value="Not Selected">Not Selected</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          ) : (
            <span>{userData.gender}</span>
          )}

          <span className="font-semibold text-gray-500">Birthday:</span>
          {isEdit ? (
            <input
              type="date"
              value={userData.dob !== 'Not Selected' ? userData.dob : ''}
              onChange={(e) => setUserData((prev) => ({ ...prev, dob: e.target.value }))}
              className="border border-gray-300 rounded p-1 text-xs max-w-36"
            />
          ) : (
            <span>{userData.dob}</span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-4 pt-2">
        {isEdit ? (
          <div className="flex gap-3">
            <button
              disabled={loading}
              onClick={updateUserProfileData}
              className="px-6 py-2 bg-primary text-white text-xs font-semibold rounded-full hover:bg-primaryDark transition-colors shadow-sm"
            >
              {loading ? 'Saving...' : 'Save changes'}
            </button>
            <button
              onClick={() => setIsEdit(false)}
              className="px-6 py-2 bg-gray-100 text-gray-700 text-xs font-semibold rounded-full hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsEdit(true)}
            className="px-6 py-2 border border-primary text-primary text-xs font-semibold rounded-full hover:bg-primary hover:text-white transition-colors"
          >
            Edit Profile
          </button>
        )}
      </div>
    </div>
  );
};

export default MyProfile;
