import React, { useContext, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';
import DoctorImage from '../components/DoctorImage';
import RelatedDoctors from '../components/RelatedDoctors';
import DoctorAddressMap from '../components/DoctorAddressMap';

const daysOfWeek = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const { doctors, currencySymbol, backendUrl, token, getDoctorsData } = useContext(AppContext);

  const [docInfo, setDocInfo] = useState(null);
  const [docSlots, setDocSlots] = useState([]);
  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  const fetchDocInfo = async () => {
    const doc = doctors.find((item) => item._id === docId);
    setDocInfo(doc || null);
  };

  const getAvailableSlots = async () => {
    if (!docInfo) return;

    const slots = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(today);
      currentDate.setDate(today.getDate() + i);

      const endTime = new Date(currentDate);
      endTime.setHours(21, 0, 0, 0); // 9:00 PM close

      // Standard slots start at 10:00 AM
      if (today.getDate() === currentDate.getDate()) {
        // TODAY: Must start at next 30-min interval at least 1 hour from current time
        const minTime = new Date(today.getTime() + 60 * 60 * 1000); // Now + 1 hr
        const nextIntervalMin = Math.ceil(minTime.getMinutes() / 30) * 30;

        currentDate.setHours(minTime.getHours());
        currentDate.setMinutes(nextIntervalMin);
        currentDate.setSeconds(0);

        if (currentDate.getHours() < 10) {
          currentDate.setHours(10, 0, 0, 0);
        }
      } else {
        currentDate.setHours(10, 0, 0, 0);
      }

      const timeSlots = [];
      const day = currentDate.getDate();
      const month = currentDate.getMonth() + 1;
      const year = currentDate.getFullYear();

      // Standard ISO formatted date: YYYY-MM-DD
      const slotDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const altSlotDate = `${day}_${month}_${year}`;

      // Check booked slots from doctor model
      let bookedList = [];
      if (docInfo.slots_booked) {
        if (typeof docInfo.slots_booked.get === 'function') {
          bookedList = docInfo.slots_booked.get(slotDate) || docInfo.slots_booked.get(altSlotDate) || [];
        } else {
          bookedList = docInfo.slots_booked[slotDate] || docInfo.slots_booked[altSlotDate] || [];
        }
      }

      while (currentDate < endTime) {
        const formattedTime = currentDate.toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });

        // Hide slot if booked
        const isBooked = bookedList.includes(formattedTime);
        if (!isBooked) {
          timeSlots.push({
            datetime: new Date(currentDate),
            time: formattedTime,
            slotDate,
          });
        }

        // Increment by 30 mins
        currentDate.setMinutes(currentDate.getMinutes() + 30);
      }

      slots.push(timeSlots);
    }

    setDocSlots(slots);
  };

  const bookAppointment = async () => {
    if (!token) {
      toast.warn('Please login to book an appointment.');
      return navigate('/login');
    }

    if (!slotTime) {
      return toast.warn('Please select an appointment time slot.');
    }

    setBookingLoading(true);
    try {
      const selectedSlot = docSlots[slotIndex].find((item) => item.time === slotTime);
      const slotDate = selectedSlot.slotDate;

      const { data } = await axios.post(
        `${backendUrl}/api/user/book-appointment`,
        { docId, slotDate, slotTime },
        { headers: { token } }
      );

      if (data.success) {
        toast.success(data.message);
        getDoctorsData();
        navigate('/my-appointments');
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  useEffect(() => {
    fetchDocInfo();
  }, [doctors, docId]);

  useEffect(() => {
    getAvailableSlots();
  }, [docInfo]);

  if (!docInfo) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-sm text-gray-500 mt-3">Loading physician details...</p>
      </div>
    );
  }

  return (
    <div className="my-8">
      {/* Doctor Header Profile Card */}
      <div className="bg-white border border-gray-200/80 rounded-2xl md:rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8 shadow-sm">
        {/* Doctor Photo */}
        <div className="w-full md:w-72 h-72 rounded-2xl bg-blue-50/60 overflow-hidden flex-shrink-0 relative shadow-inner">
          <DoctorImage
            src={docInfo.image}
            name={docInfo.name}
            alt={docInfo.name}
            className="w-full h-full object-cover object-top"
          />
        </div>

        {/* Doctor Details */}
        <div className="flex-1 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight">{docInfo.name}</h1>
              <span className="text-primary text-xl" title="Verified Specialist">
                ✓
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-gray-600">
              <span className="font-semibold text-primary bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
                {docInfo.speciality}
              </span>
              <span className="bg-gray-100 px-2.5 py-1 rounded-full font-medium">{docInfo.degree}</span>
              <span className="bg-gray-100 px-2.5 py-1 rounded-full font-medium">{docInfo.experience}</span>
            </div>

            {/* Neutral About summary */}
            <div className="mt-5">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Clinical Background</h3>
              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{docInfo.about}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Standard Consultation Fee</p>
              <p className="text-xl font-extrabold text-gray-900">
                {currencySymbol}
                {docInfo.fees}
              </p>
            </div>
            {docInfo.sourceUrl && (
              <a
                href={docInfo.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-gray-400 hover:text-primary transition-colors underline"
              >
                Public Credentials Reference ↗
              </a>
            )}
          </div>

          {/* Clinic / Hospital Address & Inline Map */}
          {docInfo.address && <DoctorAddressMap address={docInfo.address} />}
        </div>
      </div>

      {/* 7-Day Slot Picker */}
      <div className="bg-white border border-gray-200/80 rounded-2xl md:rounded-3xl p-6 md:p-8 mt-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900">Select Consultation Slot</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              7-day availability window. Booked slots are concealed automatically.
            </p>
          </div>
        </div>

        {/* Date Selector Pills */}
        <div className="flex items-center gap-3 w-full overflow-x-auto pb-3 pt-2">
          {docSlots.length > 0 &&
            docSlots.map((item, index) => {
              const dayDate = new Date();
              dayDate.setDate(dayDate.getDate() + index);
              const isSelected = slotIndex === index;
              return (
                <button
                  key={index}
                  onClick={() => {
                    setSlotIndex(index);
                    setSlotTime('');
                  }}
                  className={`flex flex-col items-center justify-center py-3 px-4 min-w-[70px] rounded-xl border text-xs font-semibold cursor-pointer transition-all flex-shrink-0 ${
                    isSelected
                      ? 'bg-primary text-white border-primary shadow-md shadow-primary/25'
                      : 'bg-gray-50 hover:bg-gray-100 text-gray-700 border-gray-200'
                  }`}
                >
                  <span className="uppercase text-[11px] opacity-80">{daysOfWeek[dayDate.getDay()]}</span>
                  <span className="text-base font-bold mt-0.5">{dayDate.getDate()}</span>
                </button>
              );
            })}
        </div>

        {/* Time Slot Selector Pills */}
        <div className="mt-6">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Available Times</p>
          {docSlots.length > 0 && docSlots[slotIndex] && docSlots[slotIndex].length > 0 ? (
            <div className="flex items-center gap-3 w-full overflow-x-auto pb-4 flex-wrap">
              {docSlots[slotIndex].map((item, index) => {
                const isSelected = item.time === slotTime;
                return (
                  <button
                    key={index}
                    onClick={() => setSlotTime(item.time)}
                    className={`text-xs py-2 px-4 rounded-lg font-medium border transition-all ${
                      isSelected
                        ? 'bg-primary text-white border-primary shadow-sm'
                        : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
                    }`}
                  >
                    {item.time.toLowerCase()}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-gray-400 bg-gray-50 rounded-xl border border-gray-100">
              No consultation slots available for this day. (Today's past or immediate 1-hour slots are restricted).
            </div>
          )}
        </div>

        {/* Submit Booking Button */}
        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-xs text-gray-500">
            {slotTime ? (
              <span>
                Selected: <strong className="text-gray-900">{slotTime}</strong> on{' '}
                <strong className="text-gray-900">{docSlots[slotIndex]?.[0]?.slotDate}</strong>
              </span>
            ) : (
              <span>Please pick a time slot above to proceed.</span>
            )}
          </div>
          <button
            disabled={!slotTime || bookingLoading || !docInfo.available}
            onClick={bookAppointment}
            className="w-full sm:w-auto bg-primary hover:bg-primaryDark text-white px-10 py-3.5 rounded-full font-semibold text-sm transition-all shadow-md shadow-primary/25 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {bookingLoading ? 'Reserving Slot...' : 'Book an appointment'}
          </button>
        </div>
      </div>

      {/* Related Doctors */}
      <RelatedDoctors docId={docId} speciality={docInfo.speciality} />
    </div>
  );
};

export default Appointment;
