import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaMinus } from 'react-icons/fa';

const faqs = [
    {
        question: "How do I book a ride?",
        answer: "Booking a ride is simple! Just enter your pickup and drop-off locations, choose a convenient time, and browse available rides. Once you find a match, request to book and wait for the driver's approval."
    },
    {
        question: "Is DynamicRide safe?",
        answer: "Safety is our top priority. All drivers and passengers verify their identities with government ID. We also have a community rating system, and you can share your live trip status with friends and family."
    },
    {
        question: "How are costs calculated?",
        answer: "Our smart algorithm calculates a fair contribution for gas and vehicle wear and tear based on the distance of the trip. The cost is fixed before you book, so there are no surprises."
    },
    {
        question: "Can I cancel my booking?",
        answer: "Yes, you can cancel your booking through the app. However, to be respectful of others' time, we have a cancellation policy. Please check the specific ride details for cancellation fees if you cancel last minute."
    },
    {
        question: "How do I become a driver?",
        answer: "Sign up as a user, then navigate to 'Offer a Ride' to complete your driver profile. You'll need to upload your driver's license and vehicle details for verification before you can start offering rides."
    }
];

const FAQSection = () => {
    return (
        <section className="py-24 bg-white" id="faq">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16 max-w-2xl mx-auto">
                    <span className="text-secondary font-bold tracking-wider uppercase text-sm">Got Questions?</span>
                    <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2">Frequently Asked Questions</h2>
                </div>

                <div className="max-w-3xl mx-auto space-y-4">
                    {faqs.map((faq, index) => (
                        <FAQItem key={index} faq={faq} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const FAQItem = ({ faq }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="border border-slate-200 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-md">
            <button
                className="w-full flex justify-between items-center p-6 text-left bg-white hover:bg-slate-50 transition-colors focus:outline-none"
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="text-lg font-bold text-slate-900">{faq.question}</span>
                <span className={`p-2 rounded-full ${isOpen ? 'bg-secondary text-white' : 'bg-slate-100 text-slate-500'} transition-all duration-300`}>
                    {isOpen ? <FaMinus size={12} /> : <FaPlus size={12} />}
                </span>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                    >
                        <div className="p-6 pt-0 text-slate-600 leading-relaxed bg-white border-t border-slate-50">
                            {faq.answer}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FAQSection;
