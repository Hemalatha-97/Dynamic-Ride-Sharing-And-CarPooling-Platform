import React from 'react';
import { FaMoneyBillWave, FaChartLine, FaWallet } from 'react-icons/fa';

const DriverEarnings = () => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-white mb-6">Earnings Overview</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-2xl p-6 text-white shadow-lg border border-green-500/30">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-green-100 mb-1">Total Earnings</p>
                            <h3 className="text-3xl font-bold">$0.00</h3>
                        </div>
                        <div className="p-3 bg-white/20 rounded-lg">
                            <FaMoneyBillWave className="text-2xl" />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 mb-1">Current Balance</p>
                            <h3 className="text-3xl font-bold text-white">$0.00</h3>
                        </div>
                        <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg">
                            <FaWallet className="text-2xl" />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-800 rounded-2xl p-6 shadow-xl border border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-slate-400 mb-1">Pending Payouts</p>
                            <h3 className="text-3xl font-bold text-white">$0.00</h3>
                        </div>
                        <div className="p-3 bg-yellow-500/10 text-yellow-400 rounded-lg">
                            <span className="text-xl">🕒</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-6">
                <h3 className="font-bold text-white mb-4">Recent Transactions</h3>
                <div className="text-center text-slate-500 py-4 italic">
                    No transactions yet.
                </div>
            </div>
        </div>
    );
};

export default DriverEarnings;
