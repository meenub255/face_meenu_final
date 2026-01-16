import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginAdmin } from '../api';

const AdminLogin = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const data = await loginAdmin(username, password);
            if (data.status === 'success') {
                navigate('/admin/dashboard');
            } else {
                setError('Invalid credentials');
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center w-full max-w-md mx-auto animate-fade-in text-white">
            <h2 className="text-2xl font-bold mb-8 text-center bg-gradient-to-r from-[var(--accent-color)] to-violet-400 bg-clip-text text-transparent">
                Admin Access
            </h2>

            <form onSubmit={handleSubmit} className="w-full space-y-6">
                <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Username</label>
                    <input
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter admin username"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-[var(--text-secondary)] mb-2">Password</label>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        required
                    />
                </div>

                {error && (
                    <div className="p-3 bg-red-500/20 border border-red-500/30 text-red-200 text-sm rounded-lg text-center">
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full py-3 text-lg"
                >
                    {loading ? 'Authenticating...' : 'Sign In'}
                </button>
            </form>

            <div className="mt-8 text-center space-y-4">
                <p className="text-[var(--text-secondary)] text-sm">
                    Don't have an account?{' '}
                    <Link to="/admin/register" className="text-[var(--accent-color)] hover:underline">
                        Register Admin
                    </Link>
                </p>
                <div className="pt-4 border-t border-[var(--glass-border)]">
                    <Link to="/login" className="text-sm text-gray-400 hover:text-white transition-colors">
                        ← Back to User Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
