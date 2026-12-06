@extends('backend.layouts.app')

@section('content')
<div class="page-header d-flex justify-content-between align-items-center">
    <div>
        <h3 class="fw-bold mb-3">Order Details</h3>
        <ul class="breadcrumbs mb-3">
            <li class="nav-home">
                <a href="{{ route('admin.dashboard') }}">
                    <i class="icon-home"></i>
                </a>
            </li>
            <li class="separator">
                <i class="icon-arrow-right"></i>
            </li>
            <li class="nav-item">
                <a href="{{ route('admin.orders.index') }}">Orders</a>
            </li>
            <li class="separator">
                <i class="icon-arrow-right"></i>
            </li>
            <li class="nav-item">
                <a href="#">{{ $order->order_number }}</a>
            </li>
        </ul>
    </div>
    <div>
        <a href="{{ route('admin.orders.receipt', $order->id) }}" class="btn btn-secondary">
            <i class="fas fa-print"></i> Print Receipt
        </a>
    </div>
</div>

<div class="row">
    <!-- Customer Info -->
    <div class="col-md-4">
        <div class="card">
            <div class="card-header">
                <h4 class="card-title">Customer / Billing</h4>
            </div>
            <div class="card-body">
                <p><strong>Name:</strong> {{ $order->first_name }} {{ $order->last_name }}</p>
                <p><strong>Email:</strong> {{ $order->email }}</p>
                <p><strong>Phone:</strong> {{ $order->phone }}</p>
                <hr>
                <p><strong>Billing Address:</strong><br>
                    {{ $order->address }}<br>
                    {{ $order->town }}, {{ $order->zip_code }}<br>
                    {{ $order->country }}
                </p>
            </div>
        </div>

        @if($order->is_shipping_different)
        <div class="card">
            <div class="card-header">
                <h4 class="card-title">Shipping Address</h4>
            </div>
            <div class="card-body">
                <p><strong>Name:</strong> {{ $order->shipping_first_name }} {{ $order->shipping_last_name }}</p>
                <p><strong>Phone:</strong> {{ $order->shipping_phone }}</p>
                <hr>
                <p><strong>Address:</strong><br>
                    {{ $order->shipping_address }}<br>
                    {{ $order->shipping_town }}, {{ $order->shipping_zip_code }}<br>
                    {{ $order->country }}
                </p>
            </div>
        </div>
        @endif
        
        <div class="card">
            <div class="card-header">
                <h4 class="card-title">Update Status</h4>
            </div>
            <div class="card-body">
                <form action="{{ route('admin.orders.updateStatus', $order->id) }}" method="POST">
                    @csrf
                    <div class="form-group p-0 mb-3">
                        <label>Order Status</label>
                        <select name="order_status" class="form-select">
                            <option value="pending" {{ $order->order_status == 'pending' ? 'selected' : '' }}>Pending</option>
                            <option value="processing" {{ $order->order_status == 'processing' ? 'selected' : '' }}>Processing</option>
                            <option value="completed" {{ $order->order_status == 'completed' ? 'selected' : '' }}>Completed</option>
                            <option value="cancelled" {{ $order->order_status == 'cancelled' ? 'selected' : '' }}>Cancelled</option>
                        </select>
                    </div>
                    <button type="submit" class="btn btn-primary w-100">Update Status</button>
                </form>
            </div>
        </div>
    </div>

    <!-- Order Items -->
    <div class="col-md-8">
        <div class="card">
            <div class="card-header">
                <h4 class="card-title">Order Items ({{ $order->order_number }})</h4>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>Product Name</th>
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
                                        <span class="badge" style="background-color: #ff4d4d; color: white; font-size: 0.75em; padding: 2px 6px; border-radius: 3px;">-{{ $item->discount_percentage }}%</span>
                                    @endif
                                </td>
                                <td>{{ $item->quantity }}</td>
                                <td>PKR {{ number_format($item->price * $item->quantity, 2) }}</td>
                            </tr>
                            @endforeach
                        </tbody>
                        <tfoot>
                            <tr>
                                <th colspan="5" class="text-end">Subtotal:</th>
                                <th>PKR {{ number_format($order->subtotal, 2) }}</th>
                            </tr>
                            <tr>
                                <th colspan="5" class="text-end">Shipping:</th>
                                <th>PKR {{ number_format($order->shipping, 2) }}</th>
                            </tr>
                            <tr>
                                <th colspan="5" class="text-end">Grand Total:</th>
                                <th>PKR {{ number_format($order->total, 2) }}</th>
                            </tr>
                        </tfoot>
                    </table>
                </div>
                
                @if($order->comment)
                <div class="mt-4">
                    <h5>Order Notes:</h5>
                    <div class="p-3 bg-light rounded">
                        {{ $order->comment }}
                    </div>
                </div>
                @endif
                
            </div>
        </div>
    </div>
</div>
@endsection
