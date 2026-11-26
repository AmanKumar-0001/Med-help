import React, { useState } from 'react';
import { toast } from 'react-toastify';

const DoctorAddressMap = ({ address }) => {
  const [mapError, setMapError] = useState(false);

  if (!address) {
    return null;
  }

  const clinicName = address.clinicName || 'Medical Consultation Clinic';
  const fullAddress =
    address.fullAddress ||
    `${clinicName}, ${address.line1 || ''}, ${address.area || ''}, ${address.city || ''}, ${address.state || ''} - ${address.pincode || ''}`.replace(/,\s*,/g, ',');
  const mapQuery =
    address.mapQuery ||
    `${clinicName} ${address.area || ''} ${address.city || ''} ${address.pincode || ''}`.trim();

  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`;
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;

  const handleCopyAddress = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fullAddress);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = fullAddress;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      toast.success('Address copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy address.');
    }
  };

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      {/* Clinic / Hospital Address Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <div>
          <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
            <span className="text-primary">📍</span>
            <span>Clinic / Hospital Address</span>
          </h3>
          <p className="text-sm text-gray-800 font-medium mt-1">{clinicName}</p>
          <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{fullAddress}</p>
        </div>
      </div>

      {/* Inline Embedded Map or Fallback Card */}
      <div className="w-full mt-3">
        {mapError ? (
          <div
            data-testid="map-fallback-card"
            className="w-full h-[240px] md:h-[300px] rounded-xl border border-gray-200 bg-gradient-to-br from-blue-50/50 to-gray-50 flex flex-col items-center justify-center p-6 text-center shadow-inner"
          >
            <div className="w-12 h-12 rounded-full bg-blue-100 text-primary flex items-center justify-center text-xl mb-3 shadow-sm">
              📍
            </div>
            <h4 className="font-bold text-gray-900 text-sm mb-1">{clinicName}</h4>
            <p className="text-xs text-gray-600 max-w-md mb-2">{fullAddress}</p>
            <p className="text-[11px] text-gray-400 mb-4">
              Direct map embed unavailable. View precise directions on Google Maps.
            </p>
            <a
              href={googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary text-white rounded-lg text-xs font-semibold hover:bg-primaryDark transition-all shadow-sm shadow-primary/20"
            >
              <span>Open in Google Maps</span>
              <span>↗</span>
            </a>
          </div>
        ) : (
          <div className="relative w-full h-[240px] md:h-[300px] rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-100">
            <iframe
              title={`Map for ${clinicName}`}
              src={embedUrl}
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              onError={() => setMapError(true)}
            />
          </div>
        )}
      </div>

      {/* Action Buttons Under the Map */}
      <div className="flex flex-wrap items-center gap-2.5 mt-3">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-medium transition-colors"
        >
          <span>Open in Google Maps</span>
          <span>↗</span>
        </a>

        <button
          type="button"
          onClick={handleCopyAddress}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-medium transition-colors cursor-pointer"
        >
          <span>📋</span>
          <span>Copy address</span>
        </button>

        {/* Hidden button / helper to allow automated testing of fallback card */}
        <button
          type="button"
          data-testid="toggle-map-fallback"
          onClick={() => setMapError(!mapError)}
          className="sr-only"
        >
          Toggle Fallback
        </button>
      </div>
    </div>
  );
};

export default DoctorAddressMap;
