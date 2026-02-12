import { Head, Link, useForm } from '@inertiajs/react';

export default function Welcome({ auth, flash }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('visitor.store'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <>
            <Head title="Event Registration" />
            <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black text-white selection:bg-purple-500">
                <div className="relative flex min-h-screen flex-col items-center justify-center p-6">
                    <div className="absolute top-0 right-0 p-6 flex gap-4">
                        {auth.user ? (
                            <Link href={route('dashboard')} className="text-sm font-medium hover:text-purple-400 transition">Dashboard</Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="text-sm font-medium hover:text-purple-400 transition">Log in</Link>
                                <Link href={route('register')} className="text-sm font-medium hover:text-purple-400 transition">Admin Register</Link>
                            </>
                        )}
                    </div>

                    <div className="w-full max-w-md">
                        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-8 shadow-2xl">
                            <div className="text-center mb-10">
                                <h1 className="text-4xl font-extrabold tracking-tight mb-2 bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                                    Registration
                                </h1>
                                <p className="text-gray-400">Join our exclusive event</p>
                            </div>

                            {flash?.success && (
                                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
                                    <div className="bg-white dark:bg-gray-800 rounded-3xl p-8 max-w-sm w-full shadow-2xl transform transition-all animate-in fade-in zoom-in duration-300">
                                        <div className="w-20 h-20 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(34,197,94,0.4)]">
                                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                        <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-2">Pendaftaran Berhasil!</h2>
                                        <p className="text-gray-500 dark:text-gray-400 text-center mb-8">
                                            QR Code telah dikirimkan ke **email** dan **WhatsApp** Anda. Silakan tunjukkan saat datang ke acara.
                                        </p>
                                        <button 
                                            onClick={() => window.location.reload()} 
                                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition shadow-lg shadow-indigo-500/30"
                                        >
                                            Tutup
                                        </button>
                                    </div>
                                </div>
                            )}

                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                                    <input
                                        type="text"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                                        placeholder="John Doe"
                                    />
                                    {errors.name && <div className="text-red-400 text-xs mt-1">{errors.name}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                                    <input
                                        type="email"
                                        value={data.email}
                                        onChange={(e) => setData('email', e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                                        placeholder="john@example.com"
                                    />
                                    {errors.email && <div className="text-red-400 text-xs mt-1">{errors.email}</div>}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-gray-400 font-medium">
                                            +62
                                        </span>
                                        <input
                                            type="text"
                                            value={data.phone}
                                            onChange={(e) => {
                                                const val = e.target.value.replace(/\D/g, ''); // Only digits
                                                setData('phone', val);
                                            }}
                                            className="w-full bg-white/5 border border-white/10 rounded-xl pl-14 pr-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition"
                                            placeholder="812345678"
                                        />
                                    </div>
                                    {errors.phone && <div className="text-red-400 text-xs mt-1">{errors.phone}</div>}
                                </div>

                                <button
                                    disabled={processing}
                                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold py-3 rounded-xl shadow-lg transform active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {processing ? 'Registering...' : 'Get QR Code'}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
