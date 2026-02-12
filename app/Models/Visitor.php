<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Visitor extends Model
{
    protected $fillable = [
        'name',
        'email',
        'phone',
        'qr_code_token',
        'attended',
        'attended_at',
        'exited',
        'exited_at',
    ];}
