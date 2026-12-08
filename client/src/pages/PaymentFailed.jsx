import { Link } from 'react-router-dom';
import { FaTimesCircle } from 'react-icons/fa';

const PaymentFailed = () => {
    return (
        <div className="min-h-[70vh] flex flex-col items-center justify-center p-4 scene-3d">
            <div className="card-3d rounded-3xl p-10 max-w-md w-full text-center border-t-4 border-t-rose-500">
                <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(244,63,94,0.35)]">
                    <FaTimesCircle className="text-rose-500 text-5xl" />
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">Booking Failed</h1>
                <p className="text-slate-600 mb-8 text-base leading-relaxed">
                    We couldn&apos;t process your payment. Please ensure your payment details are correct and try again.
                </p>
                <div className="space-y-3">
                    <Link to="/" className="btn-3d-primary block w-full font-bold py-3.5 px-6 rounded-xl text-sm">
                        Return to Events
                    </Link>
                    <Link to="/dashboard" className="btn-3d-secondary block w-full font-bold py-3.5 px-6 rounded-xl text-sm">
                        Go to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default PaymentFailed;
