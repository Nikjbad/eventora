import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContextObject';
import { FaTicketAlt } from 'react-icons/fa';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="sticky top-0 z-40 px-4 sm:px-6 lg:px-8 pt-4">
            <nav className="container mx-auto card-3d rounded-2xl px-5 py-3.5 bg-white/95 backdrop-blur-md">
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl btn-3d-primary flex items-center justify-center text-white text-lg">
                            <FaTicketAlt />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xl font-extrabold tracking-tight text-slate-900 leading-none">
                                Eventora
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-600 mt-0.5">
                                Live Experiences
                            </span>
                        </div>
                    </Link>

                    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
                        <Link
                            to="/"
                            className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                        >
                            Events
                        </Link>
                        {user ? (
                            <>
                                <Link
                                    to={user.role === 'admin' ? '/admin' : '/dashboard'}
                                    className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 bg-slate-100 border border-slate-200 hover:border-indigo-300 hover:text-slate-900 transition"
                                >
                                    Dashboard
                                </Link>
                                <button
                                    onClick={handleLogout}
                                    className="btn-3d-secondary px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="btn-3d-primary px-5 py-2 rounded-xl text-sm font-bold"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>
        </header>
    );
};

export default Navbar;
