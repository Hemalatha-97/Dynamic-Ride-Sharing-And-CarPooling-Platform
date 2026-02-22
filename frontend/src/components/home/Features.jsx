import React from 'react';
import { motion } from 'framer-motion';
import { FaUserShield, FaMapMarkedAlt, FaWallet, FaMobileAlt } from 'react-icons/fa';

const features = [
    {
        icon: <FaUserShield className="text-4xl text-primary" />,
        title: "Verified Community",
        description: "Travel with confidence. All members are verified with government ID and community ratings.",
        delay: 0.1
    },
    {
        icon: <FaMapMarkedAlt className="text-4xl text-secondary" />,
        title: "Real-Time Tracking",
        description: "Share your live location with friends and family for added safety during your journey.",
        delay: 0.2
    },
    {
        icon: <FaWallet className="text-4xl text-purple-500" />,
        title: "Smart Cost Splitting",
        description: "Automated fair calculation and secure payments. No more awkward cash conversations.",
        delay: 0.3
    },
    {
        icon: <FaMobileAlt className="text-4xl text-blue-500" />,
        title: "Instant Booking",
        description: "Book a ride in seconds with our user-friendly app. Filter by time, price, and comfort.",
        delay: 0.4
    }
];

const Features = () => {
    return (
        <section id="features" className="py-24 bg-slate-50 relative z-10">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16 max-w-2xl mx-auto">
                    <motion.span
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-secondary font-bold tracking-wider uppercase text-sm"
                    >
                        Why Choose DynamicRide?
                    </motion.span>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2 mb-6"
                    >
                        Everything you need for a perfect ride
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="text-slate-600 text-lg"
                    >
                        We’ve re-imagined carpooling to be safe, reliable, and effortless for everyone.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {features.map((feature, index) => (
                        <FeatureCard key={index} {...feature} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const FeatureCard = ({ icon, title, description, delay }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay }}
            className="bg-white p-8 rounded-3xl hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 border border-slate-100 hover:border-primary/10 group"
        >
            <div className="w-16 h-16 bg-slate-50 rounded-2xl shadow-sm flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                {icon}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-3">{title}</h3>
            <p className="text-slate-600 leading-relaxed">{description}</p>
        </motion.div>
    );
};

export default Features;
