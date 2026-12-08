import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailed from './pages/PaymentFailed';

function App() {
    return (
        <Router>
            <div className="min-h-screen bg-white text-slate-900 flex flex-col relative overflow-x-hidden">
                {/* Subtle White-Stage Perspective Grid & Soft 3D Light Accents */}
                <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
                    <div className="absolute inset-0 bg-grid-3d opacity-80" />
                    <div className="absolute -top-40 -left-32 w-[480px] h-[480px] rounded-full bg-indigo-100/60 blur-[110px]" />
                    <div className="absolute top-1/3 -right-32 w-[420px] h-[420px] rounded-full bg-sky-100/60 blur-[110px]" />
                </div>

                <Navbar />
                <main className="relative z-10 flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/events/:id" element={<EventDetail />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/dashboard" element={<UserDashboard />} />
                        <Route path="/admin" element={<AdminDashboard />} />
                        <Route path="/payment-success" element={<PaymentSuccess />} />
                        <Route path="/payment-failed" element={<PaymentFailed />} />
                        <Route
                            path="*"
                            element={
                                <div className="max-w-md mx-auto mt-24 card-3d rounded-3xl p-10 text-center">
                                    <p className="text-sm font-bold uppercase tracking-widest text-indigo-600 mb-2">Error 404</p>
                                    <h1 className="text-3xl font-extrabold text-slate-900">Page Not Found</h1>
                                </div>
                            }
                        />
                    </Routes>
                </main>
            </div>
        </Router>
    );
}

export default App;
