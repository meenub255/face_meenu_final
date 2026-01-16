import React, { useEffect, useState } from 'react';
import { getStats, logoutAdmin } from '../api';
import { Link, useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const data = await getStats();
            setStats(data);
        } catch (err) {
            setError('Failed to load dashboard statistics');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logoutAdmin();
        navigate('/admin/login');
    };

    const handleRefresh = () => {
        setLoading(true);
        fetchStats();
    };

    return (
        <div className="flex flex-col w-full animate-fade-in text-white max-w-5xl mx-auto">
            <div className="flex justify-between items-center mb-10">
                <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                        Admin Dashboard
                    </h2>
                    <p className="text-[var(--text-secondary)] mt-1">Real-time attendance insights & management</p>
                </div>
                <div className="flex gap-4">
                    <button
                        onClick={handleRefresh}
                        className="p-2 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                        title="Refresh Data"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </button>
                    <button
                        onClick={handleLogout}
                        className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors text-sm font-medium"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-40 bg-white/5 rounded-2xl border border-white/10"></div>
                    ))}
                </div>
            ) : error ? (
                <div className="p-8 text-center glass-panel bg-red-500/5 border-red-500/20">
                    <p className="text-red-300 mb-4">{error}</p>
                    <button onClick={fetchStats} className="text-[var(--accent-color)] hover:underline">Try Again</button>
                </div>
            ) : (
                <div className="space-y-8">
                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="glass-panel p-6 flex flex-col justify-between hover:border-[var(--accent-color)] transition-all group">
                            <span className="text-[var(--text-secondary)] text-sm font-medium">Weekly Attendance</span>
                            <div className="flex items-end justify-between mt-4">
                                <span className="text-4xl font-bold">{stats.daily.reduce((acc, curr) => acc + curr.count, 0)}</span>
                                <div className="text-[var(--success)] flex items-center text-xs bg-green-500/10 px-2 py-1 rounded-full">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M12 7a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0V8.414l-4.293 4.293a1 1 0 01-1.414 0L8 10.414l-4.293 4.293a1 1 0 01-1.414-1.414l5-5a1 1 0 011.414 0L11 10.586 14.586 7H12z" clipRule="evenodd" />
                                    </svg>
                                    Active
                                </div>
                            </div>
                        </div>

                        <Link to="/admin" className="glass-panel p-6 flex flex-col justify-between hover:border-[var(--accent-color)] transition-all group">
                            <span className="text-[var(--text-secondary)] text-sm font-medium">User Management</span>
                            <div className="flex items-center justify-between mt-4">
                                <span className="text-lg font-semibold text-[var(--accent-color)] group-hover:translate-x-1 transition-transform">View Users →</span>
                                <div className="p-3 bg-[var(--accent-glow)] rounded-xl">
                                    <svg className="w-6 h-6 text-[var(--accent-color)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                    </svg>
                                </div>
                            </div>
                        </Link>

                        <Link to="/attendance" className="glass-panel p-6 flex flex-col justify-between hover:border-[var(--accent-color)] transition-all group">
                            <span className="text-[var(--text-secondary)] text-sm font-medium">Attendance Logs</span>
                            <div className="flex items-center justify-between mt-4">
                                <span className="text-lg font-semibold text-[var(--accent-color)] group-hover:translate-x-1 transition-transform">User History →</span>
                                <div className="p-3 bg-[var(--accent-glow)] rounded-xl">
                                    <svg className="w-6 h-6 text-[var(--accent-color)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                    </svg>
                                </div>
                            </div>
                        </Link>
                    </div>

                    {/* Chart Area (Simplified Representation) */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div className="glass-panel p-8">
                            <h3 className="text-lg font-semibold mb-8">Daily Attendance</h3>
                            <div className="flex items-end justify-between h-48 gap-2">
                                {stats.daily.map((day, idx) => (
                                    <div key={idx} className="flex flex-col items-center flex-1 group">
                                        <div
                                            className="w-full bg-gradient-to-t from-[var(--accent-color)] to-violet-400 rounded-t-lg transition-all duration-500 relative"
                                            style={{ height: `${stats.daily.length > 0 ? (day.count / Math.max(...stats.daily.map(d => d.count || 1))) * 100 : 0}%`, minHeight: '4px' }}
                                        >
                                            <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-white text-black text-xs font-bold py-1 px-2 rounded whitespace-nowrap shadow-xl">
                                                {day.count} records
                                            </div>
                                        </div>
                                        <span className="text-xs text-[var(--text-secondary)] mt-4">{day.date}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="glass-panel p-8">
                            <h3 className="text-lg font-semibold mb-6 text-center">Peak Hours Distribution</h3>
                            <div className="space-y-4 max-h-56 overflow-y-auto pr-2 custom-scrollbar">
                                {stats.peak_hours.length > 0 ? (
                                    stats.peak_hours.map((hour, idx) => (
                                        <div key={idx} className="flex items-center gap-4">
                                            <span className="text-xs font-mono w-12 text-[var(--text-secondary)]">{hour.hour}</span>
                                            <div className="flex-1 h-3 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-[var(--accent-color)] rounded-full transition-all duration-500"
                                                    style={{ width: `${(hour.count / Math.max(...stats.peak_hours.map(h => h.count || 1))) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-xs font-bold w-12 text-right">{hour.count}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="h-full flex items-center justify-center text-[var(--text-secondary)] italic">
                                        No data available yet
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
