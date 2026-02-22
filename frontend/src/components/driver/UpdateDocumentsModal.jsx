import React, { useState } from 'react';
import { FaCloudUploadAlt, FaTimes, FaCheck, FaSpinner } from 'react-icons/fa';
import { driverService } from '../../services/api';

const UpdateDocumentsModal = ({ isOpen, onClose, onSuccess }) => {
    const [licenseFile, setLicenseFile] = useState(null);
    const [vehiclePhotoFile, setVehiclePhotoFile] = useState(null);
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

        if (!licenseFile && !vehiclePhotoFile) {
            setError("Please select at least one document to upload.");
            return;
        }

        setLoading(true);
        setError('');
        setSuccessMsg('');

        const formData = new FormData();
        if (licenseFile) formData.append('license', licenseFile);
        if (vehiclePhotoFile) formData.append('vehiclePhoto', vehiclePhotoFile);

        try {
            const response = await driverService.uploadDocuments(formData);
            if (response.data.success) {
                setSuccessMsg('Documents uploaded successfully!');
                setTimeout(() => {
                    onSuccess && onSuccess();
                    onClose();
                    setLicenseFile(null);
                    setVehiclePhotoFile(null);
                    setSuccessMsg('');
                }, 1500);
            } else {
                setError(response.data.message || 'Upload failed.');
            }
        } catch (err) {
            console.error(err);
            setError(err.response?.data?.message || 'Failed to upload documents.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-fadeIn">
                <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <h3 className="text-xl font-bold text-slate-800">Update Documents</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition">
                        <FaTimes />
                    </button>
                </div>

                <div className="p-6">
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
                        {/* License Upload */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Driving License</label>
                            <div className={`border-2 border-dashed rounded-xl p-4 text-center transition ${licenseFile ? 'border-green-300 bg-green-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`}>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => handleFileChange(e, setLicenseFile)}
                                    className="hidden"
                                    id="license-upload"
                                />
                                <label htmlFor="license-upload" className="cursor-pointer block h-full">
                                    {licenseFile ? (
                                        <div className="text-green-600 flex flex-col items-center">
                                            <FaCheck className="text-2xl mb-2" />
                                            <span className="text-sm font-medium truncate max-w-xs">{licenseFile.name}</span>
                                            <span className="text-xs text-green-500 mt-1">Click to change</span>
                                        </div>
                                    ) : (
                                        <div className="text-slate-400 flex flex-col items-center">
                                            <FaCloudUploadAlt className="text-3xl mb-2" />
                                            <span className="text-sm">Click to upload License</span>
                                            <span className="text-xs text-slate-300 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>

                        {/* Vehicle Photo Upload */}
                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-2">Vehicle Photo</label>
                            <div className={`border-2 border-dashed rounded-xl p-4 text-center transition ${vehiclePhotoFile ? 'border-green-300 bg-green-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'}`}>
                                <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png,.pdf"
                                    onChange={(e) => handleFileChange(e, setVehiclePhotoFile)}
                                    className="hidden"
                                    id="vehicle-upload"
                                />
                                <label htmlFor="vehicle-upload" className="cursor-pointer block h-full">
                                    {vehiclePhotoFile ? (
                                        <div className="text-green-600 flex flex-col items-center">
                                            <FaCheck className="text-2xl mb-2" />
                                            <span className="text-sm font-medium truncate max-w-xs">{vehiclePhotoFile.name}</span>
                                            <span className="text-xs text-green-500 mt-1">Click to change</span>
                                        </div>
                                    ) : (
                                        <div className="text-slate-400 flex flex-col items-center">
                                            <FaCloudUploadAlt className="text-3xl mb-2" />
                                            <span className="text-sm">Click to upload Vehicle Photo</span>
                                            <span className="text-xs text-slate-300 mt-1">JPG, PNG, PDF (Max 5MB)</span>
                                        </div>
                                    )}
                                </label>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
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
                                disabled={loading || (!licenseFile && !vehiclePhotoFile)}
                                className={`flex-1 py-3 px-4 rounded-xl font-bold text-white shadow-lg transition flex items-center justify-center gap-2
                                    ${loading || (!licenseFile && !vehiclePhotoFile)
                                        ? 'bg-slate-300 cursor-not-allowed shadow-none'
                                        : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'}`}
                            >
                                {loading ? <><FaSpinner className="animate-spin" /> Uploading...</> : 'Upload Documents'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default UpdateDocumentsModal;
