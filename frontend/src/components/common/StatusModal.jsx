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
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-8 text-center relative overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center text-4xl shadow-lg ${type === 'success' ? 'bg-green-100 text-green-500 shadow-green-200' : 'bg-red-100 text-red-500 shadow-red-200'
                    }`}>
                    {type === 'success' ? <FaCheck /> : <div className="font-bold text-red-600">!</div>}
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-3">{title}</h3>
                <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                    {message}
                </p>
                <button
                    onClick={onAction}
                    className={`w-full py-3.5 rounded-xl font-bold text-white shadow-lg transform transition-all hover:-translate-y-1 hover:shadow-xl ${type === 'success'
                        ? 'bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-500/30'
                        : 'bg-slate-900 hover:bg-slate-800 shadow-slate-900/20'
                        }`}
                >
                    {actionLabel}
                </button>
            </motion.div>
        </motion.div>
    );
};

export default StatusModal;
