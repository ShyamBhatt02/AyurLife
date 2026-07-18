<?php

namespace App\Repositories;

use App\Models\Order;

class OrderRepository extends BaseRepository
{
    public function __construct(Order $model)
    {
        parent::__construct($model);
    }

    public function forUser(int $userId, int $perPage = 15)
    {
        return $this->model->with('items')->where('user_id', $userId)->latest()->paginate($perPage);
    }

    public function findByOrderNumber(string $orderNumber): ?Order
    {
        return $this->model->with(['items', 'user'])->where('order_number', $orderNumber)->first();
    }
}
