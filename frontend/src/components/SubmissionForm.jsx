import React, { useState } from "react";
import { submitFormApi } from "../api/submissionApi";
import { useToast } from "../context/ToastContext";
import { User, Phone, Calendar, MapPin, Hash, Send, Share2, HelpCircle, Heart, BadgeCheck, CheckCircle2, X } from "lucide-react";
import { INTEREST_OPTIONS, OTHER_INTEREST_VALUE, SELECTABLE_INTEREST_OPTIONS, INTEREST_DESCRIPTION_LIST, formatInterestLabel } from "../constants/interests";
import { REFERRAL_OPTIONS, REFERRAL_INPUT_MAP } from "../constants/referrals";
import { WHO_ARE_YOU_OPTIONS } from "../constants/whoAreYou";
import logoImg from "../assets/logo/logo.webp";

const FIELD_ORDER = [
  "name",
  "who_are_you",
  "whatsapp_number",
  "age",
  "residential_area",
  "pincode",
  "referral_source",
  "referral_detail",
  "interests",
  "interest_other",
];

const focusFirstErrorField = (errorMap) => {
  const firstKey = FIELD_ORDER.find((key) => errorMap[key]);
  if (!firstKey) return;

  const el = document.getElementById(firstKey);
  if (!el) return;

  el.scrollIntoView({ behavior: "smooth", block: "center" });

  // Interests is a section wrapper — focus the first checkbox if present
  if (firstKey === "interests") {
    const focusable = el.querySelector("input, select, textarea, button");
    if (focusable) {
      window.setTimeout(() => focusable.focus({ preventScroll: true }), 280);
    }
    return;
  }

  window.setTimeout(() => {
    if (typeof el.focus === "function") {
      el.focus({ preventScroll: true });
    }
  }, 280);
};

export const SubmissionForm = ({ onSuccess, embedded = false }) => {
  const toast = useToast();

  const [formData, setFormData] = useState({
    name: "",
    who_are_you: "",
    whatsapp_number: "",
    age: "",
    residential_area: "",
    pincode: "",
    referral_source: "",
    referral_detail: "",
    interests: [],
    interest_other: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [thankYouOpen, setThankYouOpen] = useState(false);
  const [pendingSuccess, setPendingSuccess] = useState(null);

  // Validate form inputs before submission
  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (!formData.who_are_you) {
      newErrors.who_are_you = "Please select who you are";
    }

    if (!formData.whatsapp_number.trim()) {
      newErrors.whatsapp_number = "WhatsApp number is required";
    } else if (!/^\+?[0-9]{10,15}$/.test(formData.whatsapp_number.trim())) {
      newErrors.whatsapp_number =
        "Valid number required (10-15 digits, optional +)";
    }

    if (!formData.age) {
      newErrors.age = "Age is required";
    } else {
      const ageNum = parseInt(formData.age, 10);
      if (isNaN(ageNum) || ageNum < 1 || ageNum > 120) {
        newErrors.age = "Age must be between 1 and 120";
      }
    }

    if (!formData.residential_area.trim()) {
      newErrors.residential_area = "Residential area is required";
    } else if (formData.residential_area.trim().length < 2) {
      newErrors.residential_area =
        "Residential area must be at least 2 characters";
    }

    if (!formData.pincode.trim()) {
      newErrors.pincode = "Pincode is required";
    } else if (!/^[0-9]{6}$/.test(formData.pincode.trim())) {
      newErrors.pincode = "Must be a valid 6-digit pincode";
    }

    if (!formData.referral_source) {
      newErrors.referral_source = "Please select how you heard about us";
    } else {
      const referralConfig = REFERRAL_INPUT_MAP[formData.referral_source];
      if (referralConfig && referralConfig.required && !formData.referral_detail.trim()) {
        newErrors.referral_detail = `${referralConfig.label} is required`;
      }
    }

    if (!formData.interests.length) {
      newErrors.interests = "Please select at least one interest";
    } else if (
      formData.interests.includes(OTHER_INTEREST_VALUE) &&
      !formData.interest_other.trim()
    ) {
      newErrors.interest_other = "Please specify your other interest";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      focusFirstErrorField(newErrors);
      return false;
    }

    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error on input change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleReferralSourceChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({
      ...prev,
      referral_source: value,
      referral_detail: "", // Reset detail on dropdown change
    }));

    setErrors((prev) => ({
      ...prev,
      referral_source: "",
      referral_detail: "",
    }));
  };

  const selectedPresetCount = SELECTABLE_INTEREST_OPTIONS.filter((option) =>
    formData.interests.includes(option)
  ).length;
  const allInterestsSelected =
    SELECTABLE_INTEREST_OPTIONS.length > 0 &&
    selectedPresetCount === SELECTABLE_INTEREST_OPTIONS.length;

  const handleInterestToggle = (option) => {
    setFormData((prev) => {
      const isSelected = prev.interests.includes(option);
      const nextInterests = isSelected
        ? prev.interests.filter((item) => item !== option)
        : [...prev.interests, option];

      return {
        ...prev,
        interests: nextInterests,
        interest_other:
          option === OTHER_INTEREST_VALUE && isSelected ? "" : prev.interest_other,
      };
    });

    if (errors.interests) {
      setErrors((prev) => ({ ...prev, interests: "" }));
    }
    if (option === OTHER_INTEREST_VALUE && errors.interest_other) {
      setErrors((prev) => ({ ...prev, interest_other: "" }));
    }
  };

  const handleSelectAllInterests = () => {
    setFormData((prev) => {
      const allSelected = SELECTABLE_INTEREST_OPTIONS.every((option) =>
        prev.interests.includes(option)
      );
      const otherSelected = prev.interests.includes(OTHER_INTEREST_VALUE);

      if (allSelected) {
        return {
          ...prev,
          interests: otherSelected ? [OTHER_INTEREST_VALUE] : [],
        };
      }

      return {
        ...prev,
        interests: otherSelected
          ? [...SELECTABLE_INTEREST_OPTIONS, OTHER_INTEREST_VALUE]
          : [...SELECTABLE_INTEREST_OPTIONS],
      };
    });

    if (errors.interests) {
      setErrors((prev) => ({ ...prev, interests: "" }));
    }
  };

  const finishSuccess = () => {
    const payload = pendingSuccess;
    setThankYouOpen(false);
    setPendingSuccess(null);

    if (!payload) return;

    if (onSuccess) {
      onSuccess(payload.data, {
        alreadyRegistered: Boolean(payload.alreadyRegistered),
      });
    } else {
      toast.success(payload.message || "Submission saved successfully!");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      toast.error("Please fix the errors in the form.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await submitFormApi(formData);

      // Reset form on success
      setFormData({
        name: "",
        who_are_you: "",
        whatsapp_number: "",
        age: "",
        residential_area: "",
        pincode: "",
        referral_source: "",
        referral_detail: "",
        interests: [],
        interest_other: "",
      });
      setErrors({});

      setPendingSuccess({
        data: response.data,
        alreadyRegistered: Boolean(response.alreadyRegistered),
        message: response.message,
      });
      setThankYouOpen(true);
    } catch (error) {
      if (error.errors) {
        setErrors(error.errors);
        focusFirstErrorField(error.errors);
      }
      toast.error(
        error.message || "Failed to submit form. Please check details.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentReferralConfig = REFERRAL_INPUT_MAP[formData.referral_source];

  return (
    <div className={`w-full mx-auto relative overflow-hidden ${
      embedded
        ? ''
        : 'max-w-2xl glass-panel p-6 sm:p-8 rounded-2xl border-2 border-gold-500/40 shadow-2xl animate-fade-in'
    }`}>
      {!embedded && (
        <>
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-300 via-gold-500 to-plum-500/70"></div>

          <div className="flex flex-col sm:flex-row items-center sm:items-center gap-5 mb-6 pb-5 border-b-2 border-slate-200 text-center sm:text-left">
            <div className="p-3 sm:p-4 bg-white border-2 border-slate-200 rounded-2xl shrink-0 shadow-md md:self-stretch flex items-center justify-center w-full sm:w-auto max-w-[320px] sm:max-w-none">
              <img
                src={logoImg}
                alt="Viewers24 Logo"
                className="h-28 sm:h-32 md:h-full md:max-h-48 w-auto max-w-full md:max-w-[280px] object-contain"
              />
            </div>
            <div>
              <h2 className="text-sm sm:text-xl font-extrabold text-slate-900 tracking-tight">
                Looking for event info to get connected to Viewers24
              </h2>
              <p className="text-xs sm:text-sm text-gold-700 font-bold mt-1 inline-flex flex-wrap items-center justify-center sm:justify-start gap-x-2 gap-y-1">
                <span>THEATRE</span>
                <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden="true" />
                <span>ART (DANCE, MUSIC)</span>
                <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden="true" />
                <span>DRAMA</span>
                <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden="true" />
                <span>CULTURE</span>
                <span className="h-1 w-1 rounded-full bg-plum-500" aria-hidden="true" />
                <span>LITERATURE</span>
              </p>
              <p className="text-xs sm:text-sm text-slate-900 font-medium mt-1">
                Viewers, who are interested in watching {INTEREST_DESCRIPTION_LIST}{" "}
                etc. We have a platform for knowing up-coming events in nearby
                theatres. The best way to get updates and confirming your chair in
                advance. The platform is associated with number of art directors,
                event organisers and theatre for latest program in your city.
                Henceforth, you will not miss your favourite program anymore.
              </p>
            </div>
          </div>
        </>
      )}

      {embedded && (
        <div className="mb-5 pb-4 border-b border-slate-200">
          <p className="text-sm text-slate-600 leading-relaxed">
            Register to get updates on upcoming theatre, music, drama, and cultural events near you.
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {/* Full Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
          >
            <User className="w-4 h-4 text-gold-600" />
            Full Name <span className="text-rose-600">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Deshmukh"
            className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
              errors.name
                ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
            }`}
          />
          {errors.name && (
            <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
              {errors.name}
            </p>
          )}
        </div>

        {/* Who are you? */}
        <div>
          <label
            htmlFor="who_are_you"
            className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
          >
            <BadgeCheck className="w-4 h-4 text-plum-600" />
            Who are you? <span className="text-rose-600">*</span>
          </label>
          <select
            id="who_are_you"
            name="who_are_you"
            value={formData.who_are_you}
            onChange={handleChange}
            className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold focus:outline-none transition-all shadow-sm ${
              errors.who_are_you
                ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
            }`}
          >
            <option value="" disabled>
              -- Select an option --
            </option>
            {WHO_ARE_YOU_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.who_are_you && (
            <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
              {errors.who_are_you}
            </p>
          )}
        </div>

        {/* WhatsApp Number & Age Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* WhatsApp Number */}
          <div>
            <label
              htmlFor="whatsapp_number"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
            >
              <Phone className="w-4 h-4 text-emerald-600" />
              WhatsApp Number <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              id="whatsapp_number"
              name="whatsapp_number"
              value={formData.whatsapp_number}
              onChange={handleChange}
              placeholder="e.g. +91 98230 12345"
              className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                errors.whatsapp_number
                  ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              }`}
            />
            {errors.whatsapp_number && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.whatsapp_number}
              </p>
            )}
          </div>

          {/* Age */}
          <div>
            <label
              htmlFor="age"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
            >
              <Calendar className="w-4 h-4 text-gold-600" />
              Age <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              id="age"
              name="age"
              maxLength="3"
              value={formData.age}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                setFormData((prev) => ({ ...prev, age: value }));

                if (errors.age) {
                  setErrors((prev) => ({ ...prev, age: "" }));
                }
              }}
              placeholder="e.g. 25"
              className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                errors.age
                  ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              }`}
            />
            {errors.age && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.age}
              </p>
            )}
          </div>
        </div>

        {/* Residential Area & Pincode Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
          {/* Residential Area */}
          <div className="sm:col-span-7">
            <label
              htmlFor="residential_area"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
            >
              <MapPin className="w-4 h-4 text-amber-600" />
              Residential Area <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              id="residential_area"
              name="residential_area"
              value={formData.residential_area}
              onChange={handleChange}
              placeholder="e.g. Naupada, Waghbil"
              className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                errors.residential_area
                  ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              }`}
            />
            {errors.residential_area && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.residential_area}
              </p>
            )}
          </div>

          {/* Pincode */}
          <div className="sm:col-span-5">
            <label
              htmlFor="pincode"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
            >
              <Hash className="w-4 h-4 text-sky-600" />
              Pincode <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              id="pincode"
              name="pincode"
              maxLength="6"
              value={formData.pincode}
              onChange={handleChange}
              placeholder="e.g. 400028"
              className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                errors.pincode
                  ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              }`}
            />
            {errors.pincode && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.pincode}
              </p>
            )}
          </div>
        </div>

        {/* How did you hear about us? (Referral Dropdown) */}
        <div className="space-y-4 pt-2 border-t border-slate-200">
          <div>
            <label
              htmlFor="referral_source"
              className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
            >
              <Share2 className="w-4 h-4 text-indigo-600" />
              How did you hear about us? <span className="text-rose-600">*</span>
            </label>
            <select
              id="referral_source"
              name="referral_source"
              value={formData.referral_source}
              onChange={handleReferralSourceChange}
              className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold focus:outline-none transition-all shadow-sm ${
                errors.referral_source
                  ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                  : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              }`}
            >
              <option value="" disabled>
                -- Select Referral Source --
              </option>
              {REFERRAL_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.value}
                </option>
              ))}
            </select>
            {errors.referral_source && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.referral_source}
              </p>
            )}
          </div>

          {/* Conditional Input Field depending on selected Referral Source */}
          {currentReferralConfig && currentReferralConfig.required && (
            <div className="animate-fade-in">
              <label
                htmlFor="referral_detail"
                className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                {currentReferralConfig.label} <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                id="referral_detail"
                name="referral_detail"
                value={formData.referral_detail}
                onChange={handleChange}
                placeholder={currentReferralConfig.placeholder}
                maxLength={255}
                className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                  errors.referral_detail
                    ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
                }`}
              />
              {errors.referral_detail && (
                <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                  {errors.referral_detail}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Your Interests (multi-select) */}
        <div id="interests" className="space-y-4 pt-2 border-t border-slate-200 scroll-mt-24">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-500" />
              Your Interests <span className="text-rose-600">*</span>
            </label>
            <p className="text-xs text-slate-500 mb-3">
              Select one or more options that match what you enjoy watching.
            </p>
            <div
              className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl border-2 ${
                errors.interests
                  ? "border-rose-500 bg-rose-50/40"
                  : "border-slate-200 bg-slate-50/60"
              }`}
            >
              <label
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                  allInterestsSelected
                    ? "border-gold-500 bg-amber-50 text-slate-900"
                    : "border-slate-200 bg-white text-slate-700 hover:border-gold-400"
                }`}
              >
                <input
                  type="checkbox"
                  checked={allInterestsSelected}
                  ref={(el) => {
                    if (el) {
                      el.indeterminate =
                        selectedPresetCount > 0 && !allInterestsSelected;
                    }
                  }}
                  onChange={handleSelectAllInterests}
                  className="w-4 h-4 accent-amber-600 shrink-0"
                />
                <span className="text-sm font-semibold">Select All</span>
              </label>
              {INTEREST_OPTIONS.map((option) => {
                const isChecked = formData.interests.includes(option);
                return (
                  <label
                    key={option}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 cursor-pointer transition-all ${
                      isChecked
                        ? "border-gold-500 bg-amber-50 text-slate-900"
                        : "border-slate-200 bg-white text-slate-700 hover:border-gold-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleInterestToggle(option)}
                      className="w-4 h-4 accent-amber-600 shrink-0"
                    />
                    <span className="text-sm font-semibold">
                      {formatInterestLabel(option)}
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.interests && (
              <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                {errors.interests}
              </p>
            )}
          </div>

          {formData.interests.includes(OTHER_INTEREST_VALUE) && (
            <div className="animate-fade-in">
              <label
                htmlFor="interest_other"
                className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-2 flex items-center gap-2"
              >
                <HelpCircle className="w-4 h-4 text-amber-600" />
                Please specify other interest <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                id="interest_other"
                name="interest_other"
                value={formData.interest_other}
                onChange={handleChange}
                placeholder="e.g. Folk dance, Magic show"
                className={`w-full px-4 py-3 bg-white border-2 rounded-xl text-slate-900 font-semibold placeholder-slate-400 focus:outline-none transition-all shadow-sm ${
                  errors.interest_other
                    ? "border-rose-500 focus:ring-2 focus:ring-rose-500/20"
                    : "border-slate-300 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
                }`}
              />
              {errors.interest_other && (
                <p className="mt-1.5 text-xs text-rose-600 font-bold animate-slide-down">
                  {errors.interest_other}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Centered Action Button */}
        <div className="flex items-center justify-center pt-4 border-t-2 border-slate-200">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gold-btn text-white font-extrabold text-sm shadow-lg shadow-gold-500/25 transition-all transform active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Submitting...
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                SUBMIT
              </>
            )}
          </button>
        </div>
      </form>

      {thankYouOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
          <button
            type="button"
            className="absolute inset-0 bg-slate-900/55 backdrop-blur-sm"
            onClick={finishSuccess}
            aria-label="Close thank you message"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="thank-you-title"
            className="relative w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl animate-slide-up text-center"
          >
            <button
              type="button"
              onClick={finishSuccess}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 id="thank-you-title" className="text-xl font-extrabold text-slate-900">
              Thank You Registration
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              {pendingSuccess?.alreadyRegistered
                ? "You are already registered with Viewers24. Welcome back!"
                : "Your registration was successful. Welcome to Viewers24!"}
            </p>
            <button
              type="button"
              onClick={finishSuccess}
              className="mt-6 w-full rounded-xl bg-gold-btn px-4 py-3 text-sm font-bold text-white shadow-lg"
            >
              Continue
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
