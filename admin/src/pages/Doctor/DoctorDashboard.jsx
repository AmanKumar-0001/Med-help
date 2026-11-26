import React, { useContext, useEffect } from 'react';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';

const DoctorDashboard = () => {
  const { dtoken, dashData, getDashData, completeAppointment, cancelAppointment } =
    useContext(DoctorContext);
  const { currency } = useContext(AppContext);

  useEffect(() => {
    if (dtoken) {
      getDashData();
    }
  }, [dtoken]);

  return (
    dashData && (
      <div className="m-5 space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Doctor Clinical Dashboard</h1>

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-2xl font-bold">
              💰
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">
                {currency}
                {dashData.earnings}
              </p>
              <p className="text-xs text-gray-500 font-medium">Net Realized Earnings</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-blue-50 text-primary flex items-center justify-center text-2xl font-bold">
              📅
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{dashData.appointments}</p>
              <p className="text-xs text-gray-500 font-medium">Booked Consultations</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-2xl font-bold">
              👥
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{dashData.patients}</p>
              <p className="text-xs text-gray-500 font-medium">Unique Patients</p>
            </div>
          </div>
        </div>

        {/* Latest Bookings */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2.5">
            <span className="text-base">📋</span>
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Recent Patient Bookings</h2>
          </div>

          <div className="divide-y divide-gray-100">
            {dashData.latestAppointments?.length === 0 ? (
              <p className="p-8 text-center text-xs text-gray-400">No appointments booked yet.</p>
            ) : (
              dashData.latestAppointments?.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50/70 transition-colors">
                  <div>
                    <p className="text-sm font-bold text-gray-900">{item.userData?.name}</p>
                    {(item.docAddress?.fullAddress || item.docData?.address?.fullAddress) && (
                      <p className="text-[11px] text-gray-600 flex items-center gap-1 mt-0.5">
                        <span className="text-primary">📍</span>
                        <span className="line-clamp-1">
                          {item.docAddress?.clinicName
                            ? `${item.docAddress.clinicName}, ${item.docAddress.city}`
                            : item.docAddress?.fullAddress || item.docData?.address?.fullAddress}
                        </span>
                      </p>
                    )}
                    <p className="text-xs text-gray-500">
                      Scheduled: <strong className="text-gray-700">{item.slotDate}</strong> at{' '}
                      <strong className="text-gray-700">{item.slotTime}</strong> | Contact:{' '}
                      {item.userData?.phone || item.userData?.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs font-semibold">
                    {item.cancelled ? (
                      <span className="px-3 py-1 rounded-full text-red-600 bg-red-50 text-[11px]">Cancelled</span>
                    ) : item.isCompleted ? (
                      <span className="px-3 py-1 rounded-full text-emerald-700 bg-emerald-50 text-[11px]">
                        Completed
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => completeAppointment(item._id)}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs transition-colors shadow-sm"
                        >
                          Mark Completed
                        </button>
                        <button
                          onClick={() => cancelAppointment(item._id)}
                          className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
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

export default DoctorDashboard;
