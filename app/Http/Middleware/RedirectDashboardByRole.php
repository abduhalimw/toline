<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RedirectDashboardByRole
{
    /**
     * Handle an incoming request.
     * Redirect users to their role-specific dashboard
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Only apply to main dashboard route
        if (!$request->routeIs('dashboard')) {
            return $next($request);
        }

        $user = Auth::user();

        // If not authenticated, let auth middleware handle it
        if (!$user) {
            return $next($request);
        }

        // Redirect based on user role (highest priority first)
        if ($user->hasRole('admin')) {
            return redirect()->route('admin.dashboard');
        }

        if ($user->hasRole('premium')) {
            return redirect()->route('premium.dashboard');
        }

        if ($user->hasRole('guest')) {
            return redirect()->route('guest.dashboard');
        }

        // If user has no specific role, default to guest dashboard
        return redirect()->route('guest.dashboard');
    }
}
