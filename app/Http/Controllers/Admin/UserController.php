<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\PermissionCacheService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;


class UserController extends Controller implements HasMiddleware
{

    public static function middleware()
    {
        return [
            new Middleware('permission:users-access', only: ['index']),
            new Middleware('permission:users-create', only: ['create']),
            new Middleware('permission:users-update', only: ['update']),
            new Middleware('permission:users-delete', only: ['destroy', 'bulkAction']),
        ];
    }
    /**
     * Display a listing of users with filters and search
     */
    public function index(Request $request)
    {

        $query = User::query()->with('roles');

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        // Role filter
        if ($request->filled('role')) {
            $query->whereHas('roles', function ($q) use ($request) {
                $q->where('name', $request->role);
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        // Date range filter
        if ($request->filled('date_from')) {
            $query->whereDate('created_at', '>=', $request->date_from);
        }
        if ($request->filled('date_to')) {
            $query->whereDate('created_at', '<=', $request->date_to);
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');
        $query->orderBy($sortField, $sortOrder);

        // Pagination
        $users = $query->paginate(10)->withQueryString();

        // Statistics for dashboard cards
        $statistics = [
            'total_users' => User::count(),
            'active_users' => User::where('status', 'active')->count(),
            'premium_users' => User::whereHas('roles', function ($q) {
                $q->where('name', 'premium');
            })->count(),
            'guest_users' => User::whereHas('roles', function ($q) {
                $q->where('name', 'guest');
            })->count(),
            'new_users_this_month' => User::whereMonth('created_at', now()->month)
                ->whereYear('created_at', now()->year)
                ->count(),
        ];

        // Available roles for filter dropdown
        $roles = Role::all(['id', 'name']);

        return Inertia::render('admin/users/index', [
            'users' => $users,
            'statistics' => $statistics,
            'roles' => $roles,
            'filters' => $request->only(['search', 'role', 'status', 'date_from', 'date_to', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new user
     */
    public function create()
    {

        $roles = Role::all(['id', 'name']);

        return Inertia::render('admin/users/create', [
            'roles' => $roles,
        ]);
    }

    /**
     * Store a newly created user
     */
    public function store(Request $request)
    {
        // Add detailed logging
        Log::info('User creation attempt', ['request_data' => $request->except(['password', 'password_confirmation'])]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => ['required', 'confirmed', Rules\Password::defaults()],
                'role' => 'required|exists:roles,name',
                'status' => 'required|in:active,inactive,suspended',
                'premium_until' => 'nullable|date|after_or_equal:today',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during user creation', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            // Prepare premium_until data
            $premiumUntil = null;
            if ($request->filled('premium_until')) {
                $premiumUntil = Carbon::parse($request->premium_until);
            }

            // Handle avatar upload
            $avatarUrl = null;
            if ($request->hasFile('avatar')) {
                $avatar = $request->file('avatar');
                $filename = time() . '_' . uniqid() . '.' . $avatar->getClientOriginalExtension();
                $path = $avatar->storeAs('avatars', $filename, 'public');
                $avatarUrl = Storage::url($path);
            }

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'status' => $request->status,
                'premium_until' => $premiumUntil,
                'avatar_url' => $avatarUrl,
                'email_verified_at' => now(), // Auto verify for admin created users
            ]);

            // Assign role
            $user->assignRole($request->role);

            DB::commit();

            Log::info('User created successfully', ['user_id' => $user->id, 'email' => $user->email]);

            // Check if user wants to create another user
            if ($request->has('save_and_new')) {
                return back()->with('success', 'User berhasil dibuat! Silakan buat user lain.');
            }

            return redirect()->route('admin.users.index')
                           ->with('success', 'User berhasil dibuat!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('User creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withErrors(['error' => 'Gagal membuat user: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified user
     */
    public function show(User $user)
    {

        $user->load(['roles']);

        // User activity statistics (placeholder for future implementation)
        $userStats = [
            'total_tryouts' => 0, // Will be implemented when tryout system is ready
            'completed_tryouts' => 0,
            'average_score' => 0,
            'videos_watched' => 0,
            'last_activity' => $user->last_login_at ?? $user->updated_at,
        ];

        return Inertia::render('admin/users/show', [
            'user' => $user,
            'userStats' => $userStats,
        ]);
    }

    /**
     * Show the form for editing the specified user
     */
    public function edit(User $user)
    {

        $user->load(['roles']);
        $roles = Role::all(['id', 'name']);

        return Inertia::render('admin/users/edit', [
            'user' => $user,
            'roles' => $roles,
        ]);
    }

    /**
     * Update the specified user
     */
    public function update(Request $request, User $user)
    {
        // Add detailed logging for debugging
        Log::info('User update attempt', [
            'user_id' => $user->id,
            'request_data' => $request->except(['password', 'password_confirmation']),
            'has_avatar_file' => $request->hasFile('avatar'),
            'avatar_file_info' => $request->hasFile('avatar') ? [
                'name' => $request->file('avatar')->getClientOriginalName(),
                'size' => $request->file('avatar')->getSize(),
                'mime' => $request->file('avatar')->getMimeType(),
            ] : null,
        ]);

        try {
            $request->validate([
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users,email,' . $user->id,
                'password' => ['nullable', 'confirmed', Rules\Password::defaults()],
                'role' => 'required|exists:roles,name',
                'status' => 'required|in:active,inactive,suspended',
                'premium_until' => 'nullable|date',
                'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during user update', [
                'user_id' => $user->id,
                'errors' => $e->errors(),
                'request_data' => $request->except(['password', 'password_confirmation'])
            ]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $updateData = [
                'name' => $request->name,
                'email' => $request->email,
                'status' => $request->status,
                'premium_until' => $request->premium_until,
            ];

            // Handle avatar upload
            if ($request->hasFile('avatar')) {
                Log::info('Processing avatar upload', [
                    'user_id' => $user->id,
                    'file_name' => $request->file('avatar')->getClientOriginalName(),
                    'file_size' => $request->file('avatar')->getSize(),
                ]);

                try {
                    // Delete old avatar if exists
                    if ($user->avatar_url) {
                        $oldPath = str_replace('/storage/', '', $user->avatar_url);
                        Storage::disk('public')->delete($oldPath);
                        Log::info('Deleted old avatar', ['old_path' => $oldPath]);
                    }

                    $avatar = $request->file('avatar');
                    $filename = time() . '_' . uniqid() . '.' . $avatar->getClientOriginalExtension();

                    // Ensure avatars directory exists
                    if (!Storage::disk('public')->exists('avatars')) {
                        Storage::disk('public')->makeDirectory('avatars');
                    }

                    $path = $avatar->storeAs('avatars', $filename, 'public');
                    $updateData['avatar_url'] = Storage::url($path);

                    Log::info('Avatar uploaded successfully', [
                        'user_id' => $user->id,
                        'filename' => $filename,
                        'path' => $path,
                        'url' => $updateData['avatar_url']
                    ]);
                } catch (\Exception $avatarException) {
                    Log::error('Avatar upload failed', [
                        'user_id' => $user->id,
                        'error' => $avatarException->getMessage(),
                        'trace' => $avatarException->getTraceAsString()
                    ]);
                    throw new \Exception('Gagal mengupload avatar: ' . $avatarException->getMessage());
                }
            }

            // Only update password if provided
            if ($request->filled('password')) {
                $updateData['password'] = Hash::make($request->password);
            }

            $user->update($updateData);

            // Update role if changed
            if ($user->roles->first()->name !== $request->role) {
                $user->syncRoles([$request->role]);
            }

            DB::commit();

            Log::info('User updated successfully', [
                'user_id' => $user->id,
                'updated_fields' => array_keys($updateData)
            ]);

            // Check if user wants to stay on edit page
            if ($request->has('update_and_stay')) {
                return back()->with('success', 'User berhasil diperbarui!');
            }

            return redirect()->route('admin.users.index')
                ->with('success', 'User berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('User update failed', [
                'user_id' => $user->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->withErrors(['error' => 'Gagal memperbarui user: ' . $e->getMessage()])->withInput();
        }
    }

        /**
     * Remove the specified user
     */
    public function destroy(User $user)
    {
        // Prevent admin from deleting themselves
        if ($user->id === Auth::id()) {
            return back()->withErrors(['error' => 'Anda tidak dapat menghapus akun sendiri!']);
        }

        // Prevent deleting other admin users (optional security measure)
        if ($user->hasRole('admin') && !Auth::user()->hasRole('admin')) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus user admin!']);
        }

        try {
            // Delete avatar file if exists
            if ($user->avatar_url) {
                $oldPath = str_replace('/storage/', '', $user->avatar_url);
                Storage::disk('public')->delete($oldPath);
            }

            $user->delete();
            return redirect()->route('admin.users.index')
                           ->with('success', 'User berhasil dihapus!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus user: ' . $e->getMessage()]);
        }
    }

    /**
     * Delete avatar only
     */
    public function deleteAvatar(User $user)
    {
        try {
            if ($user->avatar_url) {
                $oldPath = str_replace('/storage/', '', $user->avatar_url);
                Storage::disk('public')->delete($oldPath);

                $user->update(['avatar_url' => null]);

                return back()->with('success', 'Avatar berhasil dihapus!');
            }

            return back()->withErrors(['error' => 'User tidak memiliki avatar!']);
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus avatar: ' . $e->getMessage()]);
        }
    }

    /**
     * Bulk actions for multiple users
     */
    public function bulkAction(Request $request)
    {

        $request->validate([
            'action' => 'required|in:activate,deactivate,suspend,delete,change_role',
            'user_ids' => 'required|array|min:1',
            'user_ids.*' => 'exists:users,id',
            'new_role' => 'required_if:action,change_role|exists:roles,name',
        ]);

        $userIds = $request->user_ids;
        $action = $request->action;

        // Prevent bulk actions on current user
        if (in_array(Auth::id(), $userIds)) {
            return back()->withErrors(['error' => 'Tidak dapat melakukan bulk action pada akun sendiri!']);
        }

        DB::beginTransaction();
        try {
            $users = User::whereIn('id', $userIds);

            switch ($action) {
                case 'activate':
                    $users->update(['status' => 'active']);
                    $message = 'Users berhasil diaktifkan!';
                    break;

                case 'deactivate':
                    $users->update(['status' => 'inactive']);
                    $message = 'Users berhasil dinonaktifkan!';
                    break;

                case 'suspend':
                    $users->update(['status' => 'suspended']);
                    $message = 'Users berhasil disuspend!';
                    break;

                case 'delete':
                    $users->delete();
                    $message = 'Users berhasil dihapus!';
                    break;

                case 'change_role':
                    foreach ($users->get() as $user) {
                        $user->syncRoles([$request->new_role]);
                    }
                    $message = "Role users berhasil diubah ke {$request->new_role}!";
                    break;
            }

            DB::commit();
            return redirect()->route('admin.users.index')
                ->with('success', $message);
        } catch (\Exception $e) {
            DB::rollback();
            return back()->withErrors(['error' => 'Gagal melakukan bulk action: ' . $e->getMessage()]);
        }
    }

    /**
     * Export users data
     */
    public function export(Request $request)
    {
        // This would implement CSV/Excel export
        // For now, return JSON data that can be processed by frontend
        $query = User::with('roles');

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%")
                    ->orWhere('email', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('role')) {
            $query->whereHas('roles', function ($q) use ($request) {
                $q->where('name', $request->role);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        $users = $query->get(['id', 'name', 'email', 'status', 'created_at', 'last_login_at']);

        return response()->json([
            'success' => true,
            'data' => $users,
            'filename' => 'users_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
