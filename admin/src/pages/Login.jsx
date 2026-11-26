import React, { useContext, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AdminContext } from '../context/AdminContext';
import { DoctorContext } from '../context/DoctorContext';

const Login = () => {
  const [state, setState] = useState('Admin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const { setAtoken, validateAdminToken, backendUrl } = useContext(AdminContext);
  const { setDtoken, validateDoctorToken } = useContext(DoctorContext);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (state === 'Admin') {
        const { data } = await axios.post(`${backendUrl}/api/admin/login`, {
          email,
          password,
        });
        if (data.success && data.token) {
          localStorage.setItem('aToken', data.token);
          localStorage.removeItem('dToken');
          localStorage.removeItem('dtoken');
          setDtoken('');
          setAtoken(data.token);
          await validateAdminToken(data.token);
          toast.success('Admin authenticated successfully!');
        } else {
          toast.error(data.message || 'Invalid administrative credentials.');
        }
      } else {
        const { data } = await axios.post(`${backendUrl}/api/doctor/login`, {
          email,
          password,
        });
        if (data.success && data.token) {
          localStorage.setItem('dToken', data.token);
          localStorage.removeItem('aToken');
          localStorage.removeItem('atoken');
          setAtoken('');
          setDtoken(data.token);
          await validateDoctorToken(data.token);
          toast.success('Doctor authenticated successfully!');
        } else {
          toast.error(data.message || 'Invalid doctor credentials.');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmitHandler} className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="flex flex-col gap-4 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border border-gray-200/80 rounded-2xl bg-white shadow-xl shadow-gray-100 text-gray-600 text-sm">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
            <span className="text-xs font-bold text-primary uppercase tracking-wider">{state} Portal</span>
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            <span className="text-primary">{state}</span> Login
          </h2>
          <p className="text-xs text-gray-500 mt-1">Authenticate to access the clinical administration portal</p>
        </div>

        <div className="w-full">
          <label className="text-xs font-semibold text-gray-700">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={state === 'Admin' ? 'admin@medhelp.com' : 'doctor@medhelpdemo.com'}
            className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <div className="w-full">
          <label className="text-xs font-semibold text-gray-700">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password"
            className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="bg-primary hover:bg-primaryDark text-white w-full py-2.5 rounded-lg text-sm font-semibold transition-all shadow-md shadow-primary/25 disabled:opacity-50 mt-2 cursor-pointer"
        >
          {loading ? 'Authenticating...' : 'Sign In'}
        </button>

        {/* Demo Credentials Helper */}
        <div className="w-full bg-blue-50/70 border border-blue-100 rounded-xl p-3 text-[11px] text-gray-600 space-y-1">
          <p className="font-bold text-gray-800">Demo Access Accounts:</p>
          {state === 'Admin' ? (
            <p className="font-mono text-[10px]">admin@medhelp.com / admin12345</p>
          ) : (
            <p className="font-mono text-[10px]">sandeep.budhiraja@medhelpdemo.com / doctor123</p>
          )}
        </div>

        {/* Switch portal role */}
        {state === 'Admin' ? (
          <p className="text-xs text-gray-500 mt-1">
            Doctor login?{' '}
            <span
              onClick={() => {
                setState('Doctor');
                setEmail('');
                setPassword('');
              }}
              className="text-primary font-semibold underline cursor-pointer"
            >
              Switch to Doctor Portal
            </span>
          </p>
        ) : (
          <p className="text-xs text-gray-500 mt-1">
            Admin login?{' '}
            <span
              onClick={() => {
                setState('Admin');
                setEmail('');
                setPassword('');
              }}
              className="text-primary font-semibold underline cursor-pointer"
            >
              Switch to Admin Portal
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
