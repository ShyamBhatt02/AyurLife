<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = User::role('customer')->withTrashed()->with('roles');

        if ($request->filled('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', "%{$request->search}%")
                    ->orWhere('email', 'like', "%{$request->search}%");
            });
        }

        $customers = $query->latest()->paginate((int) $request->get('per_page', 20));

        return $this->success([
            'items' => UserResource::collection($customers->items()),
            'pagination' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'total' => $customers->total(),
            ],
        ]);
    }

    public function show(User $customer): JsonResponse
    {
        return $this->success(new UserResource($customer->load(['roles', 'orders', 'addresses'])));
    }

    public function updateStatus(Request $request, User $customer): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'in:active,inactive,banned'],
        ]);

        $customer->update($data);

        return $this->success(new UserResource($customer->refresh()), 'Customer status updated.');
    }

    public function destroy(User $customer): JsonResponse
    {
        $customer->delete();

        return $this->success(null, 'Customer deleted successfully.');
    }
}
