import React, { useState, useContext } from 'react';
import { NavLink, useNavigate, Link } from 'react-router-dom';
import { AppContext } from '../context/AppContext';
import InitialsAvatar from './InitialsAvatar';

const Navbar = () => {
  const navigate = useNavigate();
  const { token, userData, handleLogout } = useContext(AppContext);
  const [showMenu, setShowMenu] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const adminUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174';

  const logout = () => {
    handleLogout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto flex items-center justify-between text-sm py-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white font-bold text-xl shadow-sm shadow-primary/30">
            +
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-900">
            Med<span className="text-primary">.Help</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7 font-medium text-gray-600">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `transition-colors py-1 ${isActive ? 'text-primary font-semibold border-b-2 border-primary' : 'hover:text-gray-900'}`
            }
          >
            HOME
          </NavLink>
          <NavLink
            to="/doctors"
            className={({ isActive }) =>
              `transition-colors py-1 ${isActive ? 'text-primary font-semibold border-b-2 border-primary' : 'hover:text-gray-900'}`
            }
          >
            ALL DOCTORS
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `transition-colors py-1 ${isActive ? 'text-primary font-semibold border-b-2 border-primary' : 'hover:text-gray-900'}`
            }
          >
            ABOUT
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) =>
              `transition-colors py-1 ${isActive ? 'text-primary font-semibold border-b-2 border-primary' : 'hover:text-gray-900'}`
            }
          >
            CONTACT
          </NavLink>
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors border border-gray-200"
          >
            Admin / Doctor Portal ↗
          </a>
        </nav>

        {/* User Auth Profile / Login */}
        <div className="flex items-center gap-3">
          {token && userData ? (
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 cursor-pointer focus:outline-none"
              >
                <div className="w-9 h-9 rounded-full overflow-hidden border border-gray-200 shadow-sm flex items-center justify-center bg-gray-100">
                  <InitialsAvatar name={userData.name || 'User'} className="w-full h-full text-sm" />
                </div>
                <span className="hidden sm:inline-block font-medium text-gray-800 text-sm">
                  {userData.name?.split(' ')[0]}
                </span>
                <span className="text-xs text-gray-400">▼</span>
              </button>

              {dropdownOpen && (
                <div
                  className="absolute right-0 top-12 bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-48 z-50 animate-in fade-in slide-in-from-top-2"
                  onClick={() => setDropdownOpen(false)}
                >
                  <p className="px-4 py-1 text-xs text-gray-400 font-medium uppercase tracking-wider">Signed in as</p>
                  <p className="px-4 pb-2 text-sm font-semibold text-gray-800 truncate border-b border-gray-100">
                    {userData.email}
                  </p>
                  <Link
                    to="/my-profile"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    My Profile
                  </Link>
                  <Link
                    to="/my-appointments"
                    className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                  >
                    My Appointments
                  </Link>
                  <button
                    onClick={logout}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors border-t border-gray-100 mt-1 cursor-pointer"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/login', { state: { isSignUp: false } })}
                className="hidden sm:inline-block text-gray-700 hover:text-primary font-medium text-sm px-3 py-2 transition-colors cursor-pointer"
              >
                Sign in
              </button>
              <button
                onClick={() => navigate('/login', { state: { isSignUp: true } })}
                className="bg-primary hover:bg-primaryDark text-white px-5 py-2 rounded-full font-medium text-sm transition-all shadow-sm shadow-primary/25 cursor-pointer"
              >
                Create account
              </button>
            </div>
          )}

          {/* Mobile Menu Button */}
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="md:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100 focus:outline-none"
            aria-label="Toggle navigation menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {showMenu ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {showMenu && (
        <div className="md:hidden bg-white border-b border-gray-100 px-4 pt-2 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setShowMenu(false)}
            className="block py-2 text-base font-medium text-gray-700 hover:text-primary"
          >
            HOME
          </Link>
          <Link
            to="/doctors"
            onClick={() => setShowMenu(false)}
            className="block py-2 text-base font-medium text-gray-700 hover:text-primary"
          >
            ALL DOCTORS
          </Link>
          <Link
            to="/about"
            onClick={() => setShowMenu(false)}
            className="block py-2 text-base font-medium text-gray-700 hover:text-primary"
          >
            ABOUT
          </Link>
          <Link
            to="/contact"
            onClick={() => setShowMenu(false)}
            className="block py-2 text-base font-medium text-gray-700 hover:text-primary"
          >
            CONTACT
          </Link>
          <a
            href={adminUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block py-2 text-base font-semibold text-primary"
          >
            Admin / Doctor Portal ↗
          </a>
          {!token && (
            <div className="pt-2 border-t border-gray-100 flex flex-col gap-2">
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate('/login', { state: { isSignUp: false } });
                }}
                className="w-full text-left py-2 font-medium text-gray-700"
              >
                Sign in
              </button>
              <button
                onClick={() => {
                  setShowMenu(false);
                  navigate('/login', { state: { isSignUp: true } });
                }}
                className="w-full text-center py-2.5 bg-primary text-white font-semibold rounded-xl"
              >
                Create account
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
