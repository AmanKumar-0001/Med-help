import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';
import DoctorImage from '../../components/DoctorImage';

const DoctorProfile = () => {
  const { dtoken, profileData, setProfileData, getProfileData, backendUrl } =
    useContext(DoctorContext);
  const { currency } = useContext(AppContext);
  const [isEdit, setIsEdit] = useState(false);
  const [loading, setLoading] = useState(false);

  const updateProfile = async () => {
    setLoading(true);
    try {
      const updateData = {
        fees: profileData.fees,
        address: profileData.address,
        available: profileData.available,
      };

      const { data } = await axios.post(`${backendUrl}/api/doctor/update-profile`, updateData, {
        headers: { dtoken },
      });

      if (data.success) {
        toast.success(data.message);
        setIsEdit(false);
        getProfileData();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (dtoken) {
      getProfileData();
    }
  }, [dtoken]);

  return (
    profileData && (
      <div className="m-5 max-w-2xl bg-white border border-gray-200/80 rounded-2xl p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-32 h-32 rounded-2xl bg-blue-50 overflow-hidden flex-shrink-0 relative shadow-inner">
            <DoctorImage
              src={profileData.image}
              name={profileData.name}
              alt={profileData.name}
              className="w-full h-full object-cover object-top"
            />
          </div>
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="text-2xl font-bold text-gray-900">{profileData.name}</h2>
            <p className="text-xs font-semibold text-primary">{profileData.speciality}</p>
            <p className="text-xs text-gray-500">{profileData.degree}</p>
            <p className="text-xs text-gray-500">{profileData.experience}</p>
          </div>
        </div>

        <hr className="border-gray-100" />

        {/* Clinical Info & Fees */}
        <div className="space-y-4 text-xs font-semibold text-gray-700">
          <div>
            <label className="text-gray-400 uppercase tracking-wider block mb-1">About Clinical Practice</label>
            <p className="font-normal text-gray-600 text-sm leading-relaxed">{profileData.about}</p>
          </div>

          <div>
            <label className="text-gray-400 uppercase tracking-wider block mb-1">Consultation Fee ({currency})</label>
            {isEdit ? (
              <input
                type="number"
                value={profileData.fees}
                onChange={(e) => setProfileData((prev) => ({ ...prev, fees: e.target.value }))}
                className="border border-gray-300 rounded-lg p-2 text-sm font-normal focus:outline-none focus:border-primary w-36"
              />
            ) : (
              <span className="text-base font-bold text-gray-900">
                {currency}
                {profileData.fees}
              </span>
            )}
          </div>

          <div>
            <label className="text-gray-400 uppercase tracking-wider block mb-1">Clinic / Hospital Practice Address</label>
            {isEdit ? (
              <div className="space-y-2 font-normal">
                <div>
                  <span className="text-[11px] text-gray-500 block mb-0.5">Clinic / Hospital Name</span>
                  <input
                    type="text"
                    value={profileData.address?.clinicName || ''}
                    onChange={(e) =>
                      setProfileData((prev) => ({
                        ...prev,
                        address: { ...prev.address, clinicName: e.target.value },
                      }))
                    }
                    placeholder="Clinic or Hospital Name"
                    className="border border-gray-300 rounded p-1.5 text-xs w-full"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <span className="text-[11px] text-gray-500 block mb-0.5">Address Line 1</span>
                    <input
                      type="text"
                      value={profileData.address?.line1 || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, line1: e.target.value },
                        }))
                      }
                      placeholder="Line 1"
                      className="border border-gray-300 rounded p-1.5 text-xs w-full"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block mb-0.5">Area / Locality</span>
                    <input
                      type="text"
                      value={profileData.address?.area || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, area: e.target.value },
                        }))
                      }
                      placeholder="Area"
                      className="border border-gray-300 rounded p-1.5 text-xs w-full"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-[11px] text-gray-500 block mb-0.5">City</span>
                    <input
                      type="text"
                      value={profileData.address?.city || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, city: e.target.value },
                        }))
                      }
                      placeholder="City"
                      className="border border-gray-300 rounded p-1.5 text-xs w-full"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block mb-0.5">State</span>
                    <input
                      type="text"
                      value={profileData.address?.state || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, state: e.target.value },
                        }))
                      }
                      placeholder="State"
                      className="border border-gray-300 rounded p-1.5 text-xs w-full"
                    />
                  </div>
                  <div>
                    <span className="text-[11px] text-gray-500 block mb-0.5">Pincode</span>
                    <input
                      type="text"
                      value={profileData.address?.pincode || ''}
                      onChange={(e) =>
                        setProfileData((prev) => ({
                          ...prev,
                          address: { ...prev.address, pincode: e.target.value },
                        }))
                      }
                      placeholder="Pincode"
                      className="border border-gray-300 rounded p-1.5 text-xs w-full"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="font-normal text-gray-700 space-y-0.5">
                <p className="font-semibold text-gray-900">{profileData.address?.clinicName}</p>
                <p className="text-xs text-gray-600">{profileData.address?.fullAddress || `${profileData.address?.line1 || ''}, ${profileData.address?.city || ''}`}</p>
              </div>
            )}
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={profileData.available}
                onChange={() => isEdit && setProfileData((prev) => ({ ...prev, available: !prev.available }))}
                disabled={!isEdit}
                className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary cursor-pointer"
              />
              <span className="text-sm font-bold text-gray-900">Live Booking Availability</span>
            </label>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-4 border-t border-gray-100">
          {isEdit ? (
            <div className="flex gap-3">
              <button
                disabled={loading}
                onClick={updateProfile}
                className="px-6 py-2 bg-primary text-white text-xs font-semibold rounded-full hover:bg-primaryDark transition-colors shadow-sm"
              >
                {loading ? 'Saving...' : 'Save Profile'}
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
              Edit Settings
            </button>
          )}
        </div>
      </div>
    )
  );
};

export default DoctorProfile;
