import React from 'react';

const Contact = () => {
  return (
    <div className="my-10 space-y-12">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Contact Med.Help</h1>
        <p className="text-sm text-gray-500 max-w-xl mx-auto">
          Need technical assistance with the demo platform or have inquiries? Get in touch with our support team.
        </p>
      </div>

      <div className="max-w-2xl mx-auto bg-white p-8 md:p-10 rounded-3xl border border-gray-200/80 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100">
            <span className="text-2xl">📧</span>
            <h3 className="text-sm font-bold text-gray-900 mt-2">Email Support</h3>
            <p className="text-xs text-gray-500 mt-0.5">Technical & Demo Inquiries</p>
            <p className="text-xs font-semibold text-primary mt-2">support@medhelpdemo.local</p>
          </div>
          <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100">
            <span className="text-2xl">🛡️</span>
            <h3 className="text-sm font-bold text-gray-900 mt-2">Data Privacy & Removal</h3>
            <p className="text-xs text-gray-500 mt-0.5">Removal on Request Policy</p>
            <p className="text-xs font-semibold text-primary mt-2">privacy@medhelpdemo.local</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200/80 text-xs text-amber-900 leading-relaxed">
          <strong className="block font-bold mb-1">Demonstration Notice:</strong>
          This web application is a local technical demonstration. Doctor credentials and qualifications are sourced from public professional registries. All fees, availability schedules, ratings, and digital payments are sample data for architectural evaluation.
        </div>
      </div>
    </div>
  );
};

export default Contact;
