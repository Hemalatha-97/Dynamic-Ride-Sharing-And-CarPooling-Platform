import React, { useState, useEffect } from 'react';
import { FaTimes, FaCreditCard, FaMobileAlt, FaUniversity, FaWallet, FaCheckCircle, FaLock, FaInfoCircle } from 'react-icons/fa';

/**
 * A premium payment modal for the ride-sharing app.
 * Features:
 * - Glassmorphism design
 * - Multiple payment methods (UPI, Card, Net Banking, Wallet)
 * - Loading states and success animations
 */
const PaymentModal = ({ isOpen, onClose, onConfirm, amount, bookingId }) => {
    const [isProcessing, setIsProcessing] = useState(false);

    // Lock body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        await onConfirm();
        setIsProcessing(false);
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/70 backdrop-blur-md transition-all duration-300 overflow-y-auto">
            <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-white/20 overflow-hidden relative animate-in fade-in zoom-in duration-300 flex flex-col max-h-[95vh]">

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 w-12 h-12 flex items-center justify-center rounded-2xl bg-white/80 backdrop-blur-sm text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all z-[110] shadow-lg border border-slate-100"
                    aria-label="Close"
                >
                    <FaTimes className="text-xl" />
                </button>

                <div className="overflow-y-auto custom-scrollbar flex-1">
                    {/* Header */}
                    <div className="p-8 pt-10 text-center">
                        <div className="w-20 h-20 bg-blue-600/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 text-blue-600 text-3xl shadow-inner">
                            <FaCreditCard />
                        </div>
                        <h3 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Secure Checkout</h3>
                        <p className="text-slate-400 font-bold text-sm mt-2 tracking-wide uppercase font-mono bg-blue-100 px-3 py-1 rounded-full inline-block text-blue-700">RAZORPAY SECURE</p>

                        <div className="mt-8 bg-slate-50 py-6 px-6 rounded-3xl border border-slate-100 flex flex-col gap-1 shadow-inner">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Total Payable Amount</span>
                            <span className="text-4xl font-black text-slate-800 tracking-tighter text-center">₹{Math.round(amount)}</span>
                        </div>
                    </div>

                    {/* Body */}
                    <div className="px-8 pb-10 space-y-6">
                        <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100/50 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center text-xs shadow-lg">
                                    <FaLock />
                                </div>
                                <p className="text-xs font-black text-blue-800 uppercase tracking-tight font-mono">Secure Transaction</p>
                            </div>
                            <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                                You are about to pay via <strong>Razorpay</strong>. Your transaction is encrypted and secure.
                            </p>
                        </div>

                        {/* Submit Button */}
                        <form onSubmit={handleSubmit}>
                            <button
                                type="submit"
                                disabled={isProcessing}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-6 rounded-[1.5rem] font-black text-sm shadow-xl shadow-emerald-200 transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-70 flex items-center justify-center gap-3 uppercase tracking-widest"
                            >
                                {isProcessing ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <FaCheckCircle className="text-lg" />
                                        Proceed to Pay ₹{Math.round(amount)}
                                    </>
                                )}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Footer Decor */}
                <div className="h-2 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 shrink-0"></div>
            </div>
        </div>
    );
};

export default PaymentModal;
