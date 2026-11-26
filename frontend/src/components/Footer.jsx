import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 text-gray-600 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white font-bold text-lg">
                +
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">
                Med<span className="text-primary">.Help</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 max-w-sm leading-relaxed">
              Empowering seamless patient-doctor connectivity. Schedule appointments with verified medical professionals across key clinical specialities with instant slot confirmation.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <p className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Navigation</p>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/doctors" className="hover:text-primary transition-colors">
                  All Doctors
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-primary transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Clinical Specialities */}
          <div>
            <p className="text-sm font-semibold text-gray-900 tracking-wider uppercase mb-4">Specialities</p>
            <ul className="space-y-2 text-sm">
              <li>General physician</li>
              <li>Gynecologist</li>
              <li>Dermatologist</li>
              <li>Pediatricians</li>
              <li>Neurologist</li>
              <li>Gastroenterologist</li>
            </ul>
          </div>
        </div>

        {/* Mandatory Footer Note & Copyright */}
        <div className="border-t border-gray-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} Med.Help. All rights reserved.</p>
          <p className="font-medium text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            Demo project. Fees and availability are sample data.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
