import React, { useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AdminContext } from '../../context/AdminContext';

const specialities = [
  'General physician',
  'Gynecologist',
  'Dermatologist',
  'Pediatricians',
  'Neurologist',
  'Gastroenterologist',
];

const AddDoctor = () => {
  const [docImg, setDocImg] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [experience, setExperience] = useState('1 Year');
  const [fees, setFees] = useState('');
  const [about, setAbout] = useState('');
  const [speciality, setSpeciality] = useState('General physician');
  const [degree, setDegree] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [line1, setLine1] = useState('');
  const [area, setArea] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);

  const { backendUrl, atoken } = useContext(AdminContext);

  const onSubmitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!docImg) {
        setLoading(false);
        return toast.error('Please upload a doctor profile photo.');
      }

      const formData = new FormData();
      formData.append('image', docImg);
      formData.append('name', name);
      formData.append('email', email);
      formData.append('password', password);
      formData.append('experience', experience);
      formData.append('fees', Number(fees));
      formData.append('about', about);
      formData.append('speciality', speciality);
      formData.append('degree', degree);
      formData.append('clinicName', clinicName);
      formData.append('line1', line1);
      formData.append('area', area);
      formData.append('city', city);
      formData.append('state', state);
      formData.append('pincode', pincode);

      const { data } = await axios.post(`${backendUrl}/api/admin/add-doctor`, formData, {
        headers: { atoken },
      });

      if (data.success) {
        toast.success(data.message);
        setDocImg(false);
        setName('');
        setPassword('');
        setEmail('');
        setDegree('');
        setAbout('');
        setFees('');
        setClinicName('');
        setLine1('');
        setArea('');
        setCity('');
        setState('');
        setPincode('');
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
    <form onSubmit={onSubmitHandler} className="m-5 space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Onboard New Specialist</h1>

      <div className="bg-white p-8 border border-gray-200/80 rounded-2xl shadow-sm space-y-6">
        {/* Photo Upload */}
        <div className="flex items-center gap-4">
          <label htmlFor="doc-img" className="cursor-pointer">
            <div className="w-24 h-24 rounded-2xl bg-gray-100 border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden hover:border-primary transition-colors">
              {docImg ? (
                <img src={URL.createObjectURL(docImg)} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-2 text-xs text-gray-400">
                  <span className="text-xl block">📷</span>
                  Upload
                </div>
              )}
            </div>
          </label>
          <input onChange={(e) => setDocImg(e.target.files[0])} type="file" id="doc-img" hidden accept="image/*" />
          <p className="text-xs text-gray-500">
            Upload doctor portrait photo.<br />
            Allowed: JPEG, PNG, WebP (Max 2MB).
          </p>
        </div>

        {/* Inputs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-semibold text-gray-700">
          <div>
            <label>Doctor Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Dr. Ramesh Kumar"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label>Specialist Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ramesh.kumar@medhelpdemo.com"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label>Login Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label>Experience Duration</label>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            >
              <option value="1 Year">1 Year</option>
              <option value="2 Years">2 Years</option>
              <option value="3 Years">3 Years</option>
              <option value="5 Years">5 Years</option>
              <option value="8 Years">8 Years</option>
              <option value="10+ Years">10+ Years</option>
            </select>
          </div>

          <div>
            <label>Consultation Fees (₹)</label>
            <input
              type="number"
              required
              value={fees}
              onChange={(e) => setFees(e.target.value)}
              placeholder="e.g. 800"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div>
            <label>Clinical Speciality</label>
            <select
              value={speciality}
              onChange={(e) => setSpeciality(e.target.value)}
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            >
              {specialities.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label>Medical Qualifications / Degrees</label>
            <input
              type="text"
              required
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              placeholder="e.g. MBBS, MD (General Medicine)"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          <div className="md:col-span-2">
            <label>Clinical Summary (About)</label>
            <textarea
              required
              rows={4}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Objective overview stating speciality and clinical discipline..."
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
            />
          </div>

          {/* Address Section */}
          <div className="md:col-span-2 pt-4 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-900 mb-3 flex items-center gap-1.5">
              <span>📍</span>
              <span>Clinic / Hospital Practice Address</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label>Clinic / Hospital Name</label>
                <input
                  type="text"
                  required
                  value={clinicName}
                  onChange={(e) => setClinicName(e.target.value)}
                  placeholder="e.g. City Health Specialty Clinic"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label>Address Line 1</label>
                <input
                  type="text"
                  required
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Suite / Floor / Street"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label>Area / Locality</label>
                <input
                  type="text"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. Saket"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label>City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. New Delhi"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label>State</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="e.g. Delhi"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label>Pincode</label>
                <input
                  type="text"
                  required
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="e.g. 110017"
                  className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 font-normal text-sm focus:outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        </div>

        <button
          disabled={loading}
          type="submit"
          className="bg-primary hover:bg-primaryDark text-white px-8 py-3 rounded-full text-xs font-semibold transition-all shadow-md shadow-primary/25 disabled:opacity-50"
        >
          {loading ? 'Registering Doctor...' : 'Add Doctor to Directory'}
        </button>
      </div>
    </form>
  );
};

export default AddDoctor;
