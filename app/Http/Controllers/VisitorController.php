<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Visitor;
use App\Mail\VisitorRegisteredMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use Inertia\Inertia;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class VisitorController extends Controller
{
    public function index()
    {
        return Inertia::render('Dashboard', [
            'visitors' => Visitor::latest()->get()
        ]);
    }

    public function attendedList()
    {
        return Inertia::render('AttendedList', [
            'visitors' => Visitor::where('attended', true)->latest('attended_at')->get()
        ]);
    }

    public function scanner()
    {
        return Inertia::render('Scanner');
    }

    public function updateStatus(Request $request, Visitor $visitor)
    {
        $request->validate([
            'attended' => 'boolean',
            'exited' => 'boolean',
        ]);

        $visitor->update([
            'attended' => $request->attended,
            'attended_at' => ($request->attended && !$visitor->attended) ? now() : ($request->attended ? $visitor->attended_at : null),
            'exited' => $request->exited,
            'exited_at' => ($request->exited && !$visitor->exited) ? now() : ($request->exited ? $visitor->exited_at : null),
        ]);

        return back()->with('success', "Status {$visitor->name} berhasil diperbarui secara manual.");
    }

    public function store(Request $request)
    {
        \Log::info("Visitor Store Hit", $request->all());
        
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
        ]);

        $phone = $validated['phone'];
        // Bersihkan karakter non-digit
        $phone = preg_replace('/\D/', '', $phone);
        
        // Jika mulai dengan '08', ubah ke '628'
        if (str_starts_with($phone, '08')) {
            $phone = '62' . substr($phone, 1);
        } 
        // Jika mulai dengan '8', tambahkan '62'
        elseif (str_starts_with($phone, '8')) {
            $phone = '62' . $phone;
        }

        $token = Str::random(32);
        
        $visitor = Visitor::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $phone,
            'qr_code_token' => $token,
        ]);

        // 1. Kirim Email
        Mail::to($visitor->email)->send(new VisitorRegisteredMail($visitor));

        // 2. Kirim WhatsApp Otomatis (Evolution API)
        try {
            $waUrl = env('WA_API_URL', 'http://localhost:8080');
            $waKey = env('WA_API_KEY', 'antigravity_key');
            $instance = env('WA_INSTANCE_NAME', 'WA_REGISTRASI');

            $phone = $visitor->phone;

            $msg = "Halo *{$visitor->name}*!\n\nRegistrasi Anda berhasil! 🚀\n\nSimpan QR Code ini untuk akses masuk & keluar:\n" . route('visitor.scan', $token) . "\n\nTerima kasih!";
            
            // Generate QR Code as PNG Base64
            $qrCodeImage = QrCode::format('png')
                ->size(400)
                ->margin(2)
                ->generate(route('visitor.scan', $token));
            
            $base64Image = 'data:image/png;base64,' . base64_encode($qrCodeImage);

            $response = Http::withHeaders([
                'apikey' => $waKey,
            ])->post("{$waUrl}/message/sendMedia/{$instance}", [
                'number' => $phone,
                'mediaMessage' => [
                    'mediatype' => 'image',
                    'caption' => $msg,
                    'media' => $base64Image,
                    'fileName' => "QR-{$visitor->name}.png"
                ]
            ]);
            
            if ($response->successful()) {
                \Log::info("WA Media Terkirim ke: {$phone}");
            } else {
                \Log::error("WA Media Gagal: " . $response->body());
            }
        } catch (\Exception $e) {
            \Log::error("WhatsApp Error: " . $e->getMessage());
        }

        return back()->with('success', 'Registrasi Berhasil! Silakan cek Email dan WhatsApp Anda untuk mendapatkan QR Code kehadiran.');
    }

    public function scan($token)
    {
        $visitor = Visitor::where('qr_code_token', $token)->firstOrFail();

        if (!$visitor->attended) {
            $visitor->update([
                'attended' => true,
                'attended_at' => now(),
            ]);
            
            return redirect()->route('visitor.scanner')->with('success', "Check-in Berhasil! Selamat Datang, {$visitor->name}.");
        }

        if (!$visitor->exited) {
            $visitor->update([
                'exited' => true,
                'exited_at' => now(),
            ]);

            return redirect()->route('visitor.scanner')->with('success', "Check-out Berhasil! Sampai Jumpa Kembali, {$visitor->name}.");
        }

        return redirect()->route('visitor.scanner')->with('error', "MAAF: QR Code ini sudah digunakan 2x (Masuk & Keluar) dan tidak dapat digunakan kembali.");
    }
}
