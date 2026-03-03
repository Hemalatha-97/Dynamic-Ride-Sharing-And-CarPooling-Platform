import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            if (window.scrollY > 20) {
                setScrolled(true);
            } else {
                setScrolled(false);
            }
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav
            className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'bg-slate-900/90 backdrop-blur-md shadow-lg py-3 border-b border-white/10' : 'bg-transparent py-5'
                }`}
        >
            <div className="container mx-auto px-6 flex justify-between items-center">
                {/* Logo */}
                <Link to="/" className="text-2xl font-bold flex items-center gap-2">
                    <span className="text-secondary text-3xl">✦</span>
                    <span className="text-white font-extrabold tracking-tight transition-colors duration-300">
                        DynamicRide
                    </span>
                </Link>

                {/* Desktop Menu (Nav Links + Auth Buttons) */}
                <div className="hidden md:flex items-center gap-10">
                    {/* Desktop Nav Links */}
                    <div className="flex items-center">
                        <Link
                            to="/"
                            className="text-white/90 hover:text-white font-bold transition-all duration-300 text-sm tracking-wide border-r border-white/20 pr-8 mr-8"
                        >
                            Home
                        </Link>
                        <button
                            onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
                            className="text-white/90 hover:text-white font-bold transition-all duration-300 text-sm tracking-wide cursor-pointer border-r border-white/20 pr-8 mr-8"
                        >
                            About Us
                        </button>
                    </div>

                    {/* Desktop Auth Buttons */}
                    <div className="flex items-center space-x-4">
                        <Link
                            to="/login"
                            className={`px-6 py-2.5 rounded-full border-2 font-bold text-sm transition-all duration-300 ${scrolled
                                ? 'border-white/20 text-white hover:bg-white/10'
                                : 'border-white/30 text-white hover:bg-white hover:text-primary hover:border-white'
                                }`}
                        >
                            Log in
                        </Link>
                        <Link
                            to="/register"
                            className="px-6 py-2.5 rounded-full bg-secondary text-white font-bold text-sm shadow-lg hover:bg-secondary-hover hover:shadow-secondary/50 transition-all duration-300 transform hover:-translate-y-0.5"
                        >
                            Sign Up
                        </Link>
                    </div>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden text-2xl focus:outline-none text-white transition-colors duration-300"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {isOpen ? <FaTimes /> : <FaBars />}
                </button>
            </div>

            {/* Mobile Dropdown */}
            <div className={`md:hidden absolute top-full left-0 w-full bg-slate-900/98 backdrop-blur-2xl border-t border-white/10 py-8 px-6 flex flex-col items-center space-y-6 transition-all duration-500 origin-top shadow-2xl ${isOpen ? 'opacity-100 scale-y-100' : 'opacity-0 scale-y-0 pointer-events-none'}`}>
                <div className="flex flex-col gap-3 w-full">
                    <Link
                        to="/"
                        className="w-full text-center py-4 rounded-xl text-white/90 font-bold text-lg hover:bg-white/5 transition-all active:scale-95"
                        onClick={() => setIsOpen(false)}
                    >
                        Home
                    </Link>
                    <button
                        className="w-full text-center py-4 rounded-xl text-white/90 font-bold text-lg hover:bg-white/5 transition-all cursor-pointer active:scale-95"
                        onClick={() => {
                            setIsOpen(false);
                            setTimeout(() => {
                                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                            }, 300);
                        }}
                    >
                        About Us
                    </button>
                    <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent my-2 w-full"></div>
                    <Link
                        to="/login"
                        className="w-full text-center py-4 rounded-xl border border-white/10 text-white font-bold text-lg hover:bg-white/5 transition-all shadow-lg active:scale-95"
                        onClick={() => setIsOpen(false)}
                    >
                        Log in
                    </Link>
                    <Link
                        to="/register"
                        className="w-full text-center py-4 rounded-xl bg-secondary text-white font-bold text-lg hover:bg-secondary-hover shadow-xl shadow-secondary/20 transition-all active:scale-95"
                        onClick={() => setIsOpen(false)}
                    >
                        Sign Up
                    </Link>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
