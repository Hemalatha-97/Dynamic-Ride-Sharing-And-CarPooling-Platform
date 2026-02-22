import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FaShieldAlt } from 'react-icons/fa';

const slides = [
    {
        id: 1,
        highlight: "Dynamic Pricing.",
        subtext: "Experience the fairest way to travel with DynamicRide. Connect with verified commuters for reliable, eco-friendly, and ultra-affordable journeys.",
        image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?q=80&w=1470&auto=format&fit=crop",
        gradientFrom: "secondary",
        gradientTo: "teal-300"
    },
    {
        id: 2,
        highlight: "Reduce Traffic.",
        subtext: "Join the movement to decongest our cities. Every shared ride takes a car off the road and helps the planet breathe.",
        image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1421&auto=format&fit=crop",
        gradientFrom: "accent",
        gradientTo: "orange-300"
    },
    {
        id: 3,
        highlight: "Make Friends.",
        subtext: "Turn your boring commute into a networking opportunity. Meet interesting people from your community every day.",
        image: "https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?q=80&w=1469&auto=format&fit=crop",
        gradientFrom: "blue-400",
        gradientTo: "purple-400"
    }
];

const HeroSection = () => {
    const [currentSlide, setCurrentSlide] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slides.length);
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    const slide = slides[currentSlide];

    return (
        <section className="relative min-h-screen flex items-center pt-20 pb-12 lg:pt-28 lg:pb-20 overflow-hidden bg-gradient-to-br from-primary to-[#4a0a7d]">
            {/* Background Elements */}
            <div className="absolute top-0 right-0 -z-10 w-2/3 h-full bg-white/5 blur-3xl rounded-bl-full transform translate-x-1/3" />
            <div className="absolute bottom-0 left-0 -z-10 w-1/2 h-1/2 bg-secondary/10 blur-3xl rounded-tr-full" />

            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150"></div>

            <div className="container mx-auto px-6 flex flex-col lg:flex-row items-center gap-10 lg:gap-16 relative z-10">
                {/* Text Content */}
                <div className="flex-1 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/90 font-medium text-sm backdrop-blur-sm">
                        <span className="w-2 h-2 rounded-full bg-secondary animate-pulse"></span>
                        The Smarter Way to Travel
                    </div>

                    <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight tracking-tight min-h-[3.2em] lg:min-h-[auto]">
                        DynamicRide:<br />The Ultimate Hub<br />
                        <AnimatePresence mode="wait">
                            <motion.span
                                key={slide.id}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                transition={{ duration: 0.5 }}
                                className={`text-transparent bg-clip-text bg-gradient-to-r from-${slide.gradientFrom} to-${slide.gradientTo}`}

                            >
                                {slide.highlight}
                            </motion.span>
                        </AnimatePresence>
                    </h1>

                    <div className="min-h-[4em] mb-6">
                        <AnimatePresence mode="wait">
                            <motion.p
                                key={slide.id}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.5 }}
                                className="text-xl text-blue-100/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-light"
                            >
                                {slide.subtext}
                            </motion.p>
                        </AnimatePresence>
                    </div>

                    <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4">
                        <Link
                            to="/register"
                            className="px-8 py-3.5 bg-secondary text-white text-lg font-bold rounded-2xl shadow-xl shadow-secondary/20 hover:bg-secondary-hover transform hover:-translate-y-1 transition-all duration-300 text-center"
                        >
                            Get Started
                        </Link>
                        <button
                            onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })}
                            className="px-8 py-3.5 bg-white/10 backdrop-blur-md border border-white/20 text-white text-lg font-bold rounded-2xl hover:bg-white/20 transform hover:-translate-y-1 transition-all duration-300 text-center cursor-pointer"
                        >
                            Learn More
                        </button>
                    </div>
                </div>

                {/* Illustration / Image Area */}
                <div className="flex-1 relative w-full max-w-lg lg:max-w-xl">
                    <div className="relative z-10 rounded-[2.5rem] overflow-hidden shadow-2xl border-4 border-white/20 transform rotate-2 hover:rotate-0 transition-transform duration-500 group aspect-[4/3]">
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"></div>
                        <AnimatePresence mode="wait">
                            <motion.img
                                key={slide.id}
                                src={slide.image}
                                alt="Carpooling Lifestyle"
                                initial={{ opacity: 0, scale: 1.1 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.8 }}
                                className="w-full h-full object-cover absolute inset-0"
                            />
                        </AnimatePresence>
                    </div>

                    {/* Stats Cards */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.6 }}
                        className="absolute -bottom-8 -left-8 bg-white p-5 rounded-2xl shadow-xl z-20 flex items-center gap-4 max-w-xs animate-float"
                    >
                        <div className="bg-primary/10 p-3 rounded-xl text-primary">
                            <FaShieldAlt className="text-2xl" />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Safety First</p>
                            <p className="text-bg-dark font-bold text-lg">Verified Drivers</p>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                        className="absolute top-10 -right-10 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg z-20 border border-white/50"
                    >
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                            <span className="text-sm font-bold text-slate-700">Live Active Rides</span>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
