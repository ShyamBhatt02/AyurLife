<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Resources\AddressResource;
use App\Models\Address;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $addresses = Address::where('user_id', $request->user()->id)->latest()->get();

        return $this->success(AddressResource::collection($addresses));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $this->validated($request);

        $address = DB::transaction(function () use ($request, $data) {
            if (! empty($data['is_default'])) {
                Address::where('user_id', $request->user()->id)->update(['is_default' => false]);
            }

            return Address::create([...$data, 'user_id' => $request->user()->id]);
        });

        return $this->success(new AddressResource($address), 'Address added successfully.', 201);
    }

    public function update(Request $request, Address $address): JsonResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        $data = $this->validated($request, true);

        DB::transaction(function () use ($request, $address, $data) {
            if (! empty($data['is_default'])) {
                Address::where('user_id', $request->user()->id)->update(['is_default' => false]);
            }

            $address->update($data);
        });

        return $this->success(new AddressResource($address->refresh()), 'Address updated successfully.');
    }

    public function destroy(Request $request, Address $address): JsonResponse
    {
        abort_unless($address->user_id === $request->user()->id, 403);

        $address->delete();

        return $this->success(null, 'Address deleted successfully.');
    }

    protected function validated(Request $request, bool $partial = false): array
    {
        $required = $partial ? 'sometimes|required' : 'required';

        return $request->validate([
            'label' => ['nullable', 'string', 'max:50'],
            'full_name' => [$required, 'string', 'max:255'],
            'phone' => [$required, 'string', 'max:20'],
            'address_line1' => [$required, 'string', 'max:255'],
            'address_line2' => ['nullable', 'string', 'max:255'],
            'city' => [$required, 'string', 'max:100'],
            'state' => [$required, 'string', 'max:100'],
            'postal_code' => [$required, 'string', 'max:20'],
            'country' => ['nullable', 'string', 'max:100'],
            'is_default' => ['boolean'],
        ]);
    }
}
