<?php

namespace App\Http\Controllers\Api\V1\Storefront;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\CheckoutRequest;
use App\Http\Resources\OrderResource;
use App\Repositories\OrderRepository;
use App\Services\OrderService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class OrderController extends Controller
{
    public function __construct(
        protected OrderService $orderService,
        protected OrderRepository $orderRepository,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $orders = $this->orderRepository->forUser($request->user()->id, (int) $request->get('per_page', 10));

        return $this->success([
            'items' => OrderResource::collection($orders->items()),
            'pagination' => [
                'current_page' => $orders->currentPage(),
                'last_page' => $orders->lastPage(),
                'total' => $orders->total(),
            ],
        ]);
    }

    public function store(CheckoutRequest $request): JsonResponse
    {
        $result = $this->orderService->checkout($request->user()->id, $request->validated());

        return $this->success([
            'order' => new OrderResource($result['order']),
            'payment' => $result['payment'],
        ], 'Order placed successfully.', 201);
    }

    public function show(Request $request, string $orderNumber): JsonResponse
    {
        $order = $this->orderRepository->findByOrderNumber($orderNumber);

        if (! $order || $order->user_id !== $request->user()->id) {
            return $this->error('Order not found.', 404);
        }

        return $this->success(new OrderResource($order));
    }

    public function cancel(Request $request, string $orderNumber): JsonResponse
    {
        $order = $this->orderRepository->findByOrderNumber($orderNumber);

        if (! $order || $order->user_id !== $request->user()->id) {
            return $this->error('Order not found.', 404);
        }

        $order = $this->orderService->cancel($order);

        return $this->success(new OrderResource($order), 'Order cancelled successfully.');
    }

    public function invoice(Request $request, string $orderNumber): Response
    {
        $order = $this->orderRepository->findByOrderNumber($orderNumber);

        abort_if(! $order || $order->user_id !== $request->user()->id, 404, 'Order not found.');

        $pdf = Pdf::loadView('invoices.order', ['order' => $order]);

        return $pdf->download("invoice-{$order->order_number}.pdf");
    }
}
