import React, { useState, useContext, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { AppContext } from '../context/AppContext';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { backendUrl, token, setToken, userData, loadUserProfileData } = useContext(AppContext);

  const [state, setState] = useState(location.state?.isSignUp ? 'Sign Up' : 'Login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (location.state?.isSignUp !== undefined) {
      setState(location.state.isSignUp ? 'Sign Up' : 'Login');
    }
  }, [location.state]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    setLoading(true);

    try {
      if (state === 'Sign Up') {
        const { data } = await axios.post(`${backendUrl}/api/user/register`, {
          name,
          email,
          password,
        });
        if (data.success && data.token) {
          localStorage.setItem('userToken', data.token);
          setToken(data.token);
          await loadUserProfileData(data.token);
          toast.success('Account created successfully!');
          navigate('/');
        } else {
          toast.error(data.message || 'Registration failed.');
        }
      } else {
        const { data } = await axios.post(`${backendUrl}/api/user/login`, {
          email,
          password,
        });
        if (data.success && data.token) {
          localStorage.setItem('userToken', data.token);
          setToken(data.token);
          await loadUserProfileData(data.token);
          toast.success('Logged in successfully!');
          navigate('/');
        } else {
          toast.error(data.message || 'Login failed.');
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || 'Authentication error.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Only redirect away from login if the user has a verified profile and valid token
  useEffect(() => {
    if (token && userData) {
      navigate('/');
    }
  }, [token, userData, navigate]);

  return (
    <form onSubmit={onSubmitHandler} className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="flex flex-col gap-4 m-auto items-start p-8 min-w-[340px] sm:min-w-96 border border-gray-200/80 rounded-2xl bg-white shadow-xl shadow-gray-100 text-gray-600 text-sm">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">{state === 'Sign Up' ? 'Create Account' : 'Welcome Back'}</h2>
          <p className="text-xs text-gray-500 mt-1">
            Please {state === 'Sign Up' ? 'sign up' : 'log in'} to book appointments
          </p>
        </div>

        {state === 'Sign Up' && (
          <div className="w-full">
            <label className="text-xs font-semibold text-gray-700">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 text-sm focus:outline-none focus:border-primary"
            />
          </div>
        )}

        <div className="w-full">
          <label className="text-xs font-semibold text-gray-700">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patient@example.com"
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
            placeholder="Min. 8 characters"
            className="border border-gray-300 rounded-lg w-full p-2.5 mt-1 text-sm focus:outline-none focus:border-primary"
          />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="bg-primary hover:bg-primaryDark text-white w-full py-2.5 rounded-lg text-sm font-semibold transition-all shadow-md shadow-primary/25 disabled:opacity-50 mt-2"
        >
          {loading ? 'Please wait...' : state === 'Sign Up' ? 'Create Account' : 'Sign In'}
        </button>

        {state === 'Sign Up' ? (
          <p className="text-xs text-gray-500 mt-2">
            Already have an account?{' '}
            <span
              onClick={() => setState('Login')}
              className="text-primary font-semibold underline cursor-pointer"
            >
              Login here
            </span>
          </p>
        ) : (
          <p className="text-xs text-gray-500 mt-2">
            Create a new account?{' '}
            <span
              onClick={() => setState('Sign Up')}
              className="text-primary font-semibold underline cursor-pointer"
            >
              Click here
            </span>
          </p>
        )}
      </div>
    </form>
  );
};

export default Login;
