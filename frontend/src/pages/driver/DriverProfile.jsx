import React, { useState, useEffect } from 'react';
import { FaUserCircle, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCar, FaIdCard, FaStar, FaPen } from 'react-icons/fa';
import { driverService } from '../../services/api';
import UpdateDocumentsModal from '../../components/driver/UpdateDocumentsModal';
import EditProfileModal from '../../components/common/EditProfileModal';

const DriverProfile = () => {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);

    const handleSaveProfile = async (updatedData) => {
        const response = await driverService.updateProfile(updatedData);
        if (response.data.success) {
            // Refresh profile or update local state
            setDriver(prev => ({ ...prev, ...updatedData }));
            // Optionally fetch fresh from API to be sure
            const fresh = await driverService.getProfile();
            if (fresh.data.success) setDriver(fresh.data.data);
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await driverService.getProfile();
                if (response.data.success) {
                    setDriver(response.data.data);
                }
            } catch (err) {
                console.error("Failed to fetch driver profile", err);
                setError(err.response?.data?.message || "Failed to load profile");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error || !driver) {
        return (
            <div className="max-w-2xl mx-auto text-center mt-10 p-8 bg-slate-800 rounded-2xl border border-slate-700">
                <div className="inline-block p-4 rounded-full bg-red-500/10 text-red-500 mb-4">
                    <FaUserCircle className="text-4xl" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Profile Not Found</h3>
                <p className="text-slate-400 mb-6">
                    {error || "Profile data is missing. This may be due to an incomplete registration. Please try registering again with the same email, or contact support."}
                </p>
                <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                >
                    Retry Loading
                </button>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-white mb-6">My Driver Profile</h2>

            <div className="bg-slate-800 p-8 rounded-2xl shadow-xl border border-slate-700 relative overflow-hidden">
                {/* Background decorative element */}
                <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-teal-600 to-blue-600 opacity-20"></div>

                <div className="relative flex flex-col items-center mb-8">
                    <div className="w-28 h-28 bg-slate-700 rounded-full flex items-center justify-center mb-4 text-slate-400 border-4 border-slate-800 shadow-lg relative z-10">
                        <FaUserCircle className="text-7xl" />
                        <button className="absolute bottom-1 right-1 bg-teal-500 p-2 rounded-full text-white hover:bg-teal-400 transition shadow-lg">
                            <FaPen className="text-xs" />
                        </button>
                    </div>
                    <h2 className="text-3xl font-bold text-white">{driver.firstName} {driver.lastName}</h2>
                    <div className="flex items-center gap-3 mt-3">
                        <span className="bg-teal-500/20 text-teal-300 px-4 py-1.5 rounded-full text-sm font-medium border border-teal-500/30">
                            {driver.status === 'APPROVED' ? 'Verified Driver' : driver.status}
                        </span>
                        <span className="flex items-center gap-1 bg-yellow-500/20 text-yellow-300 px-4 py-1.5 rounded-full text-sm font-medium border border-yellow-500/30">
                            <FaStar className="text-yellow-400" /> 4.8
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Personal Info */}
                    <div className="space-y-4">
                        <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">Personal Details</h3>

                        <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-blue-400 mr-3">
                                <FaEnvelope />
                            </div>
                            <div className="overflow-hidden">
                                <p className="text-xs text-slate-400">Email</p>
                                <p className="font-medium text-white truncate">{driver.email}</p>
                            </div>
                        </div>

                        <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-green-400 mr-3">
                                <FaPhone />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Phone</p>
                                <p className="font-medium text-white">{driver.phone}</p>
                            </div>
                        </div>

                        <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-red-400 mr-3">
                                <FaMapMarkerAlt />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Address</p>
                                <p className="font-medium text-white">
                                    {driver.houseNumber ? `${driver.houseNumber}, ` : ''}
                                    {driver.address ? `${driver.address}, ` : ''}
                                    {driver.city ? `${driver.city}, ` : ''}
                                    {driver.state ? `${driver.state}` : ''}
                                    {driver.pincode ? ` - ${driver.pincode}` : ''}
                                </p>
                            </div>
                        </div>

                        {/* New Fields: Gender, DOB if available */}
                        {(driver.gender || driver.dob) && (
                            <div className="grid grid-cols-2 gap-4">
                                {driver.gender && (
                                    <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                                        <div>
                                            <p className="text-xs text-slate-400">Gender</p>
                                            <p className="font-medium text-white capitalize">{driver.gender}</p>
                                        </div>
                                    </div>
                                )}
                                {driver.dob && (
                                    <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                                        <div>
                                            <p className="text-xs text-slate-400">DOB</p>
                                            <p className="font-medium text-white">{driver.dob}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Driver Info */}
                    <div className="space-y-4">
                        <h3 className="text-slate-400 text-sm font-semibold uppercase tracking-wider mb-2">Vehicle & License</h3>

                        <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-teal-400 mr-3">
                                <FaCar />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">Vehicle Model</p>
                                <p className="font-medium text-white">{driver.vehicleDetails || 'Not Provided'}</p>
                            </div>
                        </div>

                        <div className="group flex items-center p-3 bg-slate-700/50 rounded-xl border border-slate-600/50">
                            <div className="w-10 h-10 bg-slate-800 rounded-lg flex items-center justify-center text-purple-400 mr-3">
                                <FaIdCard />
                            </div>
                            <div>
                                <p className="text-xs text-slate-400">License Number</p>
                                <p className="font-medium text-white">{driver.licenseNumber || 'Not Provided'}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-700 flex gap-4">
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-500 transition shadow-lg shadow-blue-900/20"
                    >
                        Edit Profile
                    </button>
                    <button
                        onClick={() => setIsDocsModalOpen(true)}
                        className="flex-1 bg-slate-700 text-white py-3 rounded-xl font-bold hover:bg-slate-600 transition border border-slate-600"
                    >
                        Update Documents
                    </button>
                </div>
            </div>

            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                initialData={driver}
                onSave={handleSaveProfile}
                isDriver={true}
            />

            <UpdateDocumentsModal
                isOpen={isDocsModalOpen}
                onClose={() => setIsDocsModalOpen(false)}
                onSuccess={() => {
                    // Optionally refresh profile to show new docs status if we had that in UI
                    // For now just closing modal is enough as success msg is shown in modal
                }}
            />
        </div>
    );
};

export default DriverProfile;
