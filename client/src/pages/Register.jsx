import { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContextObject';
import { useNavigate, Link } from 'react-router-dom';
import { FaUserPlus } from 'react-icons/fa';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { register, verifyOTP } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (!showOTP) {
                await register(name, email, password);
                setShowOTP(true);
                setError('');
            } else {
                const data = await verifyOTP(email, otp);
                if (data?.role === 'admin') navigate('/admin');
                else navigate('/dashboard');
            }
        } catch (err) {
            setError(typeof err === 'string' ? err : err?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto mt-12 scene-3d">
            <div className="card-3d rounded-3xl p-8 sm:p-10">
                <div className="text-center mb-8">
                    <div className="w-14 h-14 mx-auto mb-5 rounded-2xl btn-3d-primary flex items-center justify-center text-xl">
                        <FaUserPlus />
                    </div>
                    <h2 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Create an Account</h2>
                    <p className="text-slate-500 text-sm">Join Eventora today</p>
                </div>

                {error && (
                    <div className="bg-rose-50 text-rose-700 p-3.5 rounded-xl mb-6 text-center text-sm border border-rose-200">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {!showOTP ? (
                        <>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Your name"
                                    className="input-3d w-full px-4 py-3 rounded-xl text-sm"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="you@example.com"
                                    className="input-3d w-full px-4 py-3 rounded-xl text-sm"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                    Password
                                </label>
                                <input
                                    type="password"
                                    required
                                    placeholder="Create a password"
                                    className="input-3d w-full px-4 py-3 rounded-xl text-sm"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </>
                    ) : (
                        <div>
                            <p className="text-sm text-emerald-700 bg-emerald-50 p-3.5 mb-4 rounded-xl border border-emerald-200">
                                An OTP has been sent to your email. Please verify your account.
                            </p>
                            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                Verification Code (OTP)
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="6-digit code"
                                className="input-3d w-full px-4 py-3.5 rounded-xl font-bold tracking-[0.35em] text-center text-lg"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength="6"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-3d-primary w-full font-bold py-3.5 rounded-xl text-sm cursor-pointer mt-2"
                    >
                        {loading ? 'Processing...' : showOTP ? 'Verify & Complete' : 'Sign Up'}
                    </button>
                </form>

                {!showOTP && (
                    <p className="text-center mt-8 text-sm text-slate-500">
                        Already have an account?{' '}
                        <Link to="/login" className="text-indigo-600 font-bold hover:text-indigo-800 transition">
                            Sign in
                        </Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default Register;
