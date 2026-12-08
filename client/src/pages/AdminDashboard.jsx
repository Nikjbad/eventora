import { useState, useEffect, useContext, useCallback } from 'react';
import { AuthContext } from '../context/AuthContextObject';
import api from '../utils/axios';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
    const { user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [events, setEvents] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showEventForm, setShowEventForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '', description: '', date: '', location: '', category: '', totalSeats: '', ticketPrice: '', image: ''
    });

    const fetchData = useCallback(async () => {
        try {
            const [eventsRes, bookingsRes] = await Promise.all([
                api.get('/events'),
                api.get('/bookings')
            ]);
            setError('');
            setEvents(Array.isArray(eventsRes.data) ? eventsRes.data : []);
            setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
        } catch (err) {
            console.error('Error fetching admin data', err);
            setError(err.response?.data?.message || 'Failed to load admin dashboard data.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!user || user.role !== 'admin') {
            navigate('/login');
            return;
        }
        let cancelled = false;
        Promise.all([api.get('/events'), api.get('/bookings')])
            .then(([eventsRes, bookingsRes]) => {
                if (cancelled) return;
                setError('');
                setEvents(Array.isArray(eventsRes.data) ? eventsRes.data : []);
                setBookings(Array.isArray(bookingsRes.data) ? bookingsRes.data : []);
            })
            .catch((err) => {
                if (cancelled) return;
                console.error('Error fetching admin data', err);
                setError(err.response?.data?.message || 'Failed to load admin dashboard data.');
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, [user, navigate]);

    const handleCreateEvent = async (e) => {
        e.preventDefault();
        try {
            await api.post('/events', {
                name: formData.title,
                description: formData.description,
                date: formData.date,
                location: formData.location,
                category: formData.category,
                totalSeats: Number(formData.totalSeats),
                ticketPrice: Number(formData.ticketPrice),
                imageUrl: formData.image,
            });
            setShowEventForm(false);
            setFormData({ title: '', description: '', date: '', location: '', category: '', totalSeats: '', ticketPrice: '', image: '' });
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Error creating event');
        }
    };

    const handleDeleteEvent = async (id) => {
        if (window.confirm('Are you sure you want to delete this event?')) {
            try {
                await api.delete(`/events/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Error deleting event');
            }
        }
    };

    const handleConfirmBooking = async (id, paymentStatus) => {
        try {
            await api.put(`/bookings/${id}/confirm`, { paymentStatus });
            fetchData();
        } catch (err) {
            alert(err.response?.data?.message || 'Error confirming booking');
        }
    };

    const handleCancelBooking = async (id) => {
        if (window.confirm("Cancel this user's booking request?")) {
            try {
                await api.delete(`/bookings/${id}`);
                fetchData();
            } catch (err) {
                alert(err.response?.data?.message || 'Error cancelling booking');
            }
        }
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto mt-8 card-3d rounded-3xl py-20 text-center text-lg font-semibold text-slate-600">
                Loading admin panel...
            </div>
        );
    }

    const totalRevenue = bookings.reduce(
        (sum, b) => (b.paymentStatus === 'paid' && b.status === 'confirmed' ? sum + b.amount : sum),
        0
    );
    const paidClientsCount = new Set(
        bookings
            .filter((b) => b.paymentStatus === 'paid' && b.status === 'confirmed')
            .map((b) => b.userId?._id)
            .filter(Boolean)
    ).size;
    const pendingRequestsCount = bookings.filter((b) => b.status === 'pending').length;

    return (
        <div className="max-w-7xl mx-auto scene-3d">
            {/* Header Console */}
            <div className="card-3d rounded-3xl p-6 sm:p-8 mb-8 flex flex-col md:flex-row justify-between items-center gap-6 text-center md:text-left">
                <div>
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">Control Center</span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1 mb-2">Admin Dashboard</h1>
                    <p className="text-slate-600 text-sm">Manage events and manually confirm booking requests.</p>
                </div>
                <button
                    onClick={() => setShowEventForm(!showEventForm)}
                    className={`w-full md:w-auto font-bold py-3 px-6 rounded-xl text-sm cursor-pointer ${
                        showEventForm ? 'btn-3d-secondary' : 'btn-3d-primary'
                    }`}
                >
                    {showEventForm ? 'Cancel Creation' : '+ Create New Event'}
                </button>
            </div>

            {error && (
                <div className="card-3d bg-rose-50 text-rose-700 p-4 rounded-2xl mb-6 border border-rose-200 flex items-center justify-between">
                    <span>{error}</span>
                    <button onClick={fetchData} className="btn-3d-secondary px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer">
                        Retry
                    </button>
                </div>
            )}

            {/* 3D Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="card-3d card-3d-hover p-6 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Total Revenue</p>
                        <h3 className="text-3xl font-black text-emerald-600">₹{totalRevenue}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center text-xl font-bold">
                        ₹
                    </div>
                </div>

                <div className="card-3d card-3d-hover p-6 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Paid Clients</p>
                        <h3 className="text-3xl font-black text-sky-600">{paidClientsCount}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-sky-600 flex items-center justify-center text-xl font-bold">
                        👤
                    </div>
                </div>

                <div className="card-3d card-3d-hover p-6 rounded-2xl flex items-center justify-between">
                    <div>
                        <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">Pending Requests</p>
                        <h3 className="text-3xl font-black text-amber-600">{pendingRequestsCount}</h3>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center text-xl font-bold">
                        ⏳
                    </div>
                </div>
            </div>

            {showEventForm && (
                <div className="card-3d p-6 sm:p-8 rounded-3xl mb-8">
                    <h2 className="text-xl sm:text-2xl font-extrabold mb-6 text-slate-900">Create New Event</h2>
                    <form onSubmit={handleCreateEvent} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <input
                            required
                            type="text"
                            placeholder="Event Title"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                        <input
                            required
                            type="text"
                            placeholder="Category (e.g., Tech, Music)"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        />
                        <input
                            required
                            type="date"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        />
                        <input
                            required
                            type="text"
                            placeholder="Location"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.location}
                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        />
                        <input
                            required
                            min="1"
                            type="number"
                            placeholder="Total Seats"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.totalSeats}
                            onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })}
                        />
                        <input
                            required
                            min="0"
                            type="number"
                            placeholder="Ticket Price (0 for free)"
                            className="input-3d px-4 py-3 rounded-xl text-sm"
                            value={formData.ticketPrice}
                            onChange={(e) => setFormData({ ...formData, ticketPrice: e.target.value })}
                        />

                        <div className="md:col-span-2">
                            <input
                                type="text"
                                placeholder="Image URL (Provide any direct link to an image)"
                                className="input-3d w-full px-4 py-3 rounded-xl text-sm"
                                value={formData.image}
                                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                            />
                        </div>

                        <textarea
                            required
                            placeholder="Event Description"
                            className="input-3d px-4 py-3 rounded-xl md:col-span-2 h-32 text-sm"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                        <button type="submit" className="md:col-span-2 btn-3d-primary font-bold py-3.5 rounded-xl text-sm cursor-pointer">
                            Publish Event
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Events Section */}
                <div className="flex flex-col">
                    <h2 className="text-xl font-extrabold mb-4 text-slate-900 flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-xl surface-3d-inset text-indigo-600 text-xs font-bold">
                            {events.length}
                        </span>
                        All Events
                    </h2>
                    <div className="card-3d rounded-2xl overflow-hidden">
                        <ul className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
                            {events.length === 0 ? (
                                <li className="p-8 text-slate-500 text-center text-sm">No events created yet.</li>
                            ) : (
                                events.map((event) => (
                                    <li
                                        key={event._id}
                                        className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50 transition"
                                    >
                                        <div>
                                            <h4 className="font-bold text-slate-900 mb-1.5 leading-tight">
                                                {event.name || event.title}
                                            </h4>
                                            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
                                                <span className="flex items-center gap-1.5 font-medium">
                                                    <span className="w-2 h-2 rounded-full bg-indigo-500" />
                                                    {new Date(event.date).toLocaleDateString()}
                                                </span>
                                                <span className="flex items-center gap-1.5 font-medium">
                                                    <span
                                                        className={`w-2 h-2 rounded-full ${
                                                            event.availableSeats > 0 ? 'bg-emerald-500' : 'bg-rose-500'
                                                        }`}
                                                    />
                                                    {event.availableSeats}/{event.totalSeats} seats
                                                </span>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteEvent(event._id)}
                                            className="w-full sm:w-auto text-rose-600 hover:text-white hover:bg-rose-600 border border-rose-200 bg-rose-50 px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                </div>

                {/* Bookings Section */}
                <div className="flex flex-col">
                    <h2 className="text-xl font-extrabold mb-4 text-slate-900 flex items-center gap-3">
                        <span className="flex items-center justify-center w-8 h-8 rounded-xl surface-3d-inset text-amber-600 text-xs font-bold">
                            {bookings.length}
                        </span>
                        Booking Requests
                    </h2>
                    <div className="card-3d rounded-2xl overflow-hidden">
                        <ul className="divide-y divide-slate-200 max-h-[600px] overflow-y-auto">
                            {bookings.length === 0 ? (
                                <li className="p-8 text-slate-500 text-center text-sm">No bookings yet.</li>
                            ) : (
                                bookings.map((booking) => (
                                    <li
                                        key={booking._id}
                                        className={`p-5 hover:bg-slate-50 transition border-l-4 ${
                                            booking.status === 'pending'
                                                ? 'border-l-amber-400'
                                                : booking.status === 'confirmed'
                                                ? 'border-l-emerald-500'
                                                : 'border-l-rose-500'
                                        }`}
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <h4 className="font-bold text-slate-900 text-base leading-tight">
                                                {booking.eventId?.name || booking.eventId?.title || 'Deleted Event'}
                                            </h4>
                                            <div className="flex flex-col gap-1 items-end shrink-0 ml-4">
                                                <span
                                                    className={`px-2.5 py-0.5 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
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
                                                        className={`px-2.5 py-0.5 text-[10px] font-black rounded-lg uppercase tracking-wider border ${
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

                                        <div className="surface-3d-inset rounded-xl p-3.5 mb-3 text-xs space-y-1.5">
                                            <p className="text-slate-700 flex flex-wrap items-center gap-2">
                                                <span className="font-bold w-16 text-slate-500 uppercase">User:</span>
                                                <span className="font-semibold text-slate-900">
                                                    {booking.userId?.username || booking.userId?.name || 'Unknown'}
                                                </span>
                                                <span className="text-slate-500">({booking.userId?.email})</span>
                                            </p>
                                            <p className="text-slate-700 flex items-center gap-2">
                                                <span className="font-bold w-16 text-slate-500 uppercase">Amount:</span>
                                                <span className={`font-semibold ${booking.amount === 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                                                    {booking.amount === 0 ? 'Free' : `₹${booking.amount}`}
                                                </span>
                                            </p>
                                            <p className="text-slate-700 flex items-center gap-2">
                                                <span className="font-bold w-16 text-slate-500 uppercase">Date:</span>
                                                <span>{new Date(booking.createdAt || booking.bookedAt).toLocaleString()}</span>
                                            </p>
                                            {booking.eventId && (
                                                <p className="text-slate-700 flex items-center gap-2 mt-2 pt-2 border-t border-slate-200">
                                                    <span className="font-bold w-16 text-slate-500 uppercase">Seats:</span>
                                                    <span
                                                        className={`font-bold ${
                                                            booking.eventId.availableSeats > 0 ? 'text-emerald-600' : 'text-rose-600'
                                                        }`}
                                                    >
                                                        {booking.eventId.availableSeats}
                                                    </span>{' '}
                                                    remaining of {booking.eventId.totalSeats}
                                                </p>
                                            )}
                                        </div>

                                        {booking.status === 'pending' && (
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                <button
                                                    onClick={() => handleConfirmBooking(booking._id, 'paid')}
                                                    className="flex-1 min-w-[120px] bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200 text-xs font-bold py-2.5 px-3 rounded-xl transition cursor-pointer"
                                                >
                                                    ✓ Approve as Paid
                                                </button>
                                                <button
                                                    onClick={() => handleConfirmBooking(booking._id, 'non-paid')}
                                                    className="flex-1 min-w-[120px] btn-3d-secondary text-xs font-bold py-2.5 px-3 rounded-xl cursor-pointer"
                                                >
                                                    ✓ Approve Undecided
                                                </button>
                                                <button
                                                    onClick={() => handleCancelBooking(booking._id)}
                                                    className="w-[88px] bg-rose-50 text-rose-700 hover:bg-rose-600 hover:text-white border border-rose-200 text-xs font-bold py-2.5 px-3 rounded-xl transition cursor-pointer"
                                                >
                                                    ✕ Reject
                                                </button>
                                            </div>
                                        )}
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
