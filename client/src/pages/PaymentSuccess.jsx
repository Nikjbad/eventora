import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const PaymentSuccess = () => {
    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 scene-3d">
            <div className="card-3d rounded-3xl p-10 max-w-md w-full text-center border-t-4 border-t-emerald-500">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(16,185,129,0.35)]">
                    <FaCheckCircle className="text-emerald-500 text-5xl" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Booking Confirmed!</h1>
                <p className="text-slate-600 mb-8 text-base leading-relaxed">
                    Your ticket has been booked successfully. A confirmation email has been sent to your registered email address.
                </p>
                <div className="space-y-3">
                    <Link to="/dashboard" className="btn-3d-primary block w-full font-bold py-3.5 px-6 rounded-xl text-sm">
                        View My Tickets
                    </Link>
                    <Link to="/" className="btn-3d-secondary block w-full font-bold py-3.5 px-6 rounded-xl text-sm">
                        Discover More Events
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentSuccess;
