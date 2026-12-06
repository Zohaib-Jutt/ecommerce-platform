<?php

namespace App\Exports;

use App\Models\Order;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\Exportable;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;

class OrdersExport implements FromQuery, WithHeadings, WithMapping
{
    use Exportable;

    protected $startDate;
    protected $endDate;

    public function __construct($startDate = null, $endDate = null)
    {
        $this->startDate = $startDate;
        $this->endDate = $endDate;
    }

    public function query()
    {
        $query = Order::query()->with('items');

        if ($this->startDate) {
            $query->whereDate('created_at', '>=', $this->startDate);
        }

        if ($this->endDate) {
            $query->whereDate('created_at', '<=', $this->endDate);
        }

        return $query->latest();
    }

    public function headings(): array
    {
        return [
            'Order Number',
            'Date',
            'Customer Name',
            'Email',
            'Phone',
            'Billing Address',
            'Shipping Address',
            'Order Items',
            'Subtotal (PKR)',
            'Shipping (PKR)',
            'Grand Total (PKR)',
            'Status',
            'Payment Method',
        ];
    }

    public function map($order): array
    {
        $billingAddress = implode(', ', array_filter([
            $order->address,
            $order->town,
            $order->zip_code,
            $order->country
        ]));

        $shippingAddress = $order->is_shipping_different ? implode(', ', array_filter([
            $order->shipping_address,
            $order->shipping_town,
            $order->shipping_zip_code,
            $order->country
        ])) : 'Same as Billing';

        $itemsString = $order->items->map(function ($item) {
            $details = [];
            if ($item->size) $details[] = 'Size: ' . $item->size;
            if ($item->color) $details[] = 'Color: ' . $item->color;
            $detailsStr = !empty($details) ? ' (' . implode(', ', $details) . ')' : '';
            return $item->product_name . ' x' . $item->quantity . $detailsStr;
        })->implode(' | ');

        return [
            $order->order_number,
            $order->created_at->format('Y-m-d H:i'),
            $order->first_name . ' ' . $order->last_name,
            $order->email,
            $order->phone,
            $billingAddress,
            $shippingAddress,
            $itemsString,
            $order->subtotal,
            $order->shipping,
            $order->total,
            ucfirst($order->order_status),
            strtoupper($order->payment_method),
        ];
    }
}
