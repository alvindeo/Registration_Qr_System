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
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=300x300&data={{ urlencode(route('visitor.scan', $visitor->qr_code_token)) }}" alt="QR Code" style="border: 2px solid #ddd; padding: 10px; border-radius: 5px;">
        </div>

        <p>Please show this QR code at the entrance.</p>
        
        <div style="margin-top: 30px; font-size: 0.8em; color: #718096;">
            <p>If the QR code doesn't scan, you can manually use this link:</p>
            <p><a href="{{ route('visitor.scan', $visitor->qr_code_token) }}">{{ route('visitor.scan', $visitor->qr_code_token) }}</a></p>
        </div>
    </div>
</body>
</html>
