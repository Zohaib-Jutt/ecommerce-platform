<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Receipt - {{ $order->order_number }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 14px; color: #333; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
        .logo { max-width: 150px; margin-bottom: 10px; }
        .order-info { margin-bottom: 30px; width: 100%; table-layout: fixed; word-wrap: break-word; overflow-wrap: break-word; }
        .order-info td { vertical-align: top; padding-right: 20px; }
        .order-info td:last-child { padding-right: 0; }
        table.items { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
        table.items th, table.items td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        table.items th { background-color: #f8f9fa; font-weight: bold; }
        .totals { width: 40%; float: right; border-collapse: collapse; }
        .totals td { padding: 8px; }
        .totals td:first-child { text-align: right; font-weight: bold; }
        .totals td:last-child { text-align: right; }
        .totals-row.grand-total { font-size: 16px; border-top: 2px solid #333; font-weight: bold; }
        .clearfix::after { content: ""; clear: both; display: table; }
    </style>
</head>
<body>
    <div class="header">
        @php
            $logoPath = public_path('frontend/images/bn-logo.png');
            if(file_exists($logoPath)) {
                $logoData = base64_encode(file_get_contents($logoPath));
                $logoSrc = 'data:image/png;base64,'.$logoData;
            } else {
                $logoSrc = '';
            }
        @endphp
        @if($logoSrc)
            <img src="{{ $logoSrc }}" class="logo" alt="BN Traders Logo">
        @else
            <h1>BN Traders</h1>
        @endif
        <h2>ORDER RECEIPT</h2>
        <p><strong>Order #:</strong> {{ $order->order_number }} &nbsp;|&nbsp; <strong>Date:</strong> {{ $order->created_at->format('M d, Y') }}</p>
    </div>

    <table class="order-info">
        <tr>
            <td width="{{ $order->is_shipping_different ? '33%' : '50%' }}">
                <strong>Customer Details:</strong><br>
                {{ $order->first_name }} {{ $order->last_name }}<br>
                Email: {{ $order->email }}<br>
                Phone: {{ $order->phone }}
            </td>
            <td width="{{ $order->is_shipping_different ? '33%' : '50%' }}">
                <strong>Billing Address:</strong><br>
                {{ $order->address }}<br>
                {{ $order->town }}, {{ $order->zip_code }}<br>
                {{ $order->country }}
            </td>
            @if($order->is_shipping_different)
            <td width="34%">
                <strong>Shipping Address:</strong><br>
                {{ $order->shipping_first_name }} {{ $order->shipping_last_name }}<br>
                {{ $order->shipping_address }}<br>
                {{ $order->shipping_town }}, {{ $order->shipping_zip_code }}<br>
                {{ $order->country }}<br>
                Phone: {{ $order->shipping_phone }}
            </td>
            @endif
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>Product</th>
                <th>Size</th>
                <th>Color</th>
                <th>Price</th>
                <th>Qty</th>
                <th>Total</th>
            </tr>
        </thead>
        <tbody>
            @foreach($order->items as $item)
            <tr>
                <td>{{ $item->product_name }}</td>
                <td>{{ $item->size ?? '-' }}</td>
                <td>{{ $item->color ?? '-' }}</td>
                <td>
                    PKR {{ number_format($item->price, 2) }}
                    @if($item->discount_percentage)
                        <br><del style="color: #999; font-size: 0.85em;">PKR {{ number_format($item->original_price, 2) }}</del>
                        <span style="color: #ff4d4d; font-size: 0.8em; font-weight: bold;">-{{ $item->discount_percentage }}%</span>
                    @endif
                </td>
                <td>{{ $item->quantity }}</td>
                <td>PKR {{ number_format($item->price * $item->quantity, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>

    <div class="clearfix">
        <table class="totals">
            <tr>
                <td>Subtotal:</td>
                <td>PKR {{ number_format($order->subtotal, 2) }}</td>
            </tr>
            <tr>
                <td>Shipping:</td>
                <td>PKR {{ number_format($order->shipping, 2) }}</td>
            </tr>
            <tr class="totals-row grand-total">
                <td>Grand Total:</td>
                <td>PKR {{ number_format($order->total, 2) }}</td>
            </tr>
        </table>
    </div>

    <div style="margin-top: 50px; text-align: center; color: #777; font-size: 12px;">
        <p>Thank you for shopping with BN Traders!</p>
        <p>If you have any questions about this receipt, please contact us.</p>
    </div>
</body>
</html>
