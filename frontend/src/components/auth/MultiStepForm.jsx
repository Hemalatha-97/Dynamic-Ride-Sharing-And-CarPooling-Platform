import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FaUser, FaMapMarkerAlt, FaGraduationCap, FaFileUpload,
    FaCheck, FaChevronRight, FaChevronLeft, FaCar, FaIdCard, FaUniversity
} from 'react-icons/fa';
import axios from 'axios';
import { authService } from '../../services/api';

const MultiStepForm = () => {
    const navigate = useNavigate();
    const [role, setRole] = useState('USER'); // 'USER' or 'DRIVER'
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState({});

    const [showSuccessModal, setShowSuccessModal] = useState(false);

    // Form State
    const [formData, setFormData] = useState({
        // Step 1: Personal
        firstName: '',
        lastName: '',
        email: '',
        // password removed as per new flow
        phone: '',
        dob: '',
        gender: 'Male',
        // Step 2: Address
        address: '',
        city: '',
        state: '',
        country: '',
        pincode: '',
        // Step 3: Education
        school10th: '',
        year10th: '',
        percentage10th: '',
        college12th: '',
        year12th: '',
        percentage12th: '',
        gradCollege: '',
        gradYear: '',
        gradPercentage: '',
        // Step 4: Documents
        documents: [] // { docType: string, base64Content: string, fileName: string }
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        // Clear specific error on change if needed, presently we only validate on submit
        if (validationErrors[e.target.name]) {
            setValidationErrors({ ...validationErrors, [e.target.name]: null });
        }
    };

    const steps = [
        { id: 1, title: 'Personal', subtitle: 'Identify yourself', icon: <FaUser /> },
        { id: 2, title: 'Address', subtitle: 'Where do you live?', icon: <FaMapMarkerAlt /> },
        { id: 3, title: 'Education', subtitle: 'Academic history', icon: <FaGraduationCap /> },
        { id: 4, title: 'Verify', subtitle: 'Identity Proof', icon: <FaFileUpload /> }
    ];

    // Handle File Upload & Convert to Base64
    const handleFileChange = async (e, docType) => {
        const file = e.target.files[0];
        if (file) {
            // Efficiency: Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                alert("File is too large. Maximum size is 5MB.");
                return;
            }

            try {
                const base64 = await convertToBase64(file);
                const newDoc = {
                    docType: docType,
                    base64Content: base64.split(',')[1],
                    fileName: file.name
                };

                const updatedDocs = formData.documents.filter(d => d.docType !== docType);
                setFormData({ ...formData, documents: [...updatedDocs, newDoc] });

                if (validationErrors.documents) {
                    setValidationErrors({ ...validationErrors, documents: null });
                }
            } catch (err) {
                console.error("File upload error:", err);
                alert("Error processing file upload");
            }
        }
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = error => reject(error);
        });
    };

    const validateFinal = () => {
        const errors = {};

        // Step 1
        // Step 1
        if (!formData.firstName) errors.firstName = "First Name is required";
        if (!formData.lastName) errors.lastName = "Last Name is required";
        if (!formData.email) errors.email = "Email is required";
        // Password validation removed
        if (!formData.phone) errors.phone = "Phone is required";

        // Step 2
        if (!formData.address) errors.address = "Address is required";
        if (!formData.city) errors.city = "City is required";
        if (!formData.state) errors.state = "State is required";
        if (!formData.country) errors.country = "Country is required";
        if (!formData.pincode) errors.pincode = "Pincode is required";

        // Step 3 - Education (Basic check that at least one field is filled or all? User said "Add Education Details", implies mandatory?)
        // Let's make fields mandatory for a "Corporate" feel
        if (!formData.school10th) errors.school10th = "School Name is required";
        if (!formData.year10th) errors.year10th = "Passing Year is required";
        if (!formData.percentage10th) errors.percentage10th = "Percentage is required";

        if (!formData.college12th) errors.college12th = "College Name is required";
        if (!formData.year12th) errors.year12th = "Passing Year is required";
        if (!formData.percentage12th) errors.percentage12th = "Percentage is required";

        if (!formData.gradCollege) errors.gradCollege = "College Name is required";
        if (!formData.gradYear) errors.gradYear = "Passing Year is required";
        if (!formData.gradPercentage) errors.gradPercentage = "Percentage is required";

        // Step 4
        const hasAadhaar = formData.documents.some(d => d.docType === 'AADHAAR');
        if (!hasAadhaar) errors.documents = "Aadhaar/PAN Card upload is required";

        return errors;
    };

    const handleNext = () => setStep((prev) => Math.min(prev + 1, steps.length));
    const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));
    const handleStepClick = (sId) => setStep(sId);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const errors = validateFinal();
        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            // Auto navigate to the first step with error? Or just show global error?
            // Let's show a global error message and let user find the red fields.
            // Also if error is in previous step, user might not see it. 
            // Better to jump to the first step with error.
            if (errors.firstName || errors.lastName || errors.email || errors.phone) setStep(1);
            else if (errors.address || errors.city || errors.pincode) setStep(2);
            else if (errors.school10th || errors.gradCollege) setStep(3);
            else if (errors.documents) setStep(4);

            setError("Please fill all required fields correctly.");
            return;
        }

        setLoading(true);
        setError('');
        setValidationErrors({});

        try {
            if (role === 'DRIVER') {
                await authService.registerDriver(formData);
            } else {
                await authService.registerPassenger(formData);
            }
            if (role === 'DRIVER') {
                await authService.registerDriver(formData);
            } else {
                await authService.registerPassenger(formData);
            }

            // Show success message and redirect
            setShowSuccessModal(true);
            setTimeout(() => {
                navigate('/login');
            }, 3000);
        } catch (err) {
            console.error("Registration Error:", err);
            let errMsg = "Registration failed. Please try again.";

            if (err.response) {
                // Check if it's a validation error map
                if (err.response.data && err.response.data.message) {
                    errMsg = err.response.data.message;
                } else if (err.response.data && typeof err.response.data === 'string') {
                    errMsg = err.response.data;
                }
            } else if (err.request) {
                errMsg = "No response from server. Please check your connection.";
            }

            setError(errMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 md:p-8 font-sans">
            <SuccessModal show={showSuccessModal} />
            <div className="flex w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden min-h-[700px] border border-slate-200">

                {/* LEFT SIDEBAR - Dark Corporate Theme */}
                <div className="w-1/3 bg-slate-900 text-white p-10 flex flex-col justify-between relative">
                    {/* Logo area */}
                    <div className="flex items-center gap-3 mb-16">
                        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/50">
                            <FaCar className="text-white text-lg" />
                        </div>
                        <span className="text-2xl font-bold tracking-tight">Dynamic<span className="text-blue-500">Ride</span></span>
                    </div>

                    {/* Stepper */}
                    <div className="flex-1 relative pl-2">
                        {/* Vertical Line */}
                        <div className="absolute left-[9px] top-2 bottom-20 w-0.5 bg-slate-700/50"></div>

                        <div className="space-y-12 relative">
                            {steps.map((s) => (
                                <div key={s.id} onClick={() => handleStepClick(s.id)} className="group flex items-start cursor-pointer relative">
                                    {/* Circle Indicator */}
                                    <div className={`relative z-10 w-5 h-5 rounded-full border-2 transition-all duration-300 mt-1 flex-shrink-0 flex items-center justify-center ${step === s.id ? 'bg-blue-600 border-blue-600 shadow-[0_0_15px_rgba(37,99,235,0.5)] scale-110' :
                                        step > s.id ? 'bg-blue-500 border-blue-500' :
                                            'bg-slate-900 border-slate-600 group-hover:border-slate-400'
                                        }`}>
                                        {step > s.id && <FaCheck className="text-[10px] text-white" />}
                                        {step === s.id && <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></div>}
                                    </div>

                                    {/* Text */}
                                    <div className="ml-6 transition-all duration-300">
                                        <p className={`text-[11px] font-bold tracking-wider uppercase mb-1 transition-colors ${step === s.id ? 'text-blue-400' : 'text-slate-500'}`}>
                                            Step 0{s.id}
                                        </p>
                                        <h4 className={`text-base font-semibold transition-colors ${step === s.id ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>
                                            {s.title}
                                        </h4>
                                        <p className="text-xs text-slate-500 mt-0.5 hidden lg:block">{s.subtitle}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Footer Info */}
                    <div className="mt-8 pt-8 border-t border-slate-800">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex -space-x-2">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-xs text-slate-400">
                                        <FaUser />
                                    </div>
                                ))}
                            </div>
                            <span className="text-xs text-slate-400 font-medium">Join 50k+ users</span>
                        </div>
                        <p className="text-[10px] text-slate-600">© 2026 DynamicRide Inc. <br />Professional Transportation Network</p>
                    </div>
                </div>

                {/* RIGHT CONTENT */}
                <div className="w-2/3 bg-white p-12 md:p-16 flex flex-col relative">
                    <div className="max-w-2xl mx-auto w-full h-full flex flex-col">

                        {/* Top Control Bar */}
                        <div className="flex justify-between items-start mb-10">
                            <div>
                                <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Create Account</h1>
                                <p className="text-slate-500 font-medium">Complete the steps below to get started.</p>
                            </div>

                            {/* Role Toggle */}
                            <div className="bg-slate-100 p-1 rounded-lg flex items-center">
                                <button
                                    onClick={() => { setRole('USER'); setStep(1); }}
                                    className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${role === 'USER' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Passenger
                                </button>
                                <button
                                    onClick={() => { setRole('DRIVER'); setStep(1); }}
                                    className={`px-4 py-2 rounded-md text-xs font-bold transition-all ${role === 'DRIVER' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                >
                                    Driver
                                </button>
                            </div>
                        </div>

                        {/* Global Error Banner */}
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded-r shadow-sm mb-6 flex items-start gap-3">
                                <div className="mt-0.5 font-bold">!</div>
                                <div className="text-sm font-medium">{error}</div>
                            </div>
                        )}

                        {/* Scrollable Form Area */}
                        <div className="flex-1 overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                            <form onSubmit={handleSubmit} className="space-y-6 pb-4">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={step}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {/* --- STEP 1: PERSONAL --- */}
                                        {step === 1 && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <Input label="First Name" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="First Name" error={validationErrors.firstName} />
                                                <Input label="Last Name" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Last Name" error={validationErrors.lastName} />
                                                <Input label="Email Address" type="email" name="email" value={formData.email} onChange={handleChange} placeholder="name@company.com" colSpan={2} error={validationErrors.email} />
                                                {/* Password field removed */}
                                                <Input label="Phone Number" name="phone" value={formData.phone} onChange={handleChange} placeholder="+1 (555) 000-0000" error={validationErrors.phone} />
                                                <Input label="Date of Birth" type="date" name="dob" value={formData.dob} onChange={handleChange} />
                                                <Select label="Gender" name="gender" value={formData.gender} onChange={handleChange} options={['Male', 'Female', 'Other']} />
                                            </div>
                                        )}

                                        {/* --- STEP 2: ADDRESS --- */}
                                        {step === 2 && (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                                <Input label="Address Line 1" name="address" value={formData.address} onChange={handleChange} placeholder="Street address, P.O. box" colSpan={2} error={validationErrors.address} />
                                                <Input label="City" name="city" value={formData.city} onChange={handleChange} placeholder="City" error={validationErrors.city} />
                                                <Input label="Pincode" name="pincode" value={formData.pincode} onChange={handleChange} placeholder="ZIP / Postal code" error={validationErrors.pincode} />
                                                <Input label="State / Province" name="state" value={formData.state} onChange={handleChange} placeholder="State" error={validationErrors.state} />
                                                <Input label="Country" name="country" value={formData.country} onChange={handleChange} placeholder="Country" error={validationErrors.country} />
                                            </div>
                                        )}

                                        {/* --- STEP 3: EDUCATION (NEW) --- */}
                                        {step === 3 && (
                                            <div className="space-y-8">
                                                <SectionHeader title="10th Standard Details" icon={<FaUniversity />} />
                                                <div className="grid grid-cols-3 gap-4">
                                                    <Input label="School Name" name="school10th" value={formData.school10th} onChange={handleChange} error={validationErrors.school10th} className="col-span-3 md:col-span-1" />
                                                    <Input label="Passing Year" name="year10th" value={formData.year10th} onChange={handleChange} error={validationErrors.year10th} />
                                                    <Input label="Percentage / CGPA" name="percentage10th" value={formData.percentage10th} onChange={handleChange} error={validationErrors.percentage10th} />
                                                </div>

                                                <SectionHeader title="12th Standard Details" icon={<FaUniversity />} />
                                                <div className="grid grid-cols-3 gap-4">
                                                    <Input label="College Name" name="college12th" value={formData.college12th} onChange={handleChange} error={validationErrors.college12th} className="col-span-3 md:col-span-1" />
                                                    <Input label="Passing Year" name="year12th" value={formData.year12th} onChange={handleChange} error={validationErrors.year12th} />
                                                    <Input label="Percentage / CGPA" name="percentage12th" value={formData.percentage12th} onChange={handleChange} error={validationErrors.percentage12th} />
                                                </div>

                                                <SectionHeader title="Graduation Details" icon={<FaGraduationCap />} />
                                                <div className="grid grid-cols-3 gap-4">
                                                    <Input label="University / College" name="gradCollege" value={formData.gradCollege} onChange={handleChange} error={validationErrors.gradCollege} className="col-span-3 md:col-span-1" />
                                                    <Input label="Passing Year" name="gradYear" value={formData.gradYear} onChange={handleChange} error={validationErrors.gradYear} />
                                                    <Input label="Percentage / CGPA" name="gradPercentage" value={formData.gradPercentage} onChange={handleChange} error={validationErrors.gradPercentage} />
                                                </div>
                                            </div>
                                        )}

                                        {/* --- STEP 4: DOCUMENTS --- */}
                                        {step === 4 && (
                                            <div className="space-y-6">
                                                <div className="flex items-center gap-3 mb-2 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                                    <FaIdCard className="text-blue-600 text-xl" />
                                                    <div>
                                                        <h4 className="font-bold text-slate-800 text-sm">Identity Verification</h4>
                                                        <p className="text-xs text-slate-500">Please upload a valid government ID (Aadhaar, PAN, etc.)</p>
                                                    </div>
                                                </div>

                                                {/* File Upload Card - Aadhaar */}
                                                <div className={`relative group border-2 border-dashed rounded-2xl p-6 transition-all cursor-pointer bg-slate-50/50 flex flex-col items-center justify-center text-center gap-3 ${validationErrors.documents ? 'border-red-300 bg-red-50/10' : 'border-slate-300 hover:border-blue-500 hover:bg-blue-50/10'
                                                    }`}>
                                                    <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" onChange={(e) => handleFileChange(e, 'AADHAAR')} />

                                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors shadow-sm ${formData.documents.find(d => d.docType === 'AADHAAR')
                                                        ? 'bg-green-100 text-green-600'
                                                        : 'bg-white text-slate-400 group-hover:text-blue-500 group-hover:shadow'
                                                        }`}>
                                                        {formData.documents.find(d => d.docType === 'AADHAAR') ? <FaCheck className="text-xl" /> : <FaFileUpload className="text-xl" />}
                                                    </div>

                                                    <div>
                                                        <h5 className="text-sm font-bold text-slate-700 group-hover:text-blue-700 transition-colors">
                                                            {formData.documents.find(d => d.docType === 'AADHAAR') ? 'Document Uploaded' : 'Upload Aadhaar / PAN Card'}
                                                        </h5>
                                                        <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                                                            {formData.documents.find(d => d.docType === 'AADHAAR')
                                                                ? <span className="text-green-600 font-medium">{formData.documents.find(d => d.docType === 'AADHAAR').fileName}</span>
                                                                : "Click to select a file (PDF, JPG, PNG)"}
                                                        </p>
                                                    </div>
                                                </div>

                                                {validationErrors.documents && (
                                                    <p className="text-xs text-red-500 font-bold text-center">{validationErrors.documents}</p>
                                                )}

                                            </div>
                                        )}
                                    </motion.div>
                                </AnimatePresence>
                            </form>
                        </div>

                        {/* Footer / Buttons */}
                        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
                            {step > 1 ? (
                                <button type="button" onClick={handleBack} className="text-slate-500 hover:text-slate-800 font-bold text-sm flex items-center gap-2 transition-colors px-4 py-2 rounded-lg hover:bg-slate-100">
                                    <FaChevronLeft className="text-xs" /> Back
                                </button>
                            ) : <div></div>}

                            {step < steps.length ? (
                                <button type="button" onClick={handleNext} className="bg-slate-900 text-white px-8 py-3 rounded-xl font-bold text-sm hover:bg-slate-800 transition shadow-lg shadow-slate-900/10 flex items-center gap-2">
                                    Next Step <FaChevronRight className="text-xs opacity-60" />
                                </button>
                            ) : (
                                <button
                                    onClick={handleSubmit}
                                    disabled={loading}
                                    className="bg-blue-600 text-white px-10 py-3 rounded-xl font-bold text-sm hover:bg-blue-700 hover:shadow-lg hover:shadow-blue-600/30 transition transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {loading ? 'Processing...' : 'Complete Registration'} <FaCheck className="text-xs" />
                                </button>
                            )}
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

// UI Components
const Input = ({ label, type = "text", name, value, onChange, placeholder, colSpan = 1, error, className }) => (
    <div className={`w-full ${colSpan === 2 ? 'md:col-span-2' : ''} ${className}`}>
        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide opacity-80">{label}</label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className={`w-full bg-slate-50 border ${error ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-100 focus:border-blue-500'} text-slate-800 rounded-xl px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 outline-none transition-all placeholder-slate-400`}
            placeholder={placeholder}
        />
        {error && <p className="text-[10px] text-red-500 font-bold mt-1 ml-1">{error}</p>}
    </div>
);

const Select = ({ label, name, value, onChange, options }) => (
    <div className="w-full">
        <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wide opacity-80">{label}</label>
        <div className="relative">
            <select
                name={name}
                value={value}
                onChange={onChange}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl appearance-none px-4 py-3 text-sm font-medium focus:bg-white focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
            >
                {options.map(opt => <option key={opt}>{opt}</option>)}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <FaChevronRight className="rotate-90 text-xs" />
            </div>
        </div>
    </div>
);

const SectionHeader = ({ title, icon }) => (
    <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-100">
        <span className="text-blue-500">{icon}</span>
        <h5 className="text-sm font-bold text-slate-800">{title}</h5>
    </div>
);

const SuccessModal = ({ show }) => {
    return (
        <AnimatePresence>
            {show && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full text-center relative overflow-hidden"
                    >
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <FaCheck className="text-4xl text-green-600" />
                        </div>
                        <h2 className="text-2xl font-black text-slate-800 mb-2">Registration Successful!</h2>
                        <p className="text-slate-500 mb-6">
                            Your account has been created. <br />
                            <span className="font-semibold text-slate-700">Please wait for admin approval.</span>
                        </p>
                        <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: "0%" }}
                                animate={{ width: "100%" }}
                                transition={{ duration: 3 }}
                                className="h-full bg-blue-500"
                            />
                        </div>
                        <p className="text-xs text-slate-400 mt-4">Redirecting to login...</p>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default MultiStepForm;
