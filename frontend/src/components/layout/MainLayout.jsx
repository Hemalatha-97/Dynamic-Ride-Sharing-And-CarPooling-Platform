import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../home/Navbar';
import Footer from '../home/Footer';

const MainLayout = () => {
    return (
        <div className="min-h-screen bg-bg-light font-sans text-text-main flex flex-col">
            <Navbar />
            <main className="flex-grow pt-0">
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default MainLayout;
