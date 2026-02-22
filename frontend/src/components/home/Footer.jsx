import React from 'react';
import { Link } from 'react-router-dom';
import { FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn } from 'react-icons/fa';

const Footer = () => {
    return (
        <footer id="footer" className="bg-bg-dark text-white pt-20 pb-10 border-t border-white/5">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-start gap-12 mb-16">
                    {/* Brand */}
                    <div className="max-w-sm">
                        <Link to="/" className="text-3xl font-bold flex items-center gap-2 mb-6">
                            <span className="text-secondary text-4xl">✦</span>
                            <span className="font-extrabold tracking-tight">DynamicRide</span>
                        </Link>
                        <p className="text-slate-400 leading-relaxed mb-6">
                            Building the world's most trusted ride-sharing community.
                            We connect people to make travel more social, affordable, and sustainable.
                        </p>
                        <div className="flex gap-4">
                            <SocialIcon icon={<FaFacebookF />} href="#" />
                            <SocialIcon icon={<FaTwitter />} href="#" />
                            <SocialIcon icon={<FaInstagram />} href="#" />
                            <SocialIcon icon={<FaLinkedinIn />} href="#" />
                        </div>
                    </div>

                    {/* Links Grid */}
                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-16">
                        <div>
                            <h4 className="text-lg font-bold mb-6 text-white">Platform</h4>
                            <ul className="space-y-4">
                                <FooterLink to="/how-it-works" text="How it Works" />
                                <FooterLink to="/ride" text="Find a Ride" />
                                <FooterLink to="/offer" text="Offer a Ride" />
                                <FooterLink to="/trust" text="Trust & Safety" />
                            </ul>
                        </div>

                        <div>
                            <h4 className="text-lg font-bold mb-6 text-white">Company</h4>
                            <ul className="space-y-4">
                                <FooterLink to="/about" text="About Us" />
                                <FooterLink to="/careers" text="Careers" />
                                <FooterLink to="/blog" text="Blog" />
                                <FooterLink to="/contact" text="Contact" />
                            </ul>
                        </div>

                        <div className="hidden lg:block">
                            <h4 className="text-lg font-bold mb-6 text-white">Legal</h4>
                            <ul className="space-y-4">
                                <FooterLink to="/terms" text="Terms" />
                                <FooterLink to="/privacy" text="Privacy" />
                                <FooterLink to="/cookies" text="Cookies" />
                            </ul>
                        </div>
                    </div>
                </div>

                <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-slate-500 text-sm">
                        &copy; {new Date().getFullYear()} DynamicRide Inc. All rights reserved.
                    </p>
                    <div className="flex gap-6 lg:hidden">
                        <Link to="/privacy" className="text-slate-500 hover:text-white text-sm">Privacy</Link>
                        <Link to="/terms" className="text-slate-500 hover:text-white text-sm">Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
};

const SocialIcon = ({ icon, href }) => (
    <a
        href={href}
        className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:bg-primary hover:text-white transition-all duration-300"
    >
        {icon}
    </a>
);

const FooterLink = ({ to, text }) => (
    <li>
        <Link
            to={to}
            className="text-slate-400 hover:text-secondary transition-colors duration-300 font-medium"
        >
            {text}
        </Link>
    </li>
);

export default Footer;
