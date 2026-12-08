import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../utils/axios';
import { AuthContext } from '../context/AuthContextObject';
import { FaCalendarAlt, FaMapMarkerAlt, FaChair, FaMoneyBillWave, FaArrowLeft } from 'react-icons/fa';

const EventDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);
    const [event, setEvent] = useState(null);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);
    const [otp, setOtp] = useState('');
    const [showOTP, setShowOTP] = useState(false);
    const [error, setError] = useState('');
    const [successMsg, setSuccessMsg] = useState('');

    useEffect(() => {
        const fetchEvent = async () => {
            try {
                const { data } = await api.get(`/events/${id}`);
                setEvent(data);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load event details.');
            } finally {
                setLoading(false);
            }
        };
        fetchEvent();
    }, [id]);

    const handleBooking = async () => {
        if (!user) {
            navigate('/login');
            return;
        }
        setBookingLoading(true);
        setError('');
        setSuccessMsg('');

        try {
            if (!showOTP) {
                await api.post('/bookings/send-otp');
                setShowOTP(true);
                setSuccessMsg('OTP sent to your email. Please verify to confirm booking.');
            } else {
                await api.post('/bookings', { eventId: event._id, otp });
                setSuccessMsg('Booking requested! Awaiting admin confirmation.');
                setShowOTP(false);
                setOtp('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Booking failed');
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-5xl mx-auto mt-8 card-3d rounded-3xl py-20 text-center text-lg font-semibold text-slate-600">
                Loading event details...
            </div>
        );
    }

    if (error && !event) {
        return (
            <div className="max-w-xl mx-auto mt-16 card-3d rounded-3xl p-10 text-center">
                <p className="text-lg font-semibold text-rose-600 mb-6">{error || 'Event not found'}</p>
                <Link to="/" className="btn-3d-secondary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold">
                    <FaArrowLeft /> Back to Events
                </Link>
            </div>
        );
    }

    const isSoldOut = event.availableSeats <= 0;

    return (
        <div className="max-w-5xl mx-auto mt-4 scene-3d">
            <Link
                to="/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900 mb-5 transition"
            >
                <FaArrowLeft /> Back to Events
            </Link>

            <div className="card-3d rounded-3xl overflow-hidden">
                <div className="relative h-72 sm:h-96 bg-slate-100">
                    {event.imageUrl || event.image ? (
                        <img
                            src={event.imageUrl || event.image}
                            alt={event.name || event.title}
                            className="w-full h-full object-cover"
                        />
                    ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-100 via-indigo-50 to-sky-50 flex items-center justify-center text-indigo-300 text-5xl sm:text-6xl font-black uppercase tracking-widest">
                            {event.category}
                        </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-white/25 to-transparent" />
                    <div className="absolute bottom-6 left-6 sm:left-10 right-6">
                        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/95 text-indigo-700 border border-slate-200 shadow-sm mb-3">
                            {event.category}
                        </span>
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight">
                            {event.name || event.title}
                        </h1>
                    </div>
                </div>

                <div className="p-6 sm:p-10 lg:p-12">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-7">
                            <h2 className="text-sm font-bold uppercase tracking-[0.18em] text-indigo-600 mb-3">
                                About This Event
                            </h2>
                            <p className="text-slate-600 text-base sm:text-lg leading-relaxed whitespace-pre-line">
                                {event.description}
                            </p>
                        </div>

                        <div className="lg:col-span-5 surface-3d-inset p-6 rounded-2xl">
                            <h3 className="text-lg font-bold text-slate-900 mb-5">Booking Details</h3>

                            <div className="space-y-4 mb-7">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl btn-3d-secondary flex items-center justify-center text-indigo-600 shrink-0">
                                        <FaMoneyBillWave />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Ticket Price</p>
                                        <p className="font-bold text-slate-900 text-lg">
                                            {event.ticketPrice === 0 ? (
                                                <span className="text-emerald-600">Free</span>
                                            ) : (
                                                `₹${event.ticketPrice}`
                                            )}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl btn-3d-secondary flex items-center justify-center text-sky-600 shrink-0">
                                        <FaChair />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Availability</p>
                                        <p className="font-bold text-slate-900">
                                            <span className={event.availableSeats < 10 ? 'text-amber-600' : 'text-emerald-600'}>
                                                {event.availableSeats}
                                            </span>{' '}
                                            / {event.totalSeats} seats
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl btn-3d-secondary flex items-center justify-center text-violet-600 shrink-0">
                                        <FaCalendarAlt />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Date</p>
                                        <p className="font-bold text-slate-900">
                                            {new Date(event.date).toLocaleDateString(undefined, {
                                                weekday: 'short',
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric',
                                            })}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl btn-3d-secondary flex items-center justify-center text-rose-600 shrink-0">
                                        <FaMapMarkerAlt />
                                    </div>
                                    <div>
                                        <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Location</p>
                                        <p className="font-bold text-slate-900">{event.location}</p>
                                    </div>
                                </div>
                            </div>

                            {showOTP && (
                                <div className="mb-4">
                                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                                        Enter Email OTP to Confirm
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="6-digit code"
                                        className="input-3d w-full px-4 py-3 rounded-xl font-bold tracking-[0.35em] text-center text-lg"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value)}
                                        maxLength="6"
                                    />
                                </div>
                            )}

                            <button
                                onClick={handleBooking}
                                disabled={isSoldOut || bookingLoading || (showOTP && !otp) || Boolean(successMsg && !showOTP)}
                                className={`w-full py-3.5 px-6 rounded-xl font-bold text-base cursor-pointer ${
                                    isSoldOut || (successMsg && !showOTP)
                                        ? 'bg-slate-200 text-slate-500 border border-slate-300 cursor-not-allowed'
                                        : 'btn-3d-primary'
                                }`}
                            >
                                {bookingLoading
                                    ? 'Processing...'
                                    : showOTP
                                    ? 'Verify OTP & Confirm'
                                    : successMsg && !showOTP
                                    ? 'Request Sent'
                                    : isSoldOut
                                    ? 'Sold Out'
                                    : 'Confirm Registration'}
                            </button>

                            {error && (
                                <p className="text-rose-700 mt-4 text-center text-sm font-medium bg-rose-50 border border-rose-200 p-3 rounded-xl">
                                    {error}
                                </p>
                            )}
                            {successMsg && (
                                <div className="text-emerald-700 mt-4 text-center text-sm font-medium bg-emerald-50 border border-emerald-200 p-3 rounded-xl">
                                    <p>{successMsg}</p>
                                    {!showOTP && (
                                        <Link to="/dashboard" className="inline-block mt-1.5 text-sm font-bold text-slate-900 underline">
                                            Go to My Bookings
                                        </Link>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetail;
