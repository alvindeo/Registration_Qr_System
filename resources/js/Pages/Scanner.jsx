import { Head, Link } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { useState, useEffect, useRef } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function Scanner({ auth, flash }) {
    const scannerRef = useRef(null);

    useEffect(() => {
        if (!scannerRef.current) {
            scannerRef.current = new Html5QrcodeScanner(
                "qr-reader",
                { 
                    fps: 15, // Ditingkatkan agar lebih responsif
                    qrbox: { width: 300, height: 300 }, // Area scan lebih besar
                    aspectRatio: 1.0
                },
                false
            );

            scannerRef.current.render(onScanSuccess, onScanError);
        }

        return () => {
            if (scannerRef.current) {
                scannerRef.current.clear().catch(error => {
                    console.error("Failed to clear scanner:", error);
                });
            }
        };
    }, []);

    function onScanSuccess(decodedText) {
        console.log("Decoded QR:", decodedText);
        
        // Logika Ekstraksi Token: Mencari bagian setelah /visitor/scan/
        const scanMatch = decodedText.match(/\/visitor\/scan\/([a-zA-Z0-9]+)/);
        
        if (scanMatch && scanMatch[1]) {
            const token = scanMatch[1];
            // Hentikan scanner sementara
            scannerRef.current.pause();
            
            // Redirect menggunakan token yang ditemukan ke route lokal yang benar
            // Ini memastikan meskipun QR berisi 'localhost', scanner di laptop akan tetap memprosesnya secara lokal
            window.location.href = `/visitor/scan/${token}`;
        } else {
            console.warn("QR Code format not recognized:", decodedText);
            // Anda bisa memberi notifikasi kecil di UI jika perlu
        }
    }

    function onScanError(errorMessage) {
        // Abaikan error frame (mencari QR)
    }

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Admin Scanner - Pendaftaran QR</h2>}
        >
            <Head title="Scanner" />

            <div className="py-12">
                <div className="max-w-xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-2xl border border-gray-100">
                        <div className="p-8">
                            <div className="text-center mb-8">
                                <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-full mb-4">
                                    <svg className="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900">Arahkan Kamera</h3>
                                <p className="text-gray-500 mt-1">Scan QR Code pengunjung yang ada di email/WhatsApp</p>
                            </div>

                            {/* Alert Success / Error */}
                            {flash?.success && (
                                <div className="mb-6 p-4 bg-green-50 border border-green-200 text-green-800 rounded-xl flex items-center shadow-sm">
                                    <svg className="w-5 h-5 mr-3 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span className="font-semibold">{flash.success}</span>
                                </div>
                            )}
                            {flash?.error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-800 rounded-xl flex items-center shadow-sm">
                                    <svg className="w-5 h-5 mr-3 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 001.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <span className="font-semibold">{flash.error}</span>
                                </div>
                            )}

                            {/* Viewfinder Scanner */}
                            <div className="relative group">
                                <div id="qr-reader" className="w-full overflow-hidden rounded-2xl border-2 border-gray-100 shadow-2xl transition-all duration-300 group-hover:border-indigo-300"></div>
                                <div className="absolute inset-0 pointer-events-none border-2 border-dashed border-indigo-400 opacity-20 m-12 rounded-lg"></div>
                            </div>

                        </div>
                    </div>
                    
                    <div className="mt-6 p-4 bg-yellow-50 rounded-xl border border-yellow-100 flex items-start">
                        <svg className="w-5 h-5 text-yellow-500 mr-3 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <p className="text-sm text-yellow-700">
                            <b>Tips:</b> Pastikan layar HP pengunjung cukup terang dan sejajarkan QR Code dengan kotak di tengah kamera.
                        </p>
                    </div>
                    
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
