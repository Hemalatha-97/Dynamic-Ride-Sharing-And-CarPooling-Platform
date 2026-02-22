import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn, FaHeart, FaArrowRight, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer className="relative bg-slate-950 text-slate-300 border-t border-slate-900 overflow-hidden">
            {/* Decorative Elements */}
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none -translate-y-1/2"></div>
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl pointer-events-none translate-y-1/2"></div>

            <div className="container mx-auto px-6 pt-20 pb-10 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
                    {/* Brand Section */}
                    <div className="lg:col-span-1 space-y-6">
                        <Link to="/" className="inline-flex items-center gap-2 group">
                            <span className="text-secondary text-3xl group-hover:rotate-12 transition-transform duration-300">✦</span>
                            <span className="text-2xl font-bold text-white tracking-tight">DynamicRide</span>
                        </Link>
                        <p className="text-slate-400 leading-relaxed text-sm max-w-xs">
                            Reimagining urban mobility with a focus on safety, reliability, and community. Join the movement towards sustainable transportation.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <SocialLink href="#" icon={<FaFacebookF />} label="Facebook" />
                            <SocialLink href="#" icon={<FaTwitter />} label="Twitter" />
                            <SocialLink href="#" icon={<FaInstagram />} label="Instagram" />
                            <SocialLink href="#" icon={<FaLinkedinIn />} label="LinkedIn" />
                        </div>
                    </div>

                    {/* Navigation Columns */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 lg:col-span-2">
                        <div>
                            <h4 className="text-white font-semibold mb-6">Company</h4>
                            <ul className="space-y-4 text-sm">
                                <FooterLink to="/about" text="About Us" />
                                <FooterLink to="/careers" text="Careers" badge="Hiring" />
                                <FooterLink to="/blog" text="Blog" />
                                <FooterLink to="/press" text="Press" />
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-6">Product</h4>
                            <ul className="space-y-4 text-sm">
                                <FooterLink to="/how-it-works" text="How it Works" />
                                <FooterLink to="/safety" text="Trust & Safety" />
                                <FooterLink to="/driver" text="Drive with Us" />
                                <FooterLink to="/rider" text="Ride with Us" />
                            </ul>
                        </div>
                        <div>
                            <h4 className="text-white font-semibold mb-6">Support</h4>
                            <ul className="space-y-4 text-sm">
                                <FooterLink to="/help" text="Help Center" />
                                <FooterLink to="/terms" text="Terms of Service" />
                                <FooterLink to="/privacy" text="Privacy Policy" />
                                <FooterLink to="/contact" text="Contact Us" />
                            </ul>
                        </div>
                    </div>

                    {/* Newsletter Section */}
                    <div className="lg:col-span-1">
                        <h4 className="text-white font-semibold mb-6">Stay Updated</h4>
                        <p className="text-slate-400 text-sm mb-4">
                            Subscribe to our newsletter for the latest features and urban mobility news.
                        </p>
                        <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
                            <div className="relative">
                                <FaEnvelope className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <input
                                    type="email"
                                    placeholder="Enter your email"
                                    className="w-full bg-slate-900 border border-slate-800 rounded-lg py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
                            >
                                Subscribe <FaArrowRight size={12} />
                            </button>
                        </form>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
                    <p>&copy; {new Date().getFullYear()} DynamicRide Inc. All rights reserved.</p>

                    <div className="flex items-center gap-1.5 order-first md:order-none">
                        <span>Made with</span>
                        <FaHeart className="text-red-500 animate-pulse text-xs" />
                        <span>for better communities</span>
                    </div>

                    <div className="flex items-center gap-6">
                        <button className="hover:text-white transition-colors">Privacy</button>
                        <button className="hover:text-white transition-colors">Terms</button>
                        <button className="hover:text-white transition-colors">Cookies</button>
                    </div>
                </div>
            </div>
        </footer>
    );
};

// Sub-components
const FooterLink = ({ to, text, badge }) => (
    <li>
        <Link
            to={to}
            className="group flex items-center justify-between hover:text-blue-400 transition-colors duration-200"
        >
            <span className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-blue-500 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                {text}
            </span>
            {badge && (
                <span className="text-[10px] uppercase font-bold bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full">
                    {badge}
                </span>
            )}
        </Link>
    </li>
);

const SocialLink = ({ href, icon, label }) => (
    <a
        href={href}
        aria-label={label}
        className="w-9 h-9 rounded-full bg-slate-900/80 flex items-center justify-center text-slate-400 hover:bg-white hover:text-slate-900 hover:-translate-y-1 transition-all duration-300 border border-slate-800"
    >
        {icon}
    </a>
);

export default Footer;
