import React, { useContext, useEffect } from 'react';
import { AdminContext } from '../../context/AdminContext';
import { AppContext } from '../../context/AppContext';
import DoctorImage from '../../components/DoctorImage';

const AllAppointments = () => {
  const { atoken, appointments, getAllAppointments, cancelAppointment } = useContext(AdminContext);
  const { currency } = useContext(AppContext);

  useEffect(() => {
    if (atoken) {
      getAllAppointments();
    }
  }, [atoken]);

  return (
    <div className="m-5 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Platform Appointments Directory</h1>

      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Patient</th>
                <th className="py-3 px-4">Specialist</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Fees</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-gray-400">
                    No appointments booked yet.
                  </td>
                </tr>
              ) : (
                appointments.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4 text-gray-400">{index + 1}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{item.userData?.name}</p>
                      <p className="text-[11px] text-gray-400">{item.userData?.phone || item.userData?.email}</p>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                          <DoctorImage
                            src={item.docData?.image}
                            name={item.docData?.name}
                            alt={item.docData?.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{item.docData?.name}</p>
                          <p className="text-[10px] text-primary">{item.docData?.speciality}</p>
                          {(item.docAddress?.fullAddress || item.docData?.address?.fullAddress) && (
                            <p className="text-[10px] text-gray-500 flex items-center gap-0.5 mt-0.5" title={item.docAddress?.fullAddress || item.docData?.address?.fullAddress}>
                              <span>📍</span>
                              <span className="truncate max-w-[160px]">{item.docAddress?.clinicName || item.docData?.address?.clinicName || item.docAddress?.city}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <p className="text-gray-900 font-semibold">{item.slotDate}</p>
                      <p className="text-gray-500">{item.slotTime}</p>
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">
                      {currency}
                      {item.amount}
                    </td>
                    <td className="py-3 px-4">
                      {item.payment ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                          Paid Online
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-[11px] font-bold">
                          Unpaid
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.cancelled ? (
                        <span className="text-red-600 font-bold text-xs">Cancelled</span>
                      ) : item.isCompleted ? (
                        <span className="text-emerald-700 font-bold text-xs">Completed</span>
                      ) : (
                        <button
                          onClick={() => cancelAppointment(item._id)}
                          className="px-3 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold transition-colors"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllAppointments;
