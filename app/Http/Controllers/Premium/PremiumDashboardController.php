<?php

namespace App\Http\Controllers\Premium;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PremiumDashboardController extends Controller
{
    public function index()
    {
        return Inertia::render('Dashboard', [
            'message' => 'Welcome to Premium Dashboard'
        ]);
    }
} 