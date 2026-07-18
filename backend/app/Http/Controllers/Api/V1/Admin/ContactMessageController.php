<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ContactMessageController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = ContactMessage::latest();

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        return $this->success($query->paginate((int) $request->get('per_page', 20)));
    }

    public function show(ContactMessage $contactMessage): JsonResponse
    {
        if ($contactMessage->status === 'new') {
            $contactMessage->update(['status' => 'read']);
        }

        return $this->success($contactMessage);
    }

    public function markReplied(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->update(['status' => 'replied']);

        return $this->success($contactMessage->refresh(), 'Marked as replied.');
    }

    public function destroy(ContactMessage $contactMessage): JsonResponse
    {
        $contactMessage->delete();

        return $this->success(null, 'Message deleted successfully.');
    }
}
