@php
    $statusColors = [
        'pending' => '#f0ad4e',
        'processing' => '#0275d8',
        'completed' => '#5cb85c',
        'cancelled' => '#d9534f',
    ];
    $statusColor = $statusColors[$order->order_status] ?? '#333333';
@endphp
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Order Update</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f6f6f6; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 5px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333333; text-align: center;">Order Status Update</h2>
        <p style="color: #555555; font-size: 16px;">Hello <strong>{{ $order->first_name }} {{ $order->last_name }}</strong>,</p>
        <p style="color: #555555; font-size: 16px;">The status of your order <strong>#{{ $order->order_number }}</strong> has been updated to:</p>
        
        <div style="text-align: center; margin: 30px 0;">
            <span style="display: inline-block; padding: 10px 20px; background-color: {{ $statusColor }}; color: white; font-size: 20px; font-weight: bold; border-radius: 5px; text-transform: uppercase; letter-spacing: 1px;">
                {{ $order->order_status }}
            </span>
        </div>

        @if($order->order_status == 'completed')
            <p style="color: #555555; font-size: 16px; text-align: center;">Your order has been fulfilled and is on its way!</p>
        @elseif($order->order_status == 'cancelled')
            <p style="color: #555555; font-size: 16px; text-align: center;">We're sorry, but your order has been cancelled. If you have any questions, please contact us.</p>
        @else
            <p style="color: #555555; font-size: 16px; text-align: center;">We are currently working on your order and will notify you when it ships.</p>
        @endif

        <h3 style="color: #333333; border-bottom: 2px solid #eee; padding-bottom: 5px; margin-top: 30px;">Order Summary</h3>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
                <tr>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: left; color: #555;">Product</th>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: center; color: #555;">Qty</th>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; color: #555;">Price</th>
                </tr>
            </thead>
            <tbody>
                @if($order->items)
                    @foreach($order->items as $item)
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid #eee; color: #333;">
                            <strong>{{ $item->product_name }}</strong>
                            @if($item->size || $item->color)
                                <div style="font-size: 13px; color: #777;">
                                    @if($item->size) Size: {{ $item->size }} @endif
                                    @if($item->size && $item->color) | @endif
                                    @if($item->color) Color: {{ $item->color }} @endif
                                </div>
                            @endif
                        </td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center; color: #333;">{{ $item->quantity }}</td>
                        <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; color: #333;">
                            PKR {{ number_format($item->price, 2) }}
                            @if($item->discount_percentage)
                                <br><del style="color: #999; font-size: 12px;">PKR {{ number_format($item->original_price, 2) }}</del>
                                <span style="color: #ff4d4d; font-size: 11px; font-weight: bold;">-{{ $item->discount_percentage }}%</span>
                            @endif
                        </td>
                    </tr>
                    @endforeach
                @endif
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold; color: #000; font-size: 16px;">Total</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #000; font-size: 16px;">PKR {{ number_format($order->total, 2) }}</td>
                </tr>
            </tfoot>
        </table>

        <p style="color: #555555; font-size: 16px; text-align: center; margin-top: 30px;">
            If you have any questions, please reply to this email or contact us at <a href="mailto:{{ env('MAIL_FROM_ADDRESS') }}" style="color: #007bff; text-decoration: none;">{{ env('MAIL_FROM_ADDRESS') }}</a>.
        </p>
    </div>
    <div style="text-align: center; margin-top: 20px; color: #999999; font-size: 12px;">
        &copy; {{ date('Y') }} {{ config('app.name', 'BN Traders') }}. All rights reserved.
    </div>
</body>
</html>
