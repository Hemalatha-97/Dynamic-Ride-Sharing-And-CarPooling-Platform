import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { driverService, vehicleService } from '../../services/api';
import UpdateDocumentsModal from '../../components/driver/UpdateDocumentsModal';
import { useToast } from '../../context/ToastContext';
import EditProfileModal from '../../components/common/EditProfileModal';
import AddVehicleModal from '../../components/driver/AddVehicleModal';
import StatusModal from '../../components/common/StatusModal';
import { FaUserCircle, FaEnvelope, FaPhone, FaMapMarkerAlt, FaCar, FaIdCard, FaStar, FaPen, FaMotorcycle, FaTimes, FaShieldAlt, FaBriefcase, FaUserCheck } from 'react-icons/fa';

const DriverProfile = () => {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);
    const [isAddVehicleModalOpen, setIsAddVehicleModalOpen] = useState(false);
    const [deleteModal, setDeleteModal] = useState({ isOpen: false, vehicleId: null });
    const { showToast } = useToast();

    const refreshProfile = async () => {
        try {
            const fresh = await driverService.getProfile();
            if (fresh.data.success) setDriver(fresh.data.data);
        } catch (err) {
            console.error("Failed to refresh profile", err);
        }
    };

    const handleSaveProfile = async (updatedData) => {
        const response = await driverService.updateProfile(updatedData);
        if (response.data.success) {
            setDriver(prev => ({ ...prev, ...updatedData }));
            refreshProfile();
        }
    };

    const handleDeleteVehicle = (id) => {
        setDeleteModal({ isOpen: true, vehicleId: id });
    };

    const confirmDeleteVehicle = async () => {
        const id = deleteModal.vehicleId;
        setDeleteModal({ isOpen: false, vehicleId: null });
        try {
            const res = await vehicleService.deleteVehicle(id);
            if (res.data.success) {
                showToast("Vehicle removed successfully", 'success');
                refreshProfile();
            }
        } catch (err) {
            showToast("Failed to delete vehicle", 'error');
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
        <div className="max-w-4xl mx-auto space-y-8 pb-10">
            {/* 1️⃣ PREMIUM PROFILE HEADER */}
            <div className="bg-slate-900 rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-800 relative group">
                <div className="absolute top-0 left-0 w-full h-40 bg-gradient-to-r from-blue-600 to-indigo-700 opacity-20"></div>
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl"></div>

                <div className="relative p-8 pt-12 flex flex-col items-center">
                    {/* Avatar with Edit Overlay */}
                    <div className="relative mb-6">
                        <div className="w-32 h-32 rounded-[2.5rem] bg-slate-800 border-4 border-slate-900 shadow-2xl flex items-center justify-center text-slate-600 relative overflow-hidden group/avatar">
                            {driver.profileImage ? (
                                <img src={driver.profileImage} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <FaUserCircle className="text-8xl" />
                            )}
                            <button className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity">
                                <FaPen className="text-white text-sm" />
                            </button>
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 border-4 border-slate-900 rounded-2xl flex items-center justify-center text-white text-xs shadow-lg">
                            <FaUserCheck />
                        </div>
                    </div>

                    <h2 className="text-4xl font-black text-white tracking-tight mb-2 uppercase">{driver.firstName} {driver.lastName}</h2>

                    <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
                        <span className="flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest">
                            <FaShieldAlt className="text-sm" /> {driver.status === 'APPROVED' ? 'Verified Partner' : driver.status}
                        </span>
                        <span className="flex items-center gap-2 px-4 py-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest">
                            <FaStar className="text-amber-400 text-sm" /> 4.8 Rating
                        </span>
                    </div>

                    {/* Quick Stats Grid */}
                    <div className="grid grid-cols-3 gap-8 md:gap-12 border-t border-white/10 pt-8 w-full max-w-lg">
                        <div className="text-center group/stat">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 group-hover/stat:text-blue-400 transition-colors">JOURNEYS</p>
                            <p className="text-3xl font-black text-white leading-none">124</p>
                        </div>
                        <div className="text-center border-x border-white/10 px-8 md:px-12 group/stat">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 group-hover/stat:text-indigo-400 transition-colors">EXPERIENCE</p>
                            <p className="text-3xl font-black text-white leading-none">2.4<span className="text-xs text-slate-500 ml-1 font-bold">yrs</span></p>
                        </div>
                        <div className="text-center group/stat">
                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2 group-hover/stat:text-emerald-400 transition-colors">RANKING</p>
                            <p className="text-3xl font-black text-emerald-400 leading-none drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]">PRO</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2️⃣ DETAIL CARDS GRID */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Personal Section */}
                <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.3em] flex items-center gap-3 ml-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.5)]"></div> Personal Contact
                    </h3>
                    <div className="grid grid-cols-1 gap-5">
                        <DetailCard
                            icon={<FaEnvelope />}
                            label="Email Address"
                            value={driver.email}
                            color="blue"
                        />
                        <DetailCard
                            icon={<FaPhone />}
                            label="Mobile Number"
                            value={driver.phone}
                            placeholder="Add your contact number"
                            color="emerald"
                            onAction={() => setIsEditModalOpen(true)}
                        />
                        <DetailCard
                            icon={<FaMapMarkerAlt />}
                            label="Location"
                            value={`${driver.address || ''}${driver.city ? `, ${driver.city}` : ''}`}
                            placeholder="Set your home location"
                            color="rose"
                            onAction={() => setIsEditModalOpen(true)}
                        />
                    </div>
                </div>

                {/* Professional Section */}
                <div className="space-y-6">
                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-[0.3em] flex items-center gap-3 ml-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div> Professional Info
                    </h3>
                    <div className="grid grid-cols-1 gap-5">
                        <DetailCard
                            icon={<FaCar />}
                            label="Primary Vehicle"
                            value={driver.vehicleDetails}
                            placeholder="Identify your main vehicle"
                            color="indigo"
                            onAction={() => setIsEditModalOpen(true)}
                        />
                        <DetailCard
                            icon={<FaIdCard />}
                            label="License Plate / ID"
                            value={driver.licenseNumber}
                            placeholder="Required for verification"
                            color="purple"
                            onAction={() => setIsDocsModalOpen(true)}
                        />
                        <DetailCard
                            icon={<FaBriefcase />}
                            label="Partnership Type"
                            value="Permanent Partner"
                            color="emerald"
                        />
                    </div>
                </div>
            </div>

            {/* 3️⃣ ACTION BUTTONS */}
            <div className="flex gap-4">
                <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="flex-1 py-5 bg-blue-600 hover:bg-blue-700 text-white rounded-3xl font-black text-sm uppercase tracking-widest shadow-xl shadow-blue-900/40 transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 group"
                >
                    Edit Profile <FaPen className="text-xs group-hover:rotate-12 transition-transform" />
                </button>
                <button
                    onClick={() => setIsDocsModalOpen(true)}
                    className="flex-1 py-5 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded-3xl font-black text-sm uppercase tracking-widest transition-all hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-3 group"
                >
                    Update Documents <FaIdCard className="text-xs group-hover:scale-110 transition-transform" />
                </button>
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
                    refreshProfile();
                }}
            />

            {/* 4️⃣ VEHICLE MANAGEMENT SECTION */}
            <div className="bg-slate-800/40 rounded-[2.5rem] p-10 border border-slate-700/50 backdrop-blur-xl shadow-inner relative overflow-hidden group">
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl group-hover:bg-emerald-500/10 transition-colors"></div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10 relative z-10">
                    <div>
                        <h3 className="text-3xl font-black text-white flex items-center gap-4">
                            <FaCar className="text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.4)]" /> Authorized Fleet
                        </h3>
                        <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.25em] mt-2 ml-11">Verified vehicles active on platform</p>
                    </div>
                    <button
                        onClick={() => setIsAddVehicleModalOpen(true)}
                        className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-[1.5rem] text-[11px] font-black transition-all flex items-center gap-3 uppercase tracking-widest shadow-[0_20px_40px_-15px_rgba(16,185,129,0.4)] hover:-translate-y-1 active:scale-95 border border-emerald-400/20"
                    >
                        Register New <div className="w-5 h-5 bg-white/20 rounded-lg flex items-center justify-center">+</div>
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                    {driver.vehicles && driver.vehicles.length > 0 ? (
                        driver.vehicles.map((v) => (
                            <div key={v.id} className="bg-slate-900/60 backdrop-blur-xl p-8 rounded-[2.5rem] border border-slate-700/80 hover:border-emerald-500/40 transition-all group/vitem relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full -mr-16 -mt-16 group-hover/vitem:scale-150 transition-transform duration-700"></div>

                                <div className="flex justify-between items-start mb-8">
                                    <div className="flex items-center gap-5 relative z-10">
                                        <div className="w-16 h-16 bg-slate-800 rounded-3xl flex items-center justify-center text-blue-400 text-3xl shadow-[inset_0_2px_10px_rgba(0,0,0,0.5)] border border-slate-700/50 group-hover/vitem:border-blue-500/30 transition-colors">
                                            {v.vehicleType === 'Bike' ? <FaMotorcycle /> : <FaCar />}
                                        </div>
                                        <div>
                                            <h4 className="font-black text-white text-xl tracking-tight mb-1">{v.vehicleModel}</h4>
                                            <div className="flex items-center gap-2">
                                                <p className="text-blue-400 font-black text-[11px] uppercase tracking-widest px-3 py-1 bg-blue-500/10 rounded-xl border border-blue-500/20">{v.vehicleNumber}</p>
                                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDeleteVehicle(v.id)}
                                        className="text-slate-500 hover:text-rose-500 p-3 bg-slate-800 rounded-2xl transition-all opacity-0 group-hover/vitem:opacity-100 border border-slate-700 hover:bg-rose-500/10 hover:border-rose-500/20"
                                        title="Deregister Vehicle"
                                    >
                                        <FaTimes />
                                    </button>
                                </div>

                                <div className="flex gap-3 flex-wrap relative z-10">
                                    {Object.keys(v.documents || {}).map(docType => (
                                        <span key={docType} className="bg-slate-800/80 text-slate-300 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest border border-slate-700/50 shadow-sm flex items-center gap-2">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div> {docType}
                                        </span>
                                    ))}
                                    {Object.keys(v.documents || {}).length === 0 && (
                                        <p className="text-xs text-slate-500 font-bold uppercase tracking-widest flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-2xl border border-slate-700/30 w-full">
                                            <FaIdCard className="text-rose-400" /> Pending documentation
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 bg-slate-900/40 rounded-[3rem] border-2 border-dashed border-slate-700/50 flex flex-col items-center justify-center text-slate-500 group cursor-pointer hover:bg-slate-900/60 hover:border-emerald-500/30 transition-all" onClick={() => setIsAddVehicleModalOpen(true)}>
                            <div className="w-24 h-24 bg-slate-800/50 rounded-full flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner border border-slate-700/50">
                                <FaCar className="text-5xl opacity-30 group-hover:opacity-60 transition-opacity" />
                            </div>
                            <h5 className="font-black text-white text-lg tracking-tight mb-2">No Active Fleet Registered</h5>
                            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mb-8">Register your first vehicle to start earning</p>
                            <button className="text-blue-400 hover:text-blue-300 font-black text-xs uppercase tracking-[0.2em] px-10 py-4 bg-blue-500/10 rounded-2xl border border-blue-500/20 hover:bg-blue-500/20 transition-all shadow-xl shadow-blue-900/20">
                                Initialize Fleet
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <AddVehicleModal
                isOpen={isAddVehicleModalOpen}
                onClose={() => setIsAddVehicleModalOpen(false)}
                onSuccess={() => refreshProfile()}
            />

            {/* 5️⃣ SUCCESS/ERROR/CONFIRM MODALS */}
            <AnimatePresence>
                {deleteModal.isOpen && (
                    <StatusModal
                        type="confirm"
                        title="Remove Vehicle?"
                        message="Are you sure you want to permanently remove this vehicle from your profile?"
                        actionLabel="Remove"
                        onAction={confirmDeleteVehicle}
                        onClose={() => setDeleteModal({ isOpen: false, vehicleId: null })}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

// --- HELPER COMPONENT: Detail Card ---
const DetailCard = ({ icon, label, value, placeholder, color, onAction }) => {
    const colorStyles = {
        blue: "text-blue-400 bg-blue-500/10 border-blue-500/20",
        emerald: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
        rose: "text-rose-400 bg-rose-500/10 border-rose-500/20",
        indigo: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
        purple: "text-purple-400 bg-purple-500/10 border-purple-500/20"
    };

    return (
        <div className="bg-slate-800/80 backdrop-blur-xl p-6 rounded-[2.5rem] border border-slate-700/50 hover:border-slate-500/40 transition-all group flex items-center gap-6 relative overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-1">
            <div className={`w-16 h-16 rounded-[1.5rem] flex items-center justify-center text-2xl shadow-[inset_0_2px_10px_rgba(0,0,0,0.3)] ${colorStyles[color]} group-hover:scale-110 transition-transform flex-shrink-0 border border-current opacity-90`}>
                {icon}
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5 group-hover:text-slate-300 transition-colors">{label}</p>
                {value ? (
                    <p className="text-[15px] font-black text-white truncate drop-shadow-sm">{value}</p>
                ) : (
                    <button
                        onClick={onAction}
                        className="text-xs font-black text-blue-400 hover:text-blue-300 transition-colors uppercase tracking-[0.1em] border-b-2 border-blue-500/30 hover:border-blue-500 transition-all pb-0.5"
                    >
                        {placeholder || "Complete Profile Info"}
                    </button>
                )}
            </div>
            {value && onAction && (
                <button
                    onClick={onAction}
                    className="p-3 text-slate-500 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl transition-all"
                >
                    <FaPen className="text-xs" />
                </button>
            )}
        </div>
    );
};

export default DriverProfile;
