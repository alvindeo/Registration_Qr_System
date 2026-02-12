<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});



Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// Visitor Routes (Public & Admin)
use App\Http\Controllers\VisitorController;

// Public routes - untuk pendaftaran dan scan QR
Route::post('/visitor/register', [VisitorController::class, 'store'])->name('visitor.store');
Route::get('/visitor/scan/{token}', [VisitorController::class, 'scan'])->name('visitor.scan');
Route::get('/scanner', [VisitorController::class, 'scanner'])->name('visitor.scanner');

// Admin routes - untuk melihat daftar visitor (perlu login)
Route::middleware(['auth'])->group(function () {
    Route::get('/dashboard', [VisitorController::class, 'index'])->name('dashboard');
    Route::get('/attended', [VisitorController::class, 'attendedList'])->name('visitor.attended');
    Route::get('/admin/scanner', [VisitorController::class, 'adminScanner'])->name('admin.scanner');
    Route::patch('/visitor/{visitor}/status', [VisitorController::class, 'updateStatus'])->name('visitor.updateStatus');
});

require __DIR__.'/auth.php';
