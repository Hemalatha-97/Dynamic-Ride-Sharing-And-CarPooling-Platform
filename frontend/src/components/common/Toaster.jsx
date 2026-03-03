import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import { useToast } from '../../context/ToastContext';

const toastIcons = {
    success: <FaCheckCircle className="text-emerald-400" />,
    error: <FaExclamationCircle className="text-rose-400" />,
    info: <FaInfoCircle className="text-blue-400" />,
    warning: <FaExclamationTriangle className="text-amber-400" />,
};

const toastStyles = {
    success: 'border-emerald-500/50 bg-slate-900/95 text-white shadow-emerald-500/10',
    error: 'border-rose-500/50 bg-slate-900/95 text-white shadow-rose-500/10',
    info: 'border-blue-500/50 bg-slate-900/95 text-white shadow-blue-500/10',
    warning: 'border-amber-500/50 bg-slate-900/95 text-white shadow-amber-500/10',
};

const barColors = {
    success: 'bg-emerald-500',
    error: 'bg-rose-500',
    info: 'bg-blue-500',
    warning: 'bg-amber-500',
};

const Toaster = () => {
    const { toasts, removeToast } = useToast();

    return (
        <div className="fixed top-6 right-6 z-[9999] flex flex-col gap-3 pointer-events-none w-full max-w-sm">
            <AnimatePresence>
                {toasts.map((toast) => (
                    <motion.div
                        key={toast.id}
                        initial={{ opacity: 0, x: 50, scale: 0.9 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 20, scale: 0.9, transition: { duration: 0.2 } }}
                        className={`pointer-events-auto relative flex items-center gap-4 p-4 rounded-2xl border-2 backdrop-blur-md shadow-2xl overflow-hidden ${toastStyles[toast.type] || toastStyles.info}`}
                    >
                        <div className="text-2xl shrink-0">
                            {toastIcons[toast.type] || toastIcons.info}
                        </div>
                        <div className="flex-grow min-w-0">
                            <p className="text-sm font-bold leading-tight">
                                {toast.message}
                            </p>
                        </div>
                        <button
                            onClick={() => removeToast(toast.id)}
                            className="p-1 hover:bg-white/10 rounded-lg transition-colors text-white/40 hover:text-white shrink-0"
                        >
                            <FaTimes size={14} />
                        </button>

                        {/* Progress Bar */}
                        <motion.div
                            initial={{ scaleX: 1 }}
                            animate={{ scaleX: 0 }}
                            transition={{ duration: (toast.duration || 5000) / 1000, ease: "linear" }}
                            className={`absolute bottom-0 left-0 h-1 w-full origin-left rounded-b-2xl ${barColors[toast.type] || barColors.info}`}
                        />
                    </motion.div>
                ))}
            </AnimatePresence>
        </div>
    );
};

export default Toaster;
