<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\PermissionCacheService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;

class PermissionController extends Controller implements HasMiddleware
{
    public static function middleware()
    {
        return [
            new Middleware('permission:permissions-access', only: ['index']),
            new Middleware('permission:permissions-create', only: ['create', 'store']),
            new Middleware('permission:permissions-update', only: ['edit', 'update', 'show']),
            new Middleware('permission:permissions-delete', only: ['destroy', 'bulkAction']),
        ];
    }

    /**
     * Display a listing of permissions with filters and search
     */
    public function index(Request $request)
    {
        $query = Permission::query()->withCount(['roles', 'users']);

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

        // Group filter (based on permission prefix)
        if ($request->filled('group')) {
            $query->where('name', 'LIKE', $request->group . '-%');
        }

        // Sorting
        $sortField = $request->get('sort', 'created_at');
        $sortOrder = $request->get('order', 'desc');

        // Validate sort field untuk security
        $allowedSortFields = ['name', 'guard_name', 'created_at', 'roles_count', 'users_count'];
        if (in_array($sortField, $allowedSortFields)) {
            $query->orderBy($sortField, $sortOrder);
        } else {
            $query->orderBy('created_at', 'desc');
        }

        // Pagination
        $permissions = $query->paginate(10)->withQueryString();

        // Statistics for dashboard cards
        $statistics = [
            'total_permissions' => Permission::count(),
            'total_roles' => Role::count(),
            'permissions_with_roles' => Permission::has('roles')->count(),
            'unused_permissions' => Permission::doesntHave('roles')->count(),
        ];

        // Available guards for filter dropdown
        $guards = Permission::distinct('guard_name')->pluck('guard_name');

        // Permission groups for filter dropdown
        $groups = Permission::select('name')
            ->get()
            ->map(function ($permission) {
                $parts = explode('-', $permission->name);
                return $parts[0] ?? 'other';
            })
            ->unique()
            ->values();

        return Inertia::render('admin/permissions/index', [
            'permissions' => $permissions,
            'statistics' => $statistics,
            'guards' => $guards,
            'groups' => $groups,
            'filters' => $request->only(['search', 'guard_name', 'group', 'sort', 'order']),
        ]);
    }

    /**
     * Show the form for creating a new permission
     */
    public function create()
    {
        $roles = Role::orderBy('name')->get();

        // Permission groups for suggestions
        $groups = Permission::select('name')
            ->get()
            ->map(function ($permission) {
                $parts = explode('-', $permission->name);
                return $parts[0] ?? 'other';
            })
            ->unique()
            ->values();

        return Inertia::render('admin/permissions/create', [
            'roles' => $roles,
            'groups' => $groups,
        ]);
    }

    /**
     * Store a newly created permission
     */
    public function store(Request $request)
    {
        Log::info('Permission creation attempt', ['request_data' => $request->except(['roles'])]);

        try {
            $request->validate([
                'name' => 'required|string|max:255|unique:permissions,name',
                'guard_name' => 'required|string|max:255',
                'roles' => 'nullable|array',
                'roles.*' => 'exists:roles,name',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during permission creation', ['errors' => $e->errors()]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $permission = Permission::create([
                'name' => $request->name,
                'guard_name' => $request->guard_name,
            ]);

            // Assign roles if provided
            if ($request->filled('roles') && is_array($request->roles)) {
                $roles = Role::whereIn('name', $request->roles)->get();
                foreach ($roles as $role) {
                    $role->givePermissionTo($permission);
                }
            }

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();

            Log::info('Permission created successfully', ['permission_id' => $permission->id, 'name' => $permission->name]);

            // Check if user wants to create another permission
            if ($request->has('save_and_new')) {
                return back()->with('success', 'Permission berhasil dibuat! Silakan buat permission lain.');
            }

            return redirect()->route('admin.permissions.index')
                           ->with('success', 'Permission berhasil dibuat!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Permission creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);

            return back()
                ->withErrors(['error' => 'Gagal membuat permission: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Display the specified permission with roles
     */
    public function show(Permission $permission)
    {
        // Load relationships dengan limit roles untuk performa
        $permission->load(['roles', 'users' => function ($query) {
            $query->limit(10)->select('id', 'name', 'email', 'created_at');
        }]);

        // Tambahkan informasi tambahan ke permission
        $permission->is_system_permission = in_array($permission->name, [
            'dashboard-access', 'users-access', 'roles-access', 'permissions-access'
        ]);
        $permission->users_count = $permission->users()->count(); // Total count terpisah dari limit

        // All available roles
        $allRoles = Role::orderBy('name')->get();

        return Inertia::render('admin/permissions/show', [
            'permission' => $permission,
            'allRoles' => $allRoles,
        ]);
    }

    /**
     * Show the form for editing the specified permission
     */
    public function edit(Permission $permission)
    {
        $permission->load('roles');

        // Tambahkan informasi tambahan ke permission
        $permission->is_system_permission = in_array($permission->name, [
            'dashboard-access', 'users-access', 'roles-access', 'permissions-access'
        ]);
        $permission->users_count = $permission->users()->count();

        // Get all roles
        $roles = Role::orderBy('name')->get();

        // Permission groups for suggestions
        $groups = Permission::select('name')
            ->get()
            ->map(function ($perm) {
                $parts = explode('-', $perm->name);
                return $parts[0] ?? 'other';
            })
            ->unique()
            ->values();

        return Inertia::render('admin/permissions/edit', [
            'permission' => $permission,
            'roles' => $roles,
            'groups' => $groups,
        ]);
    }

    /**
     * Update the specified permission
     */
    public function update(Request $request, Permission $permission)
    {
        Log::info('Permission update attempt', [
            'permission_id' => $permission->id,
            'request_data' => $request->except(['roles']),
            'roles_count' => is_array($request->roles) ? count($request->roles) : 0,
        ]);

        try {
            $request->validate([
                'name' => ['required', 'string', 'max:255', Rule::unique('permissions')->ignore($permission->id)],
                'guard_name' => 'required|string|max:255',
                'roles' => 'nullable|array',
                'roles.*' => 'exists:roles,name',
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            Log::error('Validation failed during permission update', [
                'permission_id' => $permission->id,
                'errors' => $e->errors(),
            ]);
            return back()->withErrors($e->errors())->withInput();
        }

        DB::beginTransaction();
        try {
            $permission->update([
                'name' => $request->name,
                'guard_name' => $request->guard_name,
            ]);

            // Update roles
            if ($request->has('roles')) {
                $roles = $request->roles ?? [];

                // Remove permission dari semua roles terlebih dahulu
                $allRoles = Role::all();
                foreach ($allRoles as $role) {
                    $role->revokePermissionTo($permission);
                }

                // Assign permission ke roles yang dipilih
                if (!empty($roles)) {
                    $selectedRoles = Role::whereIn('name', $roles)->get();
                    foreach ($selectedRoles as $role) {
                        $role->givePermissionTo($permission);
                    }
                }
            }

            // Clear permission cache for all roles and users
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();

            Log::info('Permission updated successfully', [
                'permission_id' => $permission->id,
                'roles_count' => $permission->roles()->count(),
            ]);

            // Check if user wants to stay on edit page
            if ($request->has('update_and_stay')) {
                return back()->with('success', 'Permission berhasil diperbarui!');
            }

            return redirect()->route('admin.permissions.index')
                ->with('success', 'Permission berhasil diperbarui!');
        } catch (\Exception $e) {
            DB::rollback();
            Log::error('Permission update failed', [
                'permission_id' => $permission->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
            return back()->withErrors(['error' => 'Gagal memperbarui permission: ' . $e->getMessage()])->withInput();
        }
    }

    /**
     * Remove the specified permission
     */
    public function destroy(Permission $permission)
    {
        // Prevent deleting system permissions
        if (in_array($permission->name, [
            'dashboard-access', 'users-access', 'roles-access', 'permissions-access'
        ])) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus permission sistem!']);
        }

        // Check if permission has roles
        if ($permission->roles()->count() > 0) {
            return back()->withErrors(['error' => 'Tidak dapat menghapus permission yang masih digunakan oleh role!']);
        }

        try {
            $permission->delete();

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            return redirect()->route('admin.permissions.index')
                           ->with('success', 'Permission berhasil dihapus!');
        } catch (\Exception $e) {
            return back()->withErrors(['error' => 'Gagal menghapus permission: ' . $e->getMessage()]);
        }
    }

    /**
     * Bulk actions for multiple permissions
     */
    public function bulkAction(Request $request)
    {
        $request->validate([
            'action' => 'required|in:delete,assign_to_role,remove_from_role',
            'permission_ids' => 'required|array|min:1',
            'permission_ids.*' => 'exists:permissions,id',
            'role_name' => 'required_if:action,assign_to_role,remove_from_role|exists:roles,name',
        ]);

        $permissionIds = $request->permission_ids;
        $action = $request->action;

        // Prevent bulk actions on system permissions
        $systemPermissions = Permission::whereIn('id', $permissionIds)
                          ->whereIn('name', [
                              'dashboard-access', 'users-access', 'roles-access', 'permissions-access'
                          ])
                          ->pluck('name')
                          ->toArray();

        if (!empty($systemPermissions) && $action === 'delete') {
            return back()->withErrors(['error' => 'Tidak dapat menghapus permission sistem: ' . implode(', ', $systemPermissions)]);
        }

        DB::beginTransaction();
        try {
            $message = '';

            switch ($action) {
                case 'delete':
                    // Check if any permission has roles
                    $permissionsWithRoles = Permission::whereIn('id', $permissionIds)
                                                   ->has('roles')
                                                   ->pluck('name')
                                                   ->toArray();

                    if (!empty($permissionsWithRoles)) {
                        return back()->withErrors(['error' => 'Tidak dapat menghapus permission yang memiliki role: ' . implode(', ', $permissionsWithRoles)]);
                    }

                    Permission::whereIn('id', $permissionIds)->delete();
                    $message = 'Permission berhasil dihapus!';
                    break;

                case 'assign_to_role':
                    $role = Role::findByName($request->role_name);
                    $permissions = Permission::whereIn('id', $permissionIds)->get();
                    foreach ($permissions as $permission) {
                        $role->givePermissionTo($permission);
                    }
                    $message = "Permission berhasil ditambahkan ke role {$role->name}!";
                    break;

                case 'remove_from_role':
                    $role = Role::findByName($request->role_name);
                    $permissions = Permission::whereIn('id', $permissionIds)->get();
                    foreach ($permissions as $permission) {
                        $role->revokePermissionTo($permission);
                    }
                    $message = "Permission berhasil dihapus dari role {$role->name}!";
                    break;
            }

            // Clear permission cache
            PermissionCacheService::clearAllPermissionCaches();

            DB::commit();
            return redirect()->route('admin.permissions.index')
                ->with('success', $message);
        } catch (\Exception $e) {
            DB::rollback();
            return back()->withErrors(['error' => 'Gagal melakukan bulk action: ' . $e->getMessage()]);
        }
    }

    /**
     * Export permissions data
     */
    public function export(Request $request)
    {
        $query = Permission::with(['roles', 'users']);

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

        if ($request->filled('group')) {
            $query->where('name', 'LIKE', $request->group . '-%');
        }

        $permissions = $query->get(['id', 'name', 'guard_name', 'created_at']);

        return response()->json([
            'success' => true,
            'data' => $permissions,
            'filename' => 'permissions_export_' . now()->format('Y-m-d_H-i-s') . '.json'
        ]);
    }
}
