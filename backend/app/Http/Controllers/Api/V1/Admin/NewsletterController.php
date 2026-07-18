<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\NewsletterSubscriber;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NewsletterController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return $this->success(
            NewsletterSubscriber::latest()->paginate((int) $request->get('per_page', 30))
        );
    }

    public function destroy(NewsletterSubscriber $newsletter): JsonResponse
    {
        $newsletter->delete();

        return $this->success(null, 'Subscriber removed successfully.');
    }
}
