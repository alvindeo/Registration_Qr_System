# Dokumentasi: Kirim QR Code ke Email & WhatsApp

## 📋 Daftar Kebutuhan

### 1. Package/Library yang Dibutuhkan

#### A. Untuk Laravel (Backend)
```bash
# Install QR Code Generator
composer require simplesoftwareio/simple-qrcode

# Laravel sudah include Mail system by default
```

#### B. Untuk WhatsApp (Opsional)
- **Evolution API** (Docker container untuk WhatsApp Gateway)
- Atau alternatif lain: Twilio, WhatsApp Business API, dll.

---

## 🔧 Langkah Implementasi

### STEP 1: Konfigurasi Email di `.env`

```env
# Contoh menggunakan Gmail
MAIL_MAILER=smtp
MAIL_HOST=smtp.gmail.com
MAIL_PORT=465
MAIL_USERNAME=emailanda@gmail.com
MAIL_PASSWORD="app_password_dari_google"
MAIL_ENCRYPTION=ssl
MAIL_FROM_ADDRESS=emailanda@gmail.com
MAIL_FROM_NAME="${APP_NAME}"
```

**Catatan Gmail:**
- Aktifkan 2-Factor Authentication
- Generate "App Password" di Google Account Settings
- Gunakan App Password tersebut, bukan password Gmail biasa

---

### STEP 2: Buat Mailable Class

```bash
php artisan make:mail VisitorRegisteredMail
```

**File: `app/Mail/VisitorRegisteredMail.php`**
```php
<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;
use App\Models\Visitor;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class VisitorRegisteredMail extends Mailable
{
    use Queueable, SerializesModels;

    public $visitor;
    public $qrCode;

    public function __construct(Visitor $visitor)
    {
        $this->visitor = $visitor;
        
        // Generate QR Code sebagai SVG Base64
        $this->qrCode = base64_encode(
            QrCode::format('svg')
                ->size(200)
                ->generate(route('visitor.scan', $visitor->qr_code_token))
        );
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Your QR Code for Registration',
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.visitor_registered',
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
```

---

### STEP 3: Buat Email Template (Blade)

**File: `resources/views/emails/visitor_registered.blade.php`**
```html
<!DOCTYPE html>
<html>
<head>
    <title>Registration Successful</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; background: #f8f9fa; padding: 20px; border-radius: 10px;">
        <h1 style="color: #4a5568;">Hello, {{ $visitor->name }}!</h1>
        <p>Thank you for registering. Here is your unique QR code for attendance:</p>
        
        <div style="margin: 30px 0;">
            <!-- Opsi 1: QR Code dari API eksternal -->
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={{ urlencode(route('visitor.scan', $visitor->qr_code_token)) }}" 
                 alt="QR Code" 
                 style="border: 2px solid #ddd; padding: 10px; border-radius: 5px;">
            
            <!-- Opsi 2: QR Code yang di-generate sendiri (SVG inline) -->
            <!-- <img src="data:image/svg+xml;base64,{{ $qrCode }}" alt="QR Code" style="border: 2px solid #ddd; padding: 10px; border-radius: 5px;"> -->
        </div>

        <p>Please show this QR code at the entrance.</p>
        
        <div style="margin-top: 30px; font-size: 0.8em; color: #718096;">
            <p>If the QR code doesn't scan, you can manually use this link:</p>
            <p><a href="{{ route('visitor.scan', $visitor->qr_code_token) }}">{{ route('visitor.scan', $visitor->qr_code_token) }}</a></p>
        </div>
    </div>
</body>
</html>
```

---

### STEP 4: Kirim Email dari Controller

**File: `app/Http/Controllers/VisitorController.php`**
```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Visitor;
use App\Mail\VisitorRegisteredMail;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;

class VisitorController extends Controller
{
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'phone' => 'required|string|max:20',
        ]);

        // Generate token unik untuk QR Code
        $token = Str::random(32);
        
        $visitor = Visitor::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'qr_code_token' => $token,
        ]);

        // Kirim Email dengan QR Code
        Mail::to($visitor->email)->send(new VisitorRegisteredMail($visitor));

        return back()->with('success', 'Registration successful! Check your email.');
    }
}
```

---

## 📱 BONUS: Kirim QR Code ke WhatsApp

### STEP 5: Setup Evolution API (Docker)

```bash
# Pull dan jalankan Evolution API
docker run -d \
  --name evolution_api \
  -p 8080:8080 \
  atendai/evolution-api:v1.8.2
```

### STEP 6: Konfigurasi WhatsApp di `.env`

```env
WA_API_URL=http://localhost:8080
WA_API_KEY=your_apikey_here
WA_INSTANCE_NAME=your_instance_name
```

### STEP 7: Kirim QR Code via WhatsApp

**Tambahkan di Controller:**
```php
use Illuminate\Support\Facades\Http;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

public function store(Request $request)
{
    // ... kode sebelumnya ...
    
    // Kirim Email
    Mail::to($visitor->email)->send(new VisitorRegisteredMail($visitor));
    
    // Kirim WhatsApp dengan QR Code sebagai gambar
    try {
        $waUrl = env('WA_API_URL', 'http://localhost:8080');
        $waKey = env('WA_API_KEY');
        $instance = env('WA_INSTANCE_NAME');

        // Normalisasi nomor HP (08xxx -> 628xxx)
        $phone = preg_replace('/\D/', '', $validated['phone']);
        if (str_starts_with($phone, '08')) {
            $phone = '62' . substr($phone, 1);
        } elseif (str_starts_with($phone, '8')) {
            $phone = '62' . $phone;
        }

        $msg = "Halo *{$visitor->name}*!\n\n";
        $msg .= "Registrasi Anda berhasil! 🚀\n\n";
        $msg .= "Simpan QR Code ini untuk akses masuk & keluar:\n";
        $msg .= route('visitor.scan', $token) . "\n\n";
        $msg .= "Terima kasih!";
        
        // Generate QR Code sebagai PNG Base64
        $qrCodeImage = QrCode::format('png')
            ->size(400)
            ->margin(2)
            ->generate(route('visitor.scan', $token));
        
        $base64Image = 'data:image/png;base64,' . base64_encode($qrCodeImage);

        // Kirim via Evolution API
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
            \Log::info("WA sent to: {$phone}");
        }
    } catch (\Exception $e) {
        \Log::error("WhatsApp Error: " . $e->getMessage());
    }

    return back()->with('success', 'Check your Email and WhatsApp!');
}
```

---

## 🗄️ Database Migration

```php
Schema::create('visitors', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->string('email');
    $table->string('phone');
    $table->string('qr_code_token')->unique();
    $table->boolean('attended')->default(false);
    $table->timestamp('attended_at')->nullable();
    $table->timestamps();
});
```

---

## 🔐 Route untuk Scan QR Code

**File: `routes/web.php`**
```php
Route::get('/visitor/scan/{token}', [VisitorController::class, 'scan'])
    ->name('visitor.scan');
```

**Method di Controller:**
```php
public function scan($token)
{
    $visitor = Visitor::where('qr_code_token', $token)->firstOrFail();

    if (!$visitor->attended) {
        $visitor->update([
            'attended' => true,
            'attended_at' => now(),
        ]);
        
        return redirect()->route('visitor.scanner')
            ->with('success', "Check-in Successful! Welcome, {$visitor->name}.");
    }

    return redirect()->route('visitor.scanner')
        ->with('error', "QR Code already used.");
}
```

---

## 📊 Ringkasan Teknologi

| Komponen | Teknologi | Fungsi |
|----------|-----------|--------|
| **Backend** | Laravel 11+ | Framework utama |
| **QR Generator** | simplesoftwareio/simple-qrcode | Generate QR Code |
| **Email** | Laravel Mail + SMTP | Kirim email |
| **WhatsApp** | Evolution API (Docker) | Gateway WhatsApp |
| **Database** | SQLite/MySQL | Simpan data visitor |
| **Frontend** | React + Inertia.js | UI form registrasi |

---

## ✅ Checklist Implementasi

- [ ] Install package `simplesoftwareio/simple-qrcode`
- [ ] Konfigurasi SMTP di `.env`
- [ ] Buat Mailable class
- [ ] Buat email template (Blade)
- [ ] Buat migration untuk tabel visitors
- [ ] Implementasi controller untuk store & scan
- [ ] Setup route
- [ ] (Opsional) Setup Evolution API untuk WhatsApp
- [ ] Test kirim email
- [ ] Test scan QR Code

---

## 🚀 Tips & Best Practices

1. **Gunakan Queue untuk Email/WA:**
   ```php
   Mail::to($visitor->email)->queue(new VisitorRegisteredMail($visitor));
   ```

2. **Validasi Token Expiry:**
   Tambahkan kolom `token_expires_at` untuk QR Code yang kadaluarsa

3. **Rate Limiting:**
   Batasi jumlah registrasi per IP/email untuk mencegah spam

4. **Error Handling:**
   Selalu wrap email/WA sending dalam try-catch

5. **Logging:**
   Log semua aktivitas pengiriman untuk debugging

---

## 📞 Alternatif WhatsApp Gateway

Jika tidak ingin pakai Evolution API:
- **Twilio WhatsApp API** (berbayar, official)
- **Fonnte** (lokal Indonesia)
- **Wablas** (lokal Indonesia)
- **WooWA** (open source)

---

**Dibuat untuk:** Project Registration QR System  
**Tanggal:** 12 Februari 2026  
**Tech Stack:** Laravel 11 + React + Inertia.js
