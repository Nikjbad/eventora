import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContextObject';
import api from '../utils/axios';
import { Link, useNavigate } from 'react-router-dom';
import { FaTicketAlt, FaTimesCircle } from 'react-icons/fa';

const UserDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchBookings = useCallback(async () => {
        try {
            const { data } = await api.get('/bookings/my');
            setError('');
            setBookings(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error('Error fetching bookings', err);
            setError(err.response?.data?.message || 'Failed to load bookings.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        let cancelled = false;
        api.get('/bookings/my')
            .then(({ data }) => {
                if (cancelled) return;
                setError('');
                setBookings(Array.isArray(data) ? data : []);
            })
            .catch((err) => {
                if (cancelled) return;
                console.error('Error fetching bookings', err);
                setError(err.response?.data?.message || 'Failed to load bookings.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [user, navigate]);

    const cancelBooking = async (id) => {
        if (window.confirm('Are you sure you want to cancel this booking request?')) {
            try {
                await api.delete(`/bookings/${id}`);
                fetchBookings();
            } catch (err) {
                alert(err.response?.data?.message || 'Error cancelling booking');
            }
        }
    };

    if (loading) {
        return (
            <div className="max-w-6xl mx-auto mt-8 card-3d rounded-3xl py-20 text-center text-lg font-semibold text-slate-600">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto scene-3d">
            <div className="card-3d rounded-3xl p-6 sm:p-8 mb-8 flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-5">
                <div className="w-20 h-20 btn-3d-primary rounded-2xl flex items-center justify-center text-3xl font-extrabold uppercase tracking-widest shrink-0">
                    {(user?.name || user?.username || 'U').charAt(0)}
                </div>
                <div className="flex flex-col items-center sm:items-start">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 mb-1">Member Portal</span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                        Welcome, {user?.name || user?.username}!
                    </h1>
                    <p className="text-slate-600 text-sm flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        User Dashboard
                    </p>
                </div>
            </div>

            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 flex items-center gap-3">
                    <span className="w-9 h-9 rounded-xl btn-3d-secondary flex items-center justify-center text-indigo-600 text-base">
                        <FaTicketAlt />
                    </span>
                    My Booking Requests
                </h2>
            </div>

            {error && (
                <div className="card-3d bg-rose-50 text-rose-700 p-4 rounded-2xl mb-6 border border-rose-200 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={fetchBookings} className="btn-3d-secondary px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer">
                        Retry
                    </button>
                </div>
            )}

            {bookings.length === 0 ? (
                <div className="card-3d rounded-3xl p-12 text-center">
                    <div className="w-20 h-20 surface-3d-inset rounded-2xl flex items-center justify-center mx-auto mb-5">
                        <FaTicketAlt className="text-slate-400 text-3xl" />
                    </div>
                    <p className="text-xl text-slate-600 mb-6 font-semibold">You haven&apos;t booked any events yet.</p>
                    <Link to="/" className="btn-3d-primary inline-block font-bold py-3 px-8 rounded-xl text-sm">
                        Browse Events
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {bookings.map((booking) => (
                        <div key={booking._id} className="card-3d card-3d-hover rounded-2xl overflow-hidden flex flex-col">
                            <div className="p-6 flex-grow">
                                {booking.eventId ? (
                                    <>
                                        <div className="flex justify-between items-start gap-3 mb-5">
                                            <h3 className="text-lg font-bold text-slate-900 leading-snug">
                                                {booking.eventId.name || booking.eventId.title}
                                            </h3>
                                            <div className="flex flex-col gap-1.5 items-end shrink-0">
                                                <span
                                                    className={`px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
                                                        booking.status === 'confirmed'
                                                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                                            : booking.status === 'cancelled'
                                                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                                                            : 'bg-amber-50 text-amber-700 border-amber-200'
                                                    }`}
                                                >
                                                    {booking.status}
                                                </span>
                                                {booking.status !== 'cancelled' && (
                                                    <span
                                                        className={`px-2.5 py-1 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
                                                            booking.paymentStatus === 'paid'
                                                                ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                                                                : 'bg-slate-100 text-slate-700 border-slate-200'
                                                        }`}
                                                    >
                                                        {booking.paymentStatus.replace(/[-_]/g, ' ')}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="surface-3d-inset rounded-xl p-3.5 text-sm text-slate-600 space-y-2">
                                            <p className="flex justify-between">
                                                <span className="text-slate-500 font-semibold">Date</span>
                                                <span className="font-semibold text-slate-900">
                                                    {new Date(booking.eventId.date).toLocaleDateString()}
                                                </span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-slate-500 font-semibold">Amount</span>
                                                <span className="font-bold text-slate-900">
                                                    {booking.amount === 0 ? 'Free' : `₹${booking.amount}`}
                                                </span>
                                            </p>
                                            <p className="flex justify-between">
                                                <span className="text-slate-500 font-semibold">Requested</span>
                                                <span className="text-slate-700">
                                                    {new Date(booking.createdAt || booking.bookedAt).toLocaleDateString()}
                                                </span>
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <p className="text-rose-600 italic text-sm">
                                        Event details unavailable (might have been deleted)
                                    </p>
                                )}
                            </div>

                            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center shrink-0">
                                {booking.eventId && booking.status !== 'cancelled' ? (
                                    <>
                                        <Link
                                            to={`/events/${booking.eventId._id}`}
                                            className="text-indigo-600 font-semibold text-sm hover:text-indigo-800 transition"
                                        >
                                            View Event →
                                        </Link>
                                        <button
                                            onClick={() => cancelBooking(booking._id)}
                                            className="text-rose-600 font-semibold text-sm hover:text-rose-800 transition flex items-center gap-1.5 cursor-pointer"
                                        >
                                            <FaTimesCircle /> Cancel
                                        </button>
                                    </>
                                ) : (
                                    <div className="w-full text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
                                        Booking Cancelled
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserDashboard;
