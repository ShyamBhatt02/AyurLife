<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;

class AdminUserController extends Controller
{
    public function index(): JsonResponse
    {
        $admins = User::role(['super-admin', 'admin', 'manager'])->with('roles')->latest()->get();

        return $this->success(UserResource::collection($admins));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:20'],
            'password' => ['required', 'string', 'min:8'],
            'role' => ['required', Rule::in(['admin', 'manager'])],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => $data['phone'] ?? null,
            'password' => Hash::make($data['password']),
            'status' => 'active',
            'email_verified_at' => now(),
        ]);

        $user->assignRole($data['role']);

        return $this->success(new UserResource($user->load('roles')), 'Admin user created successfully.', 201);
    }

    public function updateRole(Request $request, User $admin): JsonResponse
    {
        $data = $request->validate([
            'role' => ['required', Rule::in(['admin', 'manager'])],
        ]);

        $admin->syncRoles([$data['role']]);

        return $this->success(new UserResource($admin->refresh()->load('roles')), 'Role updated successfully.');
    }

    public function destroy(User $admin): JsonResponse
    {
        abort_if($admin->hasRole('super-admin'), 403, 'Cannot delete the super admin.');

        $admin->delete();

        return $this->success(null, 'Admin user removed successfully.');
    }
}
