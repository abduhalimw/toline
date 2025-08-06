<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Display the dashboard - this should not be reached due to middleware redirect
     * But included as fallback
     */
    public function index()
    {
        // This should not be reached due to middleware redirect
        // But if it is, redirect to login
        return redirect()->route('login');
    }
}
