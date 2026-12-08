import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/axios';
import { FaCalendarAlt, FaMapMarkerAlt, FaSearch, FaRegClock, FaTicketAlt, FaShieldAlt } from 'react-icons/fa';

const Home = () => {
    const [events, setEvents] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchEvents = useCallback(async (query, signal) => {
        try {
            setError('');
            const params = query.trim() ? { search: query.trim() } : {};
            const { data } = await api.get('/events', { params, signal });
            setEvents(Array.isArray(data) ? data : []);
        } catch (err) {
            if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
            console.error('Error fetching events:', err);
            setError(err.response?.data?.message || 'Unable to connect to the backend server.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => {
            fetchEvents(search, controller.signal);
        }, 300);
        return () => {
            clearTimeout(timeoutId);
            controller.abort();
        };
    }, [search, fetchEvents]);

    return (
        <div className="flex flex-col min-h-screen scene-3d">
            {/* 3D Hero Stage (White Surface) */}
            <section className="relative card-3d rounded-3xl overflow-hidden mb-14 p-8 md:p-14 lg:p-16">
                <div className="absolute inset-0 bg-gradient-to-br from-white via-slate-50/90 to-indigo-50/70" />

                <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                    <div className="lg:col-span-7 text-center lg:text-left">
                        <span className="inline-flex items-center gap-2 surface-3d-inset px-4 py-1.5 rounded-full text-xs font-bold tracking-widest uppercase text-indigo-600 mb-6">
                            <span className="w-2 h-2 rounded-full bg-indigo-500" />
                            Welcome to Eventora
                        </span>

                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold mb-6 leading-[1.08] tracking-tight text-slate-900">
                            Find Your Next{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-600">
                                Unforgettable
                            </span>{' '}
                            Experience
                        </h1>

                        <p className="text-slate-600 text-base sm:text-lg mb-9 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                            Discover the best tech conferences, late-night music festivals, and hands-on workshops happening directly in your area. Secure your spot today.
                        </p>

                        <div className="w-full max-w-xl mx-auto lg:mx-0 relative flex items-center">
                            <FaSearch className="absolute left-5 text-indigo-500 text-lg pointer-events-none" />
                            <input
                                type="text"
                                placeholder="Search events by title, category, or city..."
                                className="input-3d w-full pl-14 pr-5 py-4 rounded-2xl text-base font-medium"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Floating 3D Ticket Pass Visual */}
                    <div className="lg:col-span-5 hidden sm:flex justify-center scene-3d">
                        <div className="relative w-full max-w-sm animate-float-3d">
                            <div className="absolute -inset-4 bg-gradient-to-tr from-indigo-200/50 via-sky-200/40 to-violet-200/50 blur-2xl rounded-3xl" />
                            <div className="relative card-3d rounded-3xl p-6">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-2.5">
                                        <div className="w-9 h-9 rounded-xl btn-3d-primary flex items-center justify-center text-sm">
                                            <FaTicketAlt />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Eventora Pass</p>
                                            <p className="text-[11px] text-slate-500">Verified Entry</p>
                                        </div>
                                    </div>
                                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        2FA Secured
                                    </span>
                                </div>

                                <div className="surface-3d-inset rounded-2xl p-4 mb-5 space-y-3">
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 uppercase tracking-wider font-semibold">Live Catalog</span>
                                        <span className="text-slate-900 font-bold">{events.length} Events</span>
                                    </div>
                                    <div className="h-px bg-slate-200" />
                                    <div className="flex justify-between items-center text-xs">
                                        <span className="text-slate-500 uppercase tracking-wider font-semibold">Booking Flow</span>
                                        <span className="text-indigo-600 font-bold">Instant OTP</span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                                    <span>Real-time Seat Tracking</span>
                                    <span className="text-indigo-600 font-bold">VIP Access →</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3D Feature Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
                <div className="card-3d card-3d-hover p-7 rounded-2xl flex flex-col items-start">
                    <div className="w-13 h-13 btn-3d-primary rounded-2xl flex items-center justify-center text-xl mb-5">
                        <FaRegClock />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Fast Booking</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Secure your tickets instantly with our fast streamlined booking infrastructure built for speed.
                    </p>
                </div>

                <div className="card-3d card-3d-hover p-7 rounded-2xl flex flex-col items-start">
                    <div className="w-13 h-13 btn-3d-primary rounded-2xl flex items-center justify-center text-xl mb-5">
                        <FaTicketAlt />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Seamless Access</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        Manage tickets and monitor booking approvals directly from your personal dashboard with ease.
                    </p>
                </div>

                <div className="card-3d card-3d-hover p-7 rounded-2xl flex flex-col items-start">
                    <div className="w-13 h-13 btn-3d-primary rounded-2xl flex items-center justify-center text-xl mb-5">
                        <FaShieldAlt />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">Secure Platform</h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                        All registrations and seat reservations are protected by modern 2FA email OTP verification.
                    </p>
                </div>
            </section>

            {/* Section Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8 pb-4 border-b border-slate-200">
                <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600 mb-1">Curated Lineup</p>
                    <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Upcoming Events</h2>
                </div>
                <div className="surface-3d-inset px-4 py-2 rounded-xl text-sm text-slate-700 font-semibold self-start sm:self-auto">
                    {events.length} {events.length === 1 ? 'result' : 'results'} found
                </div>
            </div>

            {loading ? (
                <div className="card-3d rounded-2xl py-20 text-center text-lg font-semibold text-slate-600">
                    Loading events...
                </div>
            ) : error ? (
                <div className="card-3d rounded-2xl py-12 px-6 text-center border border-rose-200 mb-8">
                    <p className="text-lg font-semibold text-rose-600 mb-4">{error}</p>
                    <button
                        onClick={() => fetchEvents(search)}
                        className="btn-3d-primary px-6 py-2.5 rounded-xl font-semibold cursor-pointer"
                    >
                        Retry
                    </button>
                </div>
            ) : events.length === 0 ? (
                <div className="card-3d rounded-2xl py-20 text-center text-lg text-slate-500">
                    No events found matching your search.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mb-16">
                    {events.map((event) => {
                        const seatPct =
                            event.totalSeats > 0
                                ? Math.min(100, (event.availableSeats / event.totalSeats) * 100)
                                : 0;

                        return (
                            <div
                                key={event._id}
                                className="card-3d card-3d-hover rounded-2xl overflow-hidden flex flex-col"
                            >
                                <div className="h-52 bg-slate-100 overflow-hidden relative">
                                    {event.imageUrl || event.image ? (
                                        <img
                                            src={event.imageUrl || event.image}
                                            alt={event.name || event.title}
                                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 via-indigo-50 to-sky-50 text-indigo-400 font-extrabold text-2xl uppercase tracking-widest">
                                            {event.category || 'Event'}
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/95 text-indigo-700 border border-slate-200 shadow-sm backdrop-blur-md">
                                        {event.category}
                                    </div>
                                    <div className="absolute top-4 right-4 px-3.5 py-1 rounded-full text-sm font-extrabold bg-white/95 border border-slate-200 shadow-md backdrop-blur-md">
                                        {event.ticketPrice === 0 ? (
                                            <span className="text-emerald-600">FREE</span>
                                        ) : (
                                            <span className="text-slate-900">₹{event.ticketPrice}</span>
                                        )}
                                    </div>
                                </div>

                                <div className="p-6 flex-grow flex flex-col">
                                    <h2 className="text-xl font-bold text-slate-900 mb-4 leading-snug">
                                        {event.name || event.title}
                                    </h2>

                                    <div className="flex flex-col gap-2.5 mb-5 text-slate-600 text-sm">
                                        <div className="flex items-center gap-2.5">
                                            <FaCalendarAlt className="text-indigo-500 shrink-0" />
                                            <span>
                                                {new Date(event.date).toLocaleDateString(undefined, {
                                                    weekday: 'short',
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2.5">
                                            <FaMapMarkerAlt className="text-sky-500 shrink-0" />
                                            <span className="truncate">{event.location}</span>
                                        </div>
                                    </div>

                                    <div className="mt-auto">
                                        <div className="surface-3d-inset rounded-xl p-3 mb-4">
                                            <div className="flex justify-between text-xs font-semibold mb-2">
                                                <span className="text-slate-500">Seat Availability</span>
                                                <span className="text-slate-800">
                                                    {event.availableSeats} / {event.totalSeats}
                                                </span>
                                            </div>
                                            <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="bg-gradient-to-r from-indigo-600 to-sky-500 h-2 rounded-full transition-all duration-300"
                                                    style={{ width: `${seatPct}%` }}
                                                />
                                            </div>
                                        </div>

                                        <Link
                                            to={`/events/${event._id}`}
                                            className="btn-3d-secondary block w-full text-center font-bold py-2.5 rounded-xl text-sm"
                                        >
                                            View Details
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Footer */}
            <footer className="mt-auto pt-12 pb-8 border-t border-slate-200 text-center">
                <div className="flex justify-center items-center gap-2.5 mb-3">
                    <div className="w-8 h-8 rounded-lg btn-3d-primary flex items-center justify-center text-sm">
                        <FaTicketAlt />
                    </div>
                    <span className="text-xl font-extrabold text-slate-900 tracking-tight">Eventora</span>
                </div>
                <p className="text-slate-500 text-sm mb-5 max-w-md mx-auto">
                    The simplest, most dynamic way to manage, discover, and host world-class events in your local city.
                </p>
                <div className="text-xs text-slate-400 font-semibold uppercase tracking-widest">
                    &copy; {new Date().getFullYear()} Eventora Platform. All rights reserved.
                </div>
            </footer>
        </div>
    );
};

export default Home;
