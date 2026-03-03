import React, { useState } from 'react';
import { FaCloudUploadAlt, FaTimes, FaCheck, FaSpinner, FaCar, FaMotorcycle, FaTruck } from 'react-icons/fa';
import { vehicleService } from '../../services/api';

const AddVehicleModal = ({ isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        type: 'Car',
        model: '',
        number: ''
    });
    const [rcFile, setRcFile] = useState(null);
    const [insuranceFile, setInsuranceFile] = useState(null);
    const [licenseFile, setLicenseFile] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    if (!isOpen) return null;

    const handleFileChange = (e, setFile) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                setError("File size must be less than 5MB");
                return;
            }
            setFile(file);
            setError('');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            // 1. Add Vehicle
            const vehicleRes = await vehicleService.addVehicle(formData);
            // Handle both direct and ApiResponse wrapped data
            const vehicleId = (vehicleRes.data && vehicleRes.data.success) ? vehicleRes.data.data.id : vehicleRes.data.id;

            // 2. Upload Documents if any
            if (rcFile || insuranceFile || licenseFile) {
                const docData = new FormData();
                if (rcFile) docData.append('rc', rcFile);
                if (insuranceFile) docData.append('insurance', insuranceFile);
                if (licenseFile) docData.append('license', licenseFile);

                await vehicleService.uploadDocuments(vehicleId, docData);
            }

            setSuccessMsg('Vehicle added successfully!');
            setTimeout(() => {
                onSuccess && onSuccess();
                onClose();
                resetForm();
            }, 1500);
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to add vehicle.');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({ type: 'Car', model: '', number: '' });
        setRcFile(null);
        setInsuranceFile(null);
        setLicenseFile(null);
        setSuccessMsg('');
        setError('');
    };

    const vehicleTypes = [
        { name: 'Car', icon: <FaCar /> },
        { name: 'Bike', icon: <FaMotorcycle /> },
        { name: 'SUV', icon: <FaTruck /> },
        { name: 'Other', icon: <FaCar /> }
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fadeIn max-h-[90vh] flex flex-col">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center shrink-0">
                    <h3 className="text-xl font-bold text-slate-800">Add New Vehicle</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
                        <FaTimes />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100">
                            {error}
                        </div>
                    )}
                    {successMsg && (
                        <div className="mb-4 p-3 bg-green-50 text-green-600 text-sm rounded-lg border border-green-100 flex items-center gap-2">
                            <FaCheck /> {successMsg}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Vehicle Type Selection */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-3">Vehicle Type</label>
                            <div className="grid grid-cols-4 gap-3">
                                {vehicleTypes.map((t) => (
                                    <button
                                        key={t.name}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, type: t.name })}
                                        className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition ${formData.type === t.name ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-slate-200'}`}
                                    >
                                        <span className="text-xl mb-1">{t.icon}</span>
                                        <span className="text-xs font-semibold">{t.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Model & Number */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Vehicle Model</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.model}
                                    onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                                    placeholder="e.g. Toyota Camry"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Vehicle Number</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.number}
                                    onChange={(e) => setFormData({ ...formData, number: e.target.value })}
                                    className="w-full px-4 py-2 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                                    placeholder="e.g. ABC 1234"
                                />
                            </div>
                        </div>

                        {/* Document Uploads */}
                        <div className="space-y-4">
                            <label className="block text-sm font-bold text-slate-700">Vehicle Documents</label>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {/* RC */}
                                <div className="text-center">
                                    <input type="file" id="rc-up" className="hidden" onChange={(e) => handleFileChange(e, setRcFile)} />
                                    <label htmlFor="rc-up" className={`flex flex-col items-center p-3 rounded-xl border-2 border-dashed transition cursor-pointer ${rcFile ? 'border-green-300 bg-green-50 text-green-600' : 'border-slate-200 hover:border-blue-300 text-slate-400'}`}>
                                        <FaCloudUploadAlt className="text-xl mb-1" />
                                        <span className="text-[10px] font-bold uppercase">RC</span>
                                        <span className="text-[10px] truncate max-w-full">{rcFile ? rcFile.name : 'Upload'}</span>
                                    </label>
                                </div>

                                {/* Insurance */}
                                <div className="text-center">
                                    <input type="file" id="ins-up" className="hidden" onChange={(e) => handleFileChange(e, setInsuranceFile)} />
                                    <label htmlFor="ins-up" className={`flex flex-col items-center p-3 rounded-xl border-2 border-dashed transition cursor-pointer ${insuranceFile ? 'border-green-300 bg-green-50 text-green-600' : 'border-slate-200 hover:border-blue-300 text-slate-400'}`}>
                                        <FaCloudUploadAlt className="text-xl mb-1" />
                                        <span className="text-[10px] font-bold uppercase">Insurance</span>
                                        <span className="text-[10px] truncate max-w-full">{insuranceFile ? insuranceFile.name : 'Upload'}</span>
                                    </label>
                                </div>

                                {/* Vehicle License/Doc */}
                                <div className="text-center">
                                    <input type="file" id="lic-up" className="hidden" onChange={(e) => handleFileChange(e, setLicenseFile)} />
                                    <label htmlFor="lic-up" className={`flex flex-col items-center p-3 rounded-xl border-2 border-dashed transition cursor-pointer ${licenseFile ? 'border-green-300 bg-green-50 text-green-600' : 'border-slate-200 hover:border-blue-300 text-slate-400'}`}>
                                        <FaCloudUploadAlt className="text-xl mb-1" />
                                        <span className="text-[10px] font-bold uppercase">Plate Photo</span>
                                        <span className="text-[10px] truncate max-w-full">{licenseFile ? licenseFile.name : 'Upload'}</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4 shrink-0">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 py-3 px-4 bg-slate-100 text-slate-600 rounded-xl font-bold hover:bg-slate-200 transition"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className={`flex-1 py-3 px-4 rounded-xl font-bold text-white shadow-lg transition flex items-center justify-center gap-2
                                    ${loading ? 'bg-slate-300 cursor-not-allowed shadow-none' : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'}`}
                            >
                                {loading ? <><FaSpinner className="animate-spin" /> Adding...</> : 'Save Vehicle'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default AddVehicleModal;
