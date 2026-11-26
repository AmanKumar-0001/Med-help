import React, { useContext, useEffect } from 'react';
import { DoctorContext } from '../../context/DoctorContext';
import { AppContext } from '../../context/AppContext';

const DoctorAppointments = () => {
  const { dtoken, appointments, getAppointments, completeAppointment, cancelAppointment } =
    useContext(DoctorContext);
  const { currency } = useContext(AppContext);

  useEffect(() => {
    if (dtoken) {
      getAppointments();
    }
  }, [dtoken]);

  return (
    <div className="m-5 space-y-4">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Patient Appointments Schedule</h1>

      <div className="bg-white border border-gray-200/80 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Patient Name</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Fee Amount</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-gray-400">
                    No consultations scheduled.
                  </td>
                </tr>
              ) : (
                appointments.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50/70 transition-colors">
                    <td className="py-3 px-4 text-gray-400">{index + 1}</td>
                    <td className="py-3 px-4">
                      <p className="font-bold text-gray-900">{item.userData?.name}</p>
                      <p className="text-[11px] text-gray-400">{item.userData?.email}</p>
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
                    <td className="py-3 px-4">
                      <p className="text-gray-900 font-semibold">{item.slotDate}</p>
                      <p className="text-gray-500">{item.slotTime}</p>
                      {(item.docAddress?.fullAddress || item.docData?.address?.fullAddress) && (
                        <p className="text-[10px] text-gray-500 mt-0.5 flex items-center gap-0.5" title={item.docAddress?.fullAddress || item.docData?.address?.fullAddress}>
                          <span className="text-primary">📍</span>
                          <span className="truncate max-w-[180px]">{item.docAddress?.clinicName || item.docAddress?.fullAddress || item.docData?.address?.clinicName}</span>
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-4 font-bold text-gray-900">
                      {currency}
                      {item.amount}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.cancelled ? (
                        <span className="text-red-600 font-bold text-xs">Cancelled</span>
                      ) : item.isCompleted ? (
                        <span className="text-emerald-700 font-bold text-xs">Completed</span>
                      ) : (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => completeAppointment(item._id)}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-sm"
                          >
                            Complete
                          </button>
                          <button
                            onClick={() => cancelAppointment(item._id)}
                            className="px-3 py-1 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </div>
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

export default DoctorAppointments;
