import React, { useState, useEffect } from 'react';
import { FaFileAlt, FaCheck, FaTimes, FaCloudUploadAlt } from 'react-icons/fa';
import { driverService } from '../../services/api';
import UpdateDocumentsModal from '../../components/driver/UpdateDocumentsModal';

const DriverDocuments = () => {
    const [driver, setDriver] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDocsModalOpen, setIsDocsModalOpen] = useState(false);

    const fetchProfile = async () => {
        try {
            const response = await driverService.getProfile();
            if (response.data.success) {
                setDriver(response.data.data);
            }
        } catch (error) {
            console.error("Failed to fetch driver profile", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const getDocStatus = (type) => {
        if (!driver || !driver.documents) return 'MISSING';
        return driver.documents[type] ? 'UPLOADED' : 'MISSING';
    };

    const getDocPath = (type) => {
        if (!driver || !driver.documents) return null;
        // Assuming backend returns relative path like "uploads/driver_documents/..."
        // We need to prepend server URL if it's served statically
        // OR if WebConfig maps it directly, relative path might work if api base is handled?
        // Actually, for static resources, we usually access via http://localhost:9595/{path}
        const path = driver.documents[type];
        if (!path) return null;
        return `http://localhost:9595/${path}`;
    };

    if (loading) {
        return <div className="p-8 text-center text-slate-400">Loading documents...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-button justify-between items-center">
                <h1 className="text-2xl font-bold text-slate-800">My Documents</h1>
                <button
                    onClick={() => setIsDocsModalOpen(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition flex items-center gap-2"
                >
                    <FaCloudUploadAlt /> Update Documents
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Driving License Card */}
                <DocumentCard
                    title="Driving License"
                    status={getDocStatus('LICENSE')}
                    previewUrl={getDocPath('LICENSE')}
                />

                {/* Vehicle Photo Card */}
                <DocumentCard
                    title="Vehicle Photo"
                    status={getDocStatus('VEHICLE')}
                    previewUrl={getDocPath('VEHICLE')}
                />
            </div>

            <UpdateDocumentsModal
                isOpen={isDocsModalOpen}
                onClose={() => setIsDocsModalOpen(false)}
                onSuccess={() => fetchProfile()} // Refresh data after upload
            />
        </div>
    );
};

const DocumentCard = ({ title, status, previewUrl }) => (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col h-full">
        <div className="bg-slate-50 px-6 py-4 border-b border-slate-100 flex justify-between items-center">
            <h3 className="font-bold text-slate-700 flex items-center gap-2">
                <FaFileAlt className="text-slate-400" /> {title}
            </h3>
            {status === 'UPLOADED' ? (
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <FaCheck /> Verified
                </span>
            ) : (
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                    <FaTimes /> Missing
                </span>
            )}
        </div>
        <div className="p-6 flex-1 flex items-center justify-center bg-slate-50/50">
            {status === 'UPLOADED' && previewUrl ? (
                <div className="relative group w-full h-48 bg-slate-200 rounded-lg overflow-hidden border border-slate-200">
                    <img
                        src={previewUrl}
                        alt={title}
                        className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/400x200?text=Preview+Error'; }}
                    />
                    <a
                        href={previewUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="absolute inset-0 bg-black/40 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition"
                    >
                        View Full Size
                    </a>
                </div>
            ) : (
                <div className="text-center py-8 text-slate-400">
                    <FaFileAlt className="text-4xl mx-auto mb-2 opacity-20" />
                    <p className="text-sm">No document uploaded</p>
                </div>
            )}
        </div>
    </div>
);

export default DriverDocuments;
