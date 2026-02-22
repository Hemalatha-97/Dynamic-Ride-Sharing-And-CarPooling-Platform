import React from 'react';
import { motion } from 'framer-motion';
import { FaBell, FaStar, FaShieldAlt, FaLeaf } from 'react-icons/fa';

export const NeverMissRide = () => {
    return (
        <section className="py-24 bg-slate-900 relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/20 blur-[100px] rounded-full pointer-events-none"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/20 blur-[100px] rounded-full pointer-events-none"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col lg:flex-row items-center gap-16">
                    <div className="flex-1">
                        <motion.div
                            initial={{ opacity: 0, x: -50 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="text-secondary font-bold tracking-wider uppercase text-sm mb-2 block">Stay Connected</span>
                            <h2 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
                                Never miss a <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">ride!</span>
                            </h2>
                            <p className="text-slate-300 text-lg mb-8 leading-relaxed">
                                Get instant notifications when a ride matches your route. Customize your alerts for specific times, routes, or drivers.
                            </p>

                            <div className="space-y-4">
                                <FeatureItem icon={<FaBell className="text-yellow-400" />} text="Real-time request alerts" />
                                <FeatureItem icon={<FaStar className="text-yellow-400" />} text="Priority booking for top-rated passengers" />
                                <FeatureItem icon={<FaLeaf className="text-green-400" />} text="Eco-impact tracking for every trip" />
                            </div>
                        </motion.div>
                    </div>

                    <div className="flex-1 w-full relative">
                        {/* Placeholder for future content if needed, or just empty */}
                        <div className="relative z-10 p-6 rounded-3xl opacity-0">
                            {/* Content Removed as per request */}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export const OnlyOnDynamicRide = () => {
    return (
        <section className="py-24 bg-white relative">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <span className="text-primary font-bold tracking-wider uppercase text-sm">Exclusive Features</span>
                    <h2 className="text-4xl md:text-5xl font-black text-slate-900 mt-2">Only on DynamicRide...</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <Card
                        title="Verified Profiles"
                        desc="Government ID verification for 100% of our drivers and passengers."
                        color="bg-blue-50"
                        icon={<FaShieldAlt className="text-blue-600 text-3xl" />}
                    />
                    <Card
                        title="Carbon Credits"
                        desc="Earn rewards for every kg of CO2 you save by carpooling."
                        color="bg-green-50"
                        icon={<FaLeaf className="text-green-600 text-3xl" />}
                    />
                    <Card
                        title="Smart Matching"
                        desc="Our AI finds the perfect ride match based on your route and preferences."
                        color="bg-purple-50"
                        icon={<FaStar className="text-purple-600 text-3xl" />}
                    />
                </div>
            </div>
        </section>
    );
};

const FeatureItem = ({ icon, text }) => (
    <div className="flex items-center gap-4 p-4 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors">
        <div className="p-2 bg-white/10 rounded-lg">{icon}</div>
        <span className="text-white font-medium">{text}</span>
    </div>
);

const Card = ({ title, desc, color, icon }) => (
    <motion.div
        whileHover={{ y: -10 }}
        className={`${color} p-8 rounded-3xl border border-slate-100 hover:shadow-xl transition-all duration-300`}
    >
        <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-6">
            {icon}
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">{title}</h3>
        <p className="text-slate-600 leading-relaxed font-medium">{desc}</p>
    </motion.div>
);
