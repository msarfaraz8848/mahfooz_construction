import React, { useState } from 'react';
import { useWebsiteData } from '../../context/WebsiteDataContext';
import { formatINR, formatINRRange } from '../../lib/currency';
import { Calculator, Send, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export const QuoteCalculatorSection: React.FC = () => {
  const { submitQuoteInquiry } = useWebsiteData();

  const constructionTypes = [
    'Residential Custom Build',
    'Commercial Development',
    'Structural Renovation & Retrofitting',
    'Industrial & Warehouse Conversion',
    'Turnkey Project Oversight'
  ];

  const budgetTiers = [
    `Under ${formatINR(250000)}`,
    formatINRRange(250000, 500000),
    formatINRRange(500000, 1000000),
    formatINRRange(1000000, 2500000),
    formatINRRange(2500000, 5000000, true)
  ];

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [email, setEmail] = useState('');
  const [projectLocation, setProjectLocation] = useState('');
  const [constructionType, setConstructionType] = useState(constructionTypes[0]);
  const [estimatedBudget, setEstimatedBudget] = useState(budgetTiers[2]);
  const [plotArea, setPlotArea] = useState('');
  const [requirements, setRequirements] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!customerName.trim()) {
      setErrorMessage('Please enter your full name.');
      return;
    }
    if (!phoneNumber.trim()) {
      setErrorMessage('Please enter a reachable phone number.');
      return;
    }
    if (!projectLocation.trim()) {
      setErrorMessage('Please enter the project city or location.');
      return;
    }
    if (!requirements.trim()) {
      setErrorMessage('Please describe your construction requirements.');
      return;
    }

    setIsSubmitting(true);
    try {
      await submitQuoteInquiry({
        customer_name: customerName.trim(),
        phone_number: phoneNumber.trim(),
        email: email.trim() || undefined,
        project_location: projectLocation.trim(),
        construction_type: constructionType,
        estimated_budget: estimatedBudget,
        plot_area: plotArea.trim() || undefined,
        requirements: requirements.trim()
      });

      setIsSuccess(true);
      // Reset form
      setCustomerName('');
      setPhoneNumber('');
      setEmail('');
      setProjectLocation('');
      setConstructionType(constructionTypes[0]);
      setEstimatedBudget(budgetTiers[2]);
      setPlotArea('');
      setRequirements('');
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to submit quote request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="quote" className="py-24 bg-dark-900 border-t border-dark-800 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Context & Guarantees */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-dark-950 border border-gold-500/30 text-gold-400 text-xs font-semibold uppercase tracking-widest">
              <Calculator className="w-3.5 h-3.5" />
              <span>Project Cost Engineering</span>
            </div>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display text-white tracking-tight leading-tight">
              Request an Accurate Construction Quote
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light">
              Submit your project specifications directly to Mohammad Mahfooz for a rigorous preliminary review, itemized quantity analysis, and feasibility consultation.
            </p>

            <div className="p-6 rounded-2xl bg-dark-950 border border-dark-800 space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-gold-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                The Contractor Commitment
              </h4>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Guaranteed Maximum Price (GMP):</strong> No unexpected budget inflation or hidden markups.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Direct Review by Mohammad Mahfooz:</strong> Your scope is inspected personally by the lead contractor.
                  </span>
                </div>
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-gold-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Strict Confidentiality:</strong> Your blueprints, private plots, and financial parameters remain strictly protected.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Quote Form */}
          <div className="lg:col-span-7">
            <div className="bg-dark-950 border border-gold-500/30 rounded-2xl p-8 sm:p-10 shadow-2xl relative">
              {isSuccess ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-16 h-16 rounded-full bg-gold-500/10 border border-gold-500/30 flex items-center justify-center mx-auto text-gold-400">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h3 className="text-2xl font-bold font-display text-white">
                    Inquiry Received Successfully
                  </h3>
                  <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you. Mohammad Mahfooz will examine your architectural requirements and contact you within 24 business hours to coordinate a site review.
                  </p>
                  <button
                    onClick={() => setIsSuccess(false)}
                    className="mt-6 px-6 py-2.5 rounded-lg bg-dark-900 border border-dark-700 hover:border-gold-500/40 text-gold-400 text-xs font-semibold uppercase tracking-wider transition-colors"
                  >
                    Submit Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="flex items-center justify-between pb-2 border-b border-dark-800">
                    <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-gold-400" />
                      Project Details Form
                    </h3>
                    <span className="text-[11px] text-slate-500 uppercase tracking-wider">
                      * Required fields
                    </span>
                  </div>

                  {errorMessage && (
                    <div className="p-3 bg-red-950/60 border border-red-500/40 rounded-lg text-red-300 text-xs">
                      {errorMessage}
                    </div>
                  )}

                  {/* Name and Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Robert Vance"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Contact Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+1 (555) 000-0000"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email & Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Email Address (Optional)
                      </label>
                      <input
                        type="email"
                        placeholder="client@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Project Site / City Location *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. West Hills, Downtown Core"
                        value={projectLocation}
                        onChange={(e) => setProjectLocation(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Construction Type & Budget */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Construction Classification
                      </label>
                      <select
                        value={constructionType}
                        onChange={(e) => setConstructionType(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
                      >
                        {constructionTypes.map((type) => (
                          <option key={type} value={type} className="bg-dark-900">
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                        Estimated Budget Range
                      </label>
                      <select
                        value={estimatedBudget}
                        onChange={(e) => setEstimatedBudget(e.target.value)}
                        className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 focus:outline-none focus:border-gold-500 transition-colors"
                      >
                        {budgetTiers.map((tier) => (
                          <option key={tier} value={tier} className="bg-dark-900">
                            {tier}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Plot Area */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Approximate Area / Footprint (sq ft)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 6,500 sq ft or 0.5 acre"
                      value={plotArea}
                      onChange={(e) => setPlotArea(e.target.value)}
                      className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors"
                    />
                  </div>

                  {/* Requirements / Scope */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Project Description & Special Requirements *
                    </label>
                    <textarea
                      rows={4}
                      required
                      placeholder="Detail your timeline, architectural plans, special foundations, or specific contractor deliverables..."
                      value={requirements}
                      onChange={(e) => setRequirements(e.target.value)}
                      className="w-full bg-dark-900 border border-dark-700 rounded-lg px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-gold-500 transition-colors resize-none"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-4 rounded-xl bg-gold-500 hover:bg-gold-400 disabled:opacity-50 text-dark-950 font-bold text-sm uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-xl shadow-gold-500/20 active:scale-[0.99]"
                    >
                      {isSubmitting ? (
                        <div className="w-5 h-5 border-2 border-dark-950 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>{isSubmitting ? 'Transmitting Inquiries...' : 'Submit Feasibility Request'}</span>
                    </button>
                    <p className="text-[11px] text-center text-slate-500 mt-2">
                      Your inquiry is encrypted and delivered exclusively to Mohammad Mahfooz.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
