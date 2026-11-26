import React, { useContext, useEffect } from 'react';
import { AdminContext } from '../../context/AdminContext';
import { AppContext } from '../../context/AppContext';
import DoctorImage from '../../components/DoctorImage';

const Dashboard = () => {
  const { atoken, getDashData, cancelAppointment, dashData } = useContext(AdminContext);
  const { currency } = useContext(AppContext);

  useEffect(() => {
    if (atoken) {
      getDashData();
    }
  }, [atoken]);

  return (
    dashData && (
      <div className="m-5 space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Administrative Overview</h1>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center text-2xl font-bold">
              👨‍⚕️
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{dashData.doctors}</p>
              <p className="text-xs text-gray-500 font-medium">Registered Specialists</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl font-bold">
              📅
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{dashData.appointments}</p>
              <p className="text-xs text-gray-500 font-medium">Total Appointments</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl font-bold">
              👥
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{dashData.patients}</p>
              <p className="text-xs text-gray-500 font-medium">Active Patients</p>
            </div>
          </div>
        </div>

        {/* Latest Bookings Card */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2.5">
            <span className="text-base">📋</span>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Latest Bookings</h2>
          </div>

          <div className="divide-y divide-gray-100">
            {dashData.latestAppointments?.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400">No appointments recorded yet.</p>
            ) : (
              dashData.latestAppointments?.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-50/70 overflow-hidden relative flex-shrink-0">
                      <DoctorImage
                        src={item.docData?.image}
                        name={item.docData?.name}
                        alt={item.docData?.name}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-gray-900">{item.docData?.name}</p>
                      <p className="text-xs text-gray-500">
                        Patient: <strong className="text-gray-700">{item.userData?.name}</strong> | Slot:{' '}
                        {item.slotDate} ({item.slotTime})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-semibold">
                    <span className="text-gray-800 font-bold">
                      {currency}
                      {item.amount}
                    </span>
                    {item.cancelled ? (
                      <span className="px-3 py-1 rounded-full text-red-600 bg-red-50 text-[11px]">Cancelled</span>
                    ) : item.isCompleted ? (
                      <span className="px-3 py-1 rounded-full text-emerald-700 bg-emerald-50 text-[11px]">
                        Completed
                      </span>
                    ) : item.payment ? (
                      <span className="px-3 py-1 rounded-full text-blue-700 bg-blue-50 text-[11px]">Paid Online</span>
                    ) : (
                      <button
                        onClick={() => cancelAppointment(item._id)}
                        className="text-xs text-red-600 hover:text-red-700 px-3 py-1 rounded-lg border border-red-200 hover:bg-red-50"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    )
  );
};

export default Dashboard;
