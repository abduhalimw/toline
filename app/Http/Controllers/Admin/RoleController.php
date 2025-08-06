<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\PermissionCacheService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class RoleController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:roles-access', only: ['index']),
            new Middleware('permission:roles-create', only: ['create', 'store']),
            new Middleware('permission:roles-update', only: ['edit', 'update', 'show', 'updatePermissions']),
            new Middleware('permission:roles-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of roles with filters and search
     */
    public function index(Request $request)
    {
        $query = Role::query()->withCount(['permissions', 'users']);

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%");
            });
        }

        // Guard filter
        if ($request->filled('guard_name')) {
            $query->where('guard_name', $request->guard_name);
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = ['name', 'guard_name', 'created_at', 'permissions_count', 'users_count'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $roles = $query->paginate(10)->withQueryString();

        // Statistics for dashboard cards
        $statistics = [
            'total_roles' => Role::count(),
            'total_permissions' => Permission::count(),
            'roles_with_permissions' => Role::has('permissions')->count(),
            'custom_roles' => Role::whereNotIn('name', ['admin', 'premium', 'guest'])->count(),
        ];

        // Available guards for filter dropdown
        $guards = Role::distinct('guard_name')->pluck('guard_name');

        return Inertia::render('admin/roles/index', [
            'roles' => $roles,
            'statistics' => $statistics,
            'guards' => $guards,
            'filters' => $request->only(['search', 'guard_name', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new role
     */
    public function create()
    {
        $permissions = Permission::orderBy('name')->get()->groupBy(function ($permission) {
            // Group permissions by their prefix (e.g., 'users', 'roles', etc.)
            $parts = explode('-', $permission->name);
            return $parts[0] ?? 'other';
        });

        return Inertia::render('admin/roles/create', [
            'permissions' => $permissions,
        ]);
    }

    /**
     * Store a newly created role
     */
    public function store(Request $request)
    {
        Log::info('Role creation attempt', ['request_data' => $request->except(['permissions'])]);

        try {
            $request->validate([
                'name' => 'required|string|max:255|unique:roles,name',
                'guard_name' => 'required|string|max:255',
                'permissions' => 'nullable|array',
                'permissions.*' => 'exists:permissions,name',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during role creation', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $role = Role::create([
                'name' => $request->name,
                'guard_name' => $request->guard_name,
            ]);

            // Assign permissions if provided
            if ($request->filled('permissions') && is_array($request->permissions)) {
                $role->syncPermissions($request->permissions);
            }

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();

            Log::info('Role created successfully', ['role_id' => $role->id, 'name' => $role->name]);

            // Check if user wants to create another role
            if ($request->has('save_and_new')) {
                return back()->with('success', 'Role berhasil dibuat! Silakan buat role lain.');
            }

            return redirect()->route('admin.roles.index')
                           ->with('success', 'Role berhasil dibuat!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Role creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withErrors(['error' => 'Gagal membuat role: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified role with permissions
     */
    public function show(Role $role)
    {
        // Load relationships dengan limit users untuk performa
        $role->load(['permissions', 'users' => function ($query) {
            $query->limit(10)->select('id', 'name', 'email', 'created_at');
        }]);

        // Tambahkan informasi tambahan ke role
        $role->is_system_role = in_array($role->name, ['admin', 'premium', 'guest']);
        $role->users_count = $role->users()->count(); // Total count terpisah dari limit

        // All available permissions grouped
        $allPermissions = Permission::orderBy('name')->get()->groupBy(function ($permission) {
            $parts = explode('-', $permission->name);
            return $parts[0] ?? 'other';
        });

        return Inertia::render('admin/roles/show', [
            'role' => $role,
            'groupedPermissions' => $allPermissions,
        ]);
    }

    /**
     * Show the form for editing the specified role
     */
    public function edit(Role $role)
    {
        $role->load('permissions');

        // Tambahkan informasi tambahan ke role
        $role->is_system_role = in_array($role->name, ['admin', 'premium', 'guest']);
        $role->users_count = $role->users()->count();

        // Group all permissions by category
        $permissions = Permission::orderBy('name')->get()->groupBy(function ($permission) {
            $parts = explode('-', $permission->name);
            return $parts[0] ?? 'other';
        });

        return Inertia::render('admin/roles/edit', [
            'role' => $role,
            'permissions' => $permissions,
        ]);
    }

    /**
     * Update the specified role
     */
    public function update(Request $request, Role $role)
    {
        Log::info('Role update attempt', [
            'role_id' => $role->id,
            'request_data' => $request->except(['permissions']),
            'permissions_count' => is_array($request->permissions) ? count($request->permissions) : 0,
        ]);

        try {
            $request->validate([
                'name' => ['required', 'string', 'max:255', Rule::unique('roles')->ignore($role->id)],
                'guard_name' => 'required|string|max:255',
                'permissions' => 'nullable|array',
                'permissions.*' => 'exists:permissions,name',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during role update', [
                'role_id' => $role->id,
                'errors' => $e->errors(),
            ]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $role->update([
                'name' => $request->name,
                'guard_name' => $request->guard_name,
            ]);

            // Update permissions
            if ($request->has('permissions')) {
                $permissions = $request->permissions ?? [];
                $role->syncPermissions($permissions);
            }

            // Clear permission cache for all users with this role
            foreach ($role->users as $user) {
                PermissionCacheService::clearUserPermissionsCache($user->id);
            }
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();

            Log::info('Role updated successfully', [
                'role_id' => $role->id,
                'permissions_count' => $role->permissions()->count(),
            ]);

            // Check if user wants to stay on edit page
            if ($request->has('update_and_stay')) {
                return back()->with('success', 'Role berhasil diperbarui!');
            }

            return redirect()->route('admin.roles.index')
                ->with('success', 'Role berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Role update failed', [
                'role_id' => $role->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->withErrors(['error' => 'Gagal memperbarui role: ' . $e->getMessage()])->withInput();
        }
    }

    /**
     * Update role permissions only
     */
    public function updatePermissions(Request $request, Role $role)
    {
        Log::info('Role permissions update attempt', [
            'role_id' => $role->id,
            'permissions_count' => is_array($request->permissions) ? count($request->permissions) : 0,
        ]);

        try {
            $request->validate([
                'permissions' => 'nullable|array',
                'permissions.*' => 'exists:permissions,name',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during role permissions update', [
                'role_id' => $role->id,
                'errors' => $e->errors(),
            ]);
            return back()->withErrors($e->errors());
        }

        DB::beginTransaction();
        try {
            $permissions = $request->permissions ?? [];
            $role->syncPermissions($permissions);

            // Clear permission cache for all users with this role
            foreach ($role->users as $user) {
                PermissionCacheService::clearUserPermissionsCache($user->id);
            }
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();

            Log::info('Role permissions updated successfully', [
                'role_id' => $role->id,
                'permissions_count' => count($permissions),
            ]);

            return back()->with('success', 'Permission role berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Role permissions update failed', [
                'role_id' => $role->id,
                'error' => $e->getMessage(),
            ]);
            return back()->withErrors(['error' => 'Gagal memperbarui permission: ' . $e->getMessage()]);
        }
    }

    /**
     * Remove the specified role
     */
    public function destroy(Role $role)
    {
        // Prevent deleting system roles
        if (in_array($role->name, ['admin', 'premium', 'guest'])) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus role sistem!']);
        }

        // Check if role has users
        if ($role->users()->count() > 0) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus role yang masih memiliki user!']);
        }

        try {
            $role->delete();

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            return redirect()->route('admin.roles.index')
                           ->with('success', 'Role berhasil dihapus!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus role: ' . $e->getMessage()]);
        }
    }

    /**
     * Bulk actions for multiple roles
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete',
            'role_ids' => 'required|array|min:1',
            'role_ids.*' => 'exists:roles,id',
        ]);

        $roleIds = $request->role_ids;
        $action = $request->action;

        // Prevent bulk actions on system roles
        $systemRoles = Role::whereIn('id', $roleIds)
                          ->whereIn('name', ['admin', 'premium', 'guest'])
                          ->pluck('name')
                          ->toArray();

        if (!empty($systemRoles)) {
            return back()->withErrors(['error' => 'Tidak dapat melakukan bulk action pada role sistem: ' . implode(', ', $systemRoles)]);
        }

        // Check if any role has users
        $rolesWithUsers = Role::whereIn('id', $roleIds)
                             ->has('users')
                             ->pluck('name')
                             ->toArray();

        if (!empty($rolesWithUsers)) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus role yang memiliki user: ' . implode(', ', $rolesWithUsers)]);
        }

        DB::beginTransaction();
        try {
            switch ($action) {
                case 'delete':
                    Role::whereIn('id', $roleIds)->delete();
                    $message = 'Role berhasil dihapus!';
                    break;
            }

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();
            return redirect()->route('admin.roles.index')
                ->with('success', $message);
        } catch (\Exception $e) {
            DB::rollback();
            return back()->withErrors(['error' => 'Gagal melakukan bulk action: ' . $e->getMessage()]);
        }
    }

    /**
     * Export roles data
     */
    public function export(Request $request)
    {
        $query = Role::with(['permissions', 'users']);

        // Apply same filters as index
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'LIKE', "%{$search}%");
            });
        }

        if ($request->filled('guard_name')) {
            $query->where('guard_name', $request->guard_name);
        }

        $roles = $query->get(['id', 'name', 'guard_name', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $roles,
            'filename' => 'roles_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
