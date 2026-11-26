import React, { useState, useContext } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';

const PaymentModal = ({ appointment, onClose, onSuccess }) => {
  const { backendUrl, token, currencySymbol } = useContext(AppContext);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [paymentId, setPaymentId] = useState('');

  const handleDemoPayment = async () => {
    setLoading(true);
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/user/payment-demo`,
        { appointmentId: appointment._id },
        { headers: { token } }
      );

      if (data.success) {
        setPaymentId(data.paymentId);
        setCompleted(true);
        toast.success('Payment simulated successfully!');
        if (onSuccess) onSuccess();
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 text-lg font-bold"
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* Demo Mode Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-primary text-xs font-semibold mb-4 border border-blue-100">
          <span>💳</span>
          <span>Demo Payment Mode Active</span>
        </div>

        <h3 className="text-xl font-bold text-gray-900">Consultation Payment</h3>
        <p className="text-xs text-gray-500 mt-1">
          Simulated checkout environment. No real funds are charged.
        </p>

        {/* Appointment Breakdown */}
        <div className="bg-gray-50 rounded-xl p-4 my-5 space-y-2.5 text-xs text-gray-600 border border-gray-100">
          <div className="flex justify-between">
            <span className="text-gray-500">Doctor:</span>
            <span className="font-semibold text-gray-800">{appointment.docData?.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Speciality:</span>
            <span>{appointment.docData?.speciality}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">Slot Scheduled:</span>
            <span>
              {appointment.slotDate} | {appointment.slotTime}
            </span>
          </div>
          <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-bold text-gray-900">
            <span>Amount Due:</span>
            <span className="text-primary">
              {currencySymbol}
              {appointment.amount}
            </span>
          </div>
        </div>

        {completed ? (
          <div className="text-center py-4 space-y-3">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-2xl mx-auto">
              ✓
            </div>
            <p className="text-sm font-bold text-emerald-800">Payment Completed!</p>
            <p className="text-xs text-gray-500">
              Transaction ID: <span className="font-mono font-medium text-gray-700">{paymentId}</span>
            </p>
            <button
              onClick={onClose}
              className="w-full mt-4 bg-gray-900 text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-gray-800"
            >
              Close Window
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              disabled={loading}
              onClick={handleDemoPayment}
              className="w-full bg-primary hover:bg-primaryDark text-white py-3 rounded-xl font-semibold text-sm transition-all shadow-md shadow-primary/25 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Processing Payment (~1.5s)...</span>
                </>
              ) : (
                <span>Confirm & Pay {currencySymbol}{appointment.amount} (Demo)</span>
              )}
            </button>
            <button
              disabled={loading}
              onClick={onClose}
              className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2.5 rounded-xl text-xs font-medium transition-colors"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
