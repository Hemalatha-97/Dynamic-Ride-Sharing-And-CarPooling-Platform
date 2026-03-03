import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FaCalendarAlt, FaClock, FaRoute, FaUser, FaChair, FaRupeeSign, FaInfoCircle, FaCheckCircle, FaTimesCircle, FaPhone, FaCar, FaCreditCard, FaHourglassHalf } from 'react-icons/fa';
import { rideService, paymentService } from '../../services/api';
import PaymentModal from '../../components/user/PaymentModal';
import { useToast } from '../../context/ToastContext';
import StatusModal from '../../components/common/StatusModal';

const UserRides = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [payingId, setPayingId] = useState(null);
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
    const [bookingToCancel, setBookingToCancel] = useState(null);
    const { showToast } = useToast();

    useEffect(() => {
        fetchHistory();
        checkPaymentStatus();
        const interval = setInterval(fetchHistory, 15000);
        return () => clearInterval(interval);
    }, []);

    const checkPaymentStatus = async () => {
        // Stripe verification removed in favor of instant demo confirmation
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get('payment') || urlParams.get('bookingId')) {
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    };

    const fetchHistory = async () => {
        try {
            const response = await rideService.getBookingHistory();
            if (response.data && Array.isArray(response.data)) {
                setBookings(response.data);
            } else if (response.data && response.data.success && Array.isArray(response.data.data)) {
                setBookings(response.data.data);
            }
        }
        catch (error) {
            console.error("Failed to fetch booking history", error);
        } finally {
            setLoading(false);
        }
    };

    const openPaymentModal = (booking) => {
        setSelectedBooking(booking);
        setIsPaymentModalOpen(true);
    };

    const handlePayment = async () => {
        if (!selectedBooking) return;

        setPayingId(selectedBooking.id);
        try {
            // 1. Create Order on Backend
            const orderResponse = await paymentService.createRazorpayOrder(selectedBooking.id);
            const { orderId, amount, currency, keyId } = orderResponse.data.data;

            // 2. Configure Razorpay Options
            const user = JSON.parse(localStorage.getItem('user') || '{}');

            const options = {
                key: keyId, // Use the key returned from backend
                amount: amount,
                currency: currency,
                name: "RideLink",
                description: "Ride Booking Payment",
                order_id: orderId,
                handler: async function (response) {
                    // 3. Verify Payment on Backend
                    try {
                        const verifyData = {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            bookingId: selectedBooking.id
                        };

                        const verifyResponse = await paymentService.verifyRazorpayPayment(verifyData);
                        if (verifyResponse.data && verifyResponse.data.success) {
                            showToast("Payment Successful! Ride confirmed.", 'success');
                            setIsPaymentModalOpen(false);
                            fetchHistory();
                        } else {
                            showToast("Payment verification failed.", 'error');
                        }
                    } catch (err) {
                        console.error("Verification error", err);
                        showToast("Payment verification failed.", 'error');
                    }
                },
                prefill: {
                    name: user.fullName || "",
                    email: user.email || "",
                    contact: user.phone || ""
                },
                theme: {
                    color: "#2563eb"
                },
                modal: {
                    ondismiss: function () {
                        setPayingId(null);
                    }
                }
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                showToast(response.error.description || "Payment failed.", 'error');
            });
            rzp.open();

        } catch (error) {
            console.error("Payment initiation failed", error);
            showToast(error.response?.data?.message || "Failed to initiate payment.", 'error');
        } finally {
            setPayingId(null);
        }
    };

    const handleCancelBooking = (bookingId) => {
        setBookingToCancel(bookingId);
        setIsConfirmModalOpen(true);
    };

    const confirmCancelBooking = async () => {
        const bookingId = bookingToCancel;
        setIsConfirmModalOpen(false);
        setBookingToCancel(null);

        try {
            const response = await rideService.cancelBooking(bookingId);
            if (response.data && response.data.success) {
                showToast('Booking cancelled successfully.', 'info');
                fetchHistory();
            }
        } catch (error) {
            console.error("Cancellation failed", error);
            showToast("Failed to cancel booking. Please try again.", 'error');
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString([], { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const getStatusStyles = (status) => {
        switch (status) {
            case 'PENDING_APPROVAL':
            case 'PENDING_DRIVER_APPROVAL':
                return {
                    bg: 'bg-indigo-50',
                    text: 'text-indigo-600',
                    border: 'border-indigo-100',
                    icon: <FaHourglassHalf />,
                    label: 'Awaiting Driver Approval'
                };
            case 'APPROVED':
                return {
                    bg: 'bg-blue-50',
                    text: 'text-blue-600',
                    border: 'border-blue-100',
                    icon: <FaCheckCircle />,
                    label: 'Approved - Ready for Payment'
                };
            case 'PAYMENT_SUCCESS':
                return {
                    bg: 'bg-emerald-50',
                    text: 'text-emerald-600',
                    border: 'border-emerald-100',
                    icon: <FaCheckCircle />,
                    label: 'Booking Confirmed'
                };
            case 'REJECTED':
                return {
                    bg: 'bg-red-50',
                    text: 'text-red-600',
                    border: 'border-red-100',
                    icon: <FaTimesCircle />,
                    label: 'Request Rejected'
                };
            case 'COMPLETED':
                return {
                    bg: 'bg-slate-50',
                    text: 'text-slate-500',
                    border: 'border-slate-200',
                    icon: <FaInfoCircle />,
                    label: 'Ride Completed'
                };
            case 'CANCELLED':
                return {
                    bg: 'bg-slate-100',
                    text: 'text-slate-400',
                    border: 'border-slate-200',
                    icon: <FaTimesCircle />,
                    label: 'Cancelled'
                };
            case 'PAYMENT_FAILED':
                return {
                    bg: 'bg-red-50',
                    text: 'text-red-500',
                    border: 'border-red-100',
                    icon: <FaTimesCircle />,
                    label: 'Payment Failed'
                };
            default:
                return {
                    bg: 'bg-slate-50',
                    text: 'text-slate-500',
                    border: 'border-slate-100',
                    icon: <FaInfoCircle />,
                    label: status
                };
        }
    };

    if (loading) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-8 bg-slate-100 w-48 rounded-lg"></div>
                {[1, 2, 3].map(i => (
                    <div key={i} className="h-40 bg-slate-50 rounded-3xl border border-slate-100"></div>
                ))}
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-10">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">My Ride History</h2>
                <div className="bg-blue-50 text-blue-700 px-5 py-2 rounded-2xl text-xs font-black border border-blue-100 shadow-sm">
                    {bookings.length} JOURNEYS
                </div>
            </div>

            {bookings.length === 0 ? (
                <div className="bg-slate-50 rounded-[2.5rem] p-20 text-center border-2 border-dashed border-slate-200">
                    <div className="bg-white w-24 h-24 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-md">
                        <FaRoute className="text-slate-200 text-4xl" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-700 tracking-tight">No Journeys Found</h3>
                    <p className="text-slate-400 max-w-xs mx-auto mt-3 font-medium">
                        Your booked rides will appear here once they are requested or confirmed.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {bookings.map(booking => {
                        const styles = getStatusStyles(booking.status);
                        return (
                            <div key={booking.id} className="bg-white rounded-3xl p-5 shadow-sm border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all group relative">
                                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                                    {/* Left: Driver & Status */}
                                    <div className="flex items-center gap-4 w-full lg:w-1/4">
                                        <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600 font-black text-lg shadow-inner shrink-0 leading-none">
                                            {booking.driverName.charAt(0)}
                                        </div>
                                        <div className="min-w-0">
                                            <p className="font-bold text-slate-800 text-sm truncate uppercase tracking-tight">{booking.driverName}</p>
                                            <div className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[9px] font-black border uppercase tracking-widest ${styles.bg} ${styles.text} ${styles.border}`}>
                                                {styles.icon} <span className="truncate max-w-[120px]">{styles.label}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Middle: Route & Details */}
                                    <div className="flex flex-col md:flex-row items-center gap-6 lg:gap-10 flex-1 w-full">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="text-right">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">From</p>
                                                <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{booking.pickupLocation || booking.source}</p>
                                            </div>
                                            <div className="w-10 h-0.5 bg-slate-100 relative">
                                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                                            </div>
                                            <div className="text-left font-bold">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">To</p>
                                                <p className="text-xs font-bold text-slate-700 truncate max-w-[120px]">{booking.dropLocation || booking.destination}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8 px-8 border-x border-slate-50">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Distance</p>
                                                <p className="text-xs font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-center mt-0.5">
                                                    {booking.distanceKm || '0'} KM
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Date & Time</p>
                                                <p className="text-xs font-bold text-slate-600 whitespace-nowrap">
                                                    {formatDate(booking.rideTime)} • {formatTime(booking.rideTime)}
                                                </p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Seats</p>
                                                <p className="text-xs font-bold text-slate-600">{booking.seatsBooked}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Fare & Actions */}
                                    <div className="flex items-center justify-between lg:justify-end gap-6 w-full lg:w-1/4">
                                        <div className="text-right">
                                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Fare</p>
                                            <p className="text-xl font-black text-slate-800 tracking-tight">₹{Math.round(booking.amount)}</p>
                                        </div>

                                        <div className="flex flex-col gap-2 min-w-[140px]">
                                            {booking.status === 'APPROVED' && booking.paymentStatus !== 'PAID' && (
                                                <button
                                                    onClick={() => openPaymentModal(booking)}
                                                    disabled={payingId === booking.id}
                                                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-[10px] shadow-md shadow-blue-100 transition-all uppercase tracking-widest leading-none"
                                                >
                                                    Pay Now
                                                </button>
                                            )}

                                            {booking.status === 'PAYMENT_SUCCESS' && (
                                                <div className="flex items-center justify-center gap-1.5 py-2.5 bg-emerald-50 text-emerald-600 rounded-xl text-[9px] font-black uppercase tracking-widest border border-emerald-100">
                                                    <FaCheckCircle /> Paid
                                                </div>
                                            )}

                                            {['PENDING_APPROVAL', 'APPROVED', 'PAYMENT_SUCCESS'].includes(booking.status) && (
                                                <button
                                                    onClick={() => handleCancelBooking(booking.id)}
                                                    className="w-full text-[9px] font-bold text-slate-400 hover:text-red-500 transition-colors uppercase tracking-widest text-center"
                                                >
                                                    Cancel Request
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Payment Modal */}
            {selectedBooking && (
                <PaymentModal
                    isOpen={isPaymentModalOpen}
                    onClose={() => setIsPaymentModalOpen(false)}
                    onConfirm={handlePayment}
                    amount={selectedBooking.amount}
                    bookingId={selectedBooking.id}
                />
            )}

            <AnimatePresence>
                {isConfirmModalOpen && (
                    <StatusModal
                        type="confirm"
                        title="Cancel Booking?"
                        message="Are you sure you want to cancel this booking request?"
                        actionLabel="Cancel Booking"
                        cancelLabel="Keep Booking"
                        onAction={confirmCancelBooking}
                        onClose={() => setIsConfirmModalOpen(false)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};

export default UserRides;
