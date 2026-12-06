<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Order Confirmation</title>
</head>
<body style="font-family: Arial, sans-serif; background-color: #f6f6f6; margin: 0; padding: 20px;">
    <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; padding: 20px; border-radius: 5px; box-shadow: 0 2px 5px rgba(0,0,0,0.1);">
        <h2 style="color: #333333; text-align: center;">Order Confirmation</h2>
        <p style="color: #555555; font-size: 16px;">Hello <strong>{{ $order->first_name }} {{ $order->last_name }}</strong>,</p>
        <p style="color: #555555; font-size: 16px;">Thank you for your order! We have received your order <strong>#{{ $order->order_number }}</strong> and it is now being processed.</p>

        <h3 style="color: #333333; border-bottom: 2px solid #eee; padding-bottom: 5px;">Order Summary</h3>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <thead>
                <tr>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: left; color: #555;">Product</th>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: center; color: #555;">Qty</th>
                    <th style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; color: #555;">Price</th>
                </tr>
            </thead>
            <tbody>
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
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold; color: #555;">Subtotal</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #333;">PKR {{ number_format($order->subtotal, 2) }}</td>
                </tr>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold; color: #555;">Shipping</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #333;">PKR {{ number_format($order->shipping, 2) }}</td>
                </tr>
                <tr>
                    <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold; color: #000; font-size: 18px;">Total</td>
                    <td style="padding: 10px; text-align: right; font-weight: bold; color: #000; font-size: 18px;">PKR {{ number_format($order->total, 2) }}</td>
                </tr>
            </tfoot>
        </table>

        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
            <tr>
                <td style="width: 50%; vertical-align: top; padding-right: 10px;">
                    <h4 style="color: #333; margin-bottom: 5px;">Billing Address</h4>
                    <p style="color: #555; margin: 0; font-size: 14px; line-height: 1.5;">
                        {{ $order->first_name }} {{ $order->last_name }}<br>
                        {{ $order->address }}<br>
                        {{ $order->town }}, {{ $order->zip_code }}<br>
                        {{ $order->country }}<br>
                        Phone: {{ $order->phone }}
                    </p>
                </td>
                <td style="width: 50%; vertical-align: top; padding-left: 10px;">
                    <h4 style="color: #333; margin-bottom: 5px;">Shipping Address</h4>
                    <p style="color: #555; margin: 0; font-size: 14px; line-height: 1.5;">
                        @if($order->is_shipping_different)
                            {{ $order->shipping_first_name }} {{ $order->shipping_last_name }}<br>
                            {{ $order->shipping_address }}<br>
                            {{ $order->shipping_town }}, {{ $order->shipping_zip_code }}<br>
                            Phone: {{ $order->shipping_phone }}
                        @else
                            <em>Same as billing address</em>
                        @endif
                    </p>
                </td>
            </tr>
        </table>

        @if($order->comment)
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 20px;">
                <h4 style="color: #333; margin-top: 0; margin-bottom: 5px;">Order Notes</h4>
                <p style="color: #555; margin: 0; font-size: 14px;">{{ $order->comment }}</p>
            </div>
        @endif

        <p style="color: #555555; font-size: 16px; text-align: center; margin-top: 30px;">
            If you have any questions about your order, please reply to this email or contact us.
        </p>
    </div>
    <div style="text-align: center; margin-top: 20px; color: #999999; font-size: 12px;">
        &copy; {{ date('Y') }} {{ config('app.name', 'BN Traders') }}. All rights reserved.
    </div>
</body>
</html>
