import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaPen } from 'react-icons/fa';
import api, { authService } from '../../services/api';
import EditProfileModal from '../../components/common/EditProfileModal';

const UserProfile = () => {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const handleSaveProfile = async (updatedData) => {
        await authService.updateProfile(updatedData);
        // Refresh profile
        const response = await authService.getProfile();
        if (response.data.success) {
            setProfile(response.data.data);
        }
    };

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await authService.getProfile();
                if (response.data.success) {
                    setProfile(response.data.data);
                } else {
                    // Fallback to user context if API fails but we have some data
                    setProfile({
                        fullName: user?.fullName || 'User',
                        email: user?.email || '',
                        phone: user?.phone || 'N/A',
                        address: user?.address || 'N/A',
                        role: user?.role || 'PASSENGER'
                    });
                }
            } catch (error) {
                console.error("Failed to fetch profile", error);
                // Fallback
                setProfile({
                    fullName: user?.fullName || 'User',
                    email: user?.email || '',
                    phone: user?.phone || 'N/A',
                    address: user?.address || 'N/A',
                    role: user?.role || 'PASSENGER'
                });
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [user]);

    if (loading) {
        return <div className="flex justify-center items-center h-full text-slate-500">Loading profile...</div>;
    }

    if (!profile) {
        return <div className="text-center mt-10 text-red-500">Failed to load profile. Please log in again.</div>;
    }

    return (
        <div className="max-w-2xl mx-auto pt-10">
            <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
                {/* Header Profile Section */}
                <div className="bg-slate-900 px-8 py-10 text-center relative">
                    <div className="relative inline-block">
                        <div className="w-24 h-24 bg-slate-700 rounded-full flex items-center justify-center text-slate-300 text-4xl font-bold border-4 border-slate-800 shadow-2xl">
                            <FaUser />
                        </div>
                        <button className="absolute bottom-0 right-0 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-500 transition shadow-lg border-2 border-slate-900">
                            <FaPen size={12} />
                        </button>
                    </div>
                    <h2 className="text-2xl font-bold text-white mt-4">{profile.fullName}</h2>
                    <span className="inline-block bg-slate-800 text-blue-400 text-xs font-bold px-3 py-1 rounded-full mt-2 uppercase tracking-wider border border-slate-700">
                        {profile.role}
                    </span>
                </div>

                {/* Details Section */}
                <div className="p-8 space-y-6">
                    {/* Email */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-4 transition hover:border-blue-200 hover:shadow-sm group">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                            <FaEnvelope />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Email Address</p>
                            <p className="text-slate-800 font-medium">{profile.email}</p>
                        </div>
                    </div>

                    {/* Phone */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-4 transition hover:border-green-200 hover:shadow-sm group">
                        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 group-hover:bg-green-600 group-hover:text-white transition">
                            <FaPhone />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Phone Number</p>
                            <p className="text-slate-800 font-medium">{profile.phone}</p>
                        </div>
                    </div>

                    {/* Address */}
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-4 transition hover:border-purple-200 hover:shadow-sm group">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
                            <FaMapMarkerAlt />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Address</p>
                            <p className="text-slate-800 font-medium">{profile.address}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="px-8 pb-8">
                    <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="w-full py-3 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-600/30"
                    >
                        Edit Profile Details
                    </button>
                    {/* Logout button handled by sidebar usually, but can be added here if requested */}
                </div>
            </div>

            <EditProfileModal
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                initialData={profile}
                onSave={handleSaveProfile}
                isDriver={false}
            />
        </div>
    );
};

export default UserProfile;
