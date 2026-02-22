import React from 'react';
import HeroSection from '../components/home/HeroSection';
import Features from '../components/home/Features';
import FAQSection from '../components/home/FAQSection';
import CTASection from '../components/home/CTASection';

const Home = () => {
    return (
        <div className="flex flex-col min-h-screen">
            <HeroSection />
            <Features />
            <FAQSection />
            <CTASection />
        </div>
    );
};

export default Home;
