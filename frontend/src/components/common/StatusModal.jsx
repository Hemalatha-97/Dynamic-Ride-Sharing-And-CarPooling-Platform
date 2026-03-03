import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaCheck } from 'react-icons/fa';

const StatusModal = ({ type, title, message, actionLabel, onAction, onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.95, opacity: 0, y: 30 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0, y: 30 }}
                className="bg-white/90 backdrop-blur-2xl rounded-[3rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.15)] max-w-sm w-full p-10 text-center relative overflow-hidden border border-white/40"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`w-24 h-24 rounded-full mx-auto mb-8 flex items-center justify-center text-5xl shadow-2xl ${type === 'success'
                    ? 'bg-green-50 text-green-500 shadow-green-200/50'
                    : 'bg-red-50 text-red-500 shadow-red-200/50'
                    }`}>
                    {type === 'success' ? <FaCheck className="animate-in zoom-in duration-500" /> : <div className="font-black text-red-500 animate-bounce">!</div>}
                </div>
                <h3 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">{title}</h3>
                <p className="text-slate-500 font-bold text-sm mb-10 leading-relaxed px-2">
                    {message}
                </p>
                <button
                    onClick={onAction}
                    className={`w-full py-5 rounded-2xl font-black text-sm uppercase tracking-widest text-white shadow-2xl transform transition-all hover:-translate-y-1 hover:brightness-110 active:scale-95 ${type === 'success'
                        ? 'bg-emerald-600 shadow-emerald-200'
                        : 'bg-slate-900 shadow-slate-200'
                        }`}
                >
                    {actionLabel}
                </button>
            </motion.div>
        </motion.div>
    );
};

export default StatusModal;
