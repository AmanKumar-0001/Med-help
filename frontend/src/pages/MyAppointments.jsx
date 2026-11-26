import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import DoctorImage from '../components/DoctorImage';
import PaymentModal from '../components/PaymentModal';

const MyAppointments = () => {
  const { backendUrl, token, currencySymbol, getDoctorsData } = useContext(AppContext);
  const [appointments, setAppointments] = useState([]);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [loading, setLoading] = useState(false);

  const getUserAppointments = async () => {
    try {
      const { data } = await axios.get(`${backendUrl}/api/user/appointments`, {
        headers: { token },
      });
      if (data.success) {
        setAppointments(data.appointments);
      }
    } catch (error) {
      console.error(error);
      toast.error(error.message);
    }
  };

  const cancelAppointment = async (appointmentId) => {
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/cancel-appointment`,
        { appointmentId },
        { headers: { token } }
      );
      if (data.success) {
        toast.success(data.message);
        getUserAppointments();
        getDoctorsData();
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
    if (token) {
      getUserAppointments();
    }
  }, [token]);

  return (
    <div className="my-8">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight pb-3 border-b border-gray-200">
        My Booked Appointments
      </h1>

      <div className="mt-6 space-y-4">
        {appointments.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-gray-200/80">
            <p className="text-4xl">📅</p>
            <h3 className="text-base font-bold text-gray-800 mt-2">No Booked Appointments</h3>
            <p className="text-xs text-gray-500 mt-0.5">You have not scheduled any clinical consultations yet.</p>
          </div>
        ) : (
          appointments.map((item, index) => (
            <div
              key={index}
              className="bg-white border border-gray-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm"
            >
              {/* Doctor Details */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-xl bg-blue-50/60 overflow-hidden flex-shrink-0 relative">
                  <DoctorImage
                    src={item.docData?.image}
                    name={item.docData?.name}
                    alt={item.docData?.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{item.docData?.name}</h3>
                  <p className="text-xs font-semibold text-primary">{item.docData?.speciality}</p>
                  {(item.docAddress?.fullAddress || item.docData?.address?.fullAddress) && (
                    <p className="text-xs text-gray-600 mt-1 flex items-start gap-1">
                      <span className="text-primary mt-0.5">📍</span>
                      <span>
                        {item.docAddress?.clinicName
                          ? `${item.docAddress.clinicName}, ${item.docAddress.area}, ${item.docAddress.city}`
                          : item.docAddress?.fullAddress || item.docData?.address?.fullAddress}
                      </span>
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-1">
                    Slot: <strong className="text-gray-800">{item.slotDate}</strong> |{' '}
                    <strong className="text-gray-800">{item.slotTime}</strong>
                  </p>
                  <p className="text-xs text-gray-700 mt-0.5 font-medium">
                    Fee: {currencySymbol}
                    {item.amount}
                  </p>
                </div>
              </div>

              {/* Status and Action Buttons */}
              <div className="flex flex-col gap-2 w-full sm:w-auto text-xs font-semibold">
                {item.cancelled ? (
                  <span className="py-2 px-6 rounded-lg text-red-600 bg-red-50 border border-red-200 text-center font-bold">
                    Cancelled
                  </span>
                ) : item.isCompleted ? (
                  <span className="py-2 px-6 rounded-lg text-emerald-700 bg-emerald-50 border border-emerald-200 text-center font-bold">
                    Completed
                  </span>
                ) : item.payment ? (
                  <div className="flex flex-col gap-1.5 items-end">
                    <span className="py-2 px-6 rounded-lg text-emerald-700 bg-emerald-50 border border-emerald-200 text-center font-bold w-full">
                      ✓ Paid Online
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      Ref: {item.paymentId?.substring(0, 16)}...
                    </span>
                    <button
                      disabled={loading}
                      onClick={() => cancelAppointment(item._id)}
                      className="text-xs text-gray-500 hover:text-red-600 underline transition-colors"
                    >
                      Cancel booking
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => setSelectedAppointment(item)}
                      className="py-2.5 px-6 rounded-xl text-white bg-primary hover:bg-primaryDark transition-all shadow-sm shadow-primary/25"
                    >
                      Pay Online (Demo)
                    </button>
                    <button
                      disabled={loading}
                      onClick={() => cancelAppointment(item._id)}
                      className="py-2 px-6 rounded-xl text-gray-700 hover:text-red-600 bg-gray-50 hover:bg-red-50 border border-gray-200 transition-colors"
                    >
                      Cancel appointment
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Demo Payment Modal */}
      {selectedAppointment && (
        <PaymentModal
          appointment={selectedAppointment}
          onClose={() => setSelectedAppointment(null)}
          onSuccess={() => {
            getUserAppointments();
          }}
        />
      )}
    </div>
  );
};

export default MyAppointments;
