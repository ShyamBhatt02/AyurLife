<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RoleController extends Controller
{
    public function index(): JsonResponse
    {
        return $this->success(Role::with('permissions')->get());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100', Rule::unique('roles', 'name')],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role = Role::create(['name' => $data['name'], 'guard_name' => 'web']);

        if (! empty($data['permissions'])) {
            $role->syncPermissions($data['permissions']);
        }

        return $this->success($role->load('permissions'), 'Role created successfully.', 201);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        abort_if(in_array($role->name, ['super-admin', 'customer']), 403, 'This role cannot be modified.');

        $data = $request->validate([
            'permissions' => ['required', 'array'],
            'permissions.*' => ['string', 'exists:permissions,name'],
        ]);

        $role->syncPermissions($data['permissions']);

        return $this->success($role->load('permissions'), 'Role permissions updated successfully.');
    }

    public function destroy(Role $role): JsonResponse
    {
        abort_if(in_array($role->name, ['super-admin', 'admin', 'manager', 'customer']), 403, 'This role cannot be deleted.');

        $role->delete();

        return $this->success(null, 'Role deleted successfully.');
    }

    public function permissions(): JsonResponse
    {
        return $this->success(Permission::all());
    }
}
