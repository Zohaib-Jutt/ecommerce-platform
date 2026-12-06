@extends('frontend.layouts.app')

@section('title', 'BN Traders - Cart')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/cart.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/cart_responsive.css') }}">
@endpush

@section('content')

<!-- Home -->

	<div class="home">
		<div class="home_background parallax-window" data-parallax="scroll" data-image-src="{{ !empty($globalPageBanner) ? asset('storage/' . $globalPageBanner) : 'https://images.squarespace-cdn.com/content/v1/6625f67ebe7224346f866777/1716449539394-2613MIYY67G0IX021FN0/image-asset.jpeg' }}" data-speed="0.8"></div>
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="home_container">
						<div class="home_content">
							<div class="home_title">Shopping Cart</div>
							<div class="breadcrumbs">
								<ul>
									<li><a href="{{ route('home') }}">Home</a></li>
									<li>Shopping Cart</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Cart -->

	<div class="cart_container">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="cart_title">your shopping cart</div>
				</div>
			</div>
			<div class="row">
				<div class="col">
					<div class="cart_bar d-flex flex-row align-items-center justify-content-start">
						<div class="cart_bar_title_name">Product</div>
						<div class="cart_bar_title_content ml-auto">
							<div class="cart_bar_title_content_inner d-flex flex-row align-items-center justify-content-end">
								<div class="cart_bar_title_price">Price</div>
								<div class="cart_bar_title_quantity">Quantity</div>
								<div class="cart_bar_title_total">Total</div>
								<div class="cart_bar_title_button"></div>
							</div>
						</div>
					</div>
				</div>
			</div>
			<div class="row" id="cart-wrapper">
				<div class="col">
					<div class="cart_products">
                        @if(session('cart') && count(session('cart')) > 0)
						<ul>
                            @php $subtotal = 0; @endphp
                            @foreach(session('cart') as $key => $item)
                                @php $itemTotal = $item['price'] * $item['quantity']; $subtotal += $itemTotal; @endphp
                                <li class="cart_product d-flex flex-md-row flex-column align-items-md-center align-items-start justify-content-start" id="cart_row_{{ $key }}">
                                    <!-- Product Image -->
                                    <div class="cart_product_image"><img src="{{ $item['image'] }}" alt="" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;"></div>
                                    <!-- Product Name -->
                                    <div class="cart_product_name">
                                        <a href="{{ route('product', $item['slug']) }}">{{ $item['name'] }}</a>
                                        @if(!empty($item['size']))
                                            <br><small style="color:#a58e7b;">Size: {{ $item['size'] }}</small>
                                        @endif
                                        @if(!empty($item['color']))
                                            <br><small style="color:#a58e7b;">Color: {{ $item['color'] }}</small>
                                        @endif
                                    </div>
                                    <div class="cart_product_info ml-auto">
                                        <div class="cart_product_info_inner d-flex flex-row align-items-center justify-content-md-end justify-content-start">
                                            <!-- Product Price -->
                                            <div class="cart_product_price">
                                                PKR {{ number_format($item['price'], 2) }}
                                                @if(!empty($item['is_on_sale']) && !empty($item['sale_percentage']))
                                                    <br><del style="color: #999; font-size: 0.85em;">PKR {{ number_format($item['original_price'], 2) }}</del>
                                                    <span style="color: #ff4d4d; font-size: 0.8em; font-weight: bold;">-{{ $item['sale_percentage'] }}%</span>
                                                @endif
                                            </div>
                                            <!-- Product Quantity -->
                                            <div class="product_quantity_container">
                                                <div class="product_quantity clearfix" style="border:1px solid #ddd; padding: 5px 10px; border-radius:3px;">
                                                    <span style="font-size: 16px; font-weight:600;">{{ $item['quantity'] }}</span>
                                                </div>
                                            </div>
                                            <!-- Products Total Price -->
                                            <div class="cart_product_total">PKR {{ number_format($itemTotal, 2) }}</div>
                                            <!-- Product Cart Trash Button -->
                                            <div class="cart_product_button">
                                                <button class="cart_product_remove remove-from-cart" data-key="{{ $key }}"><img src="{{ asset('frontend/images/trash.png') }}" alt="Remove"></button>
                                            </div>
                                        </div>
                                    </div>
                                </li>
                            @endforeach
						</ul>
                        @else
                            <div class="alert alert-info mt-4 text-center">
                                Your cart is completely empty. <a href="{{ route('categories') }}" style="color: #a58e7b; font-weight:bold;">Start shopping!</a>
                            </div>
                        @endif
					</div>
				</div>
			</div>

			<div class="row cart_extra" id="cart-summary" style="{{ (session('cart') && count(session('cart')) > 0) ? '' : 'display:none;' }}">
				<!-- Cart Total -->
				<div class="col-lg-5 offset-lg-7">
					<div class="cart_total">
						<div class="cart_title">cart total</div>
						<ul>
							<li class="d-flex flex-row align-items-center justify-content-start">
								<div class="cart_total_title">Subtotal</div>
								<div class="cart_total_price ml-auto" id="cart_subtotal">PKR {{ isset($subtotal) ? number_format($subtotal, 2) : '0.00' }}</div>
							</li>
							<li class="d-flex flex-row align-items-center justify-content-start">
								<div class="cart_total_title">Shipping</div>
								<div class="cart_total_price ml-auto">PKR {{ number_format($shippingCharge, 2) }}</div>
							</li>
							<li class="d-flex flex-row align-items-center justify-content-start">
								<div class="cart_total_title">Total</div>
								<div class="cart_total_price ml-auto" id="cart_total">PKR {{ isset($subtotal) ? number_format($subtotal + $shippingCharge, 2) : '0.00' }}</div>
							</li>
						</ul>
						<button class="cart_total_button mb-3" onclick="window.location='{{ route('checkout') }}'">proceed to checkout</button>
						<button class="button_update cart_button_2 w-100" style="background: transparent; border: 2px solid #ccc; color: #1a1a1a; height: 55px; font-weight: 600; text-transform: uppercase; cursor: pointer;" onclick="window.location='{{ route('categories') }}'" onmouseover="this.style.background='#ccc'" onmouseout="this.style.background='transparent'">continue shopping</button>
					</div>
				</div>
			</div>
		</div>
	</div>

@endsection

@push('scripts')
    <script src="{{ asset('frontend/js/cart_custom.js') }}"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const removeBtns = document.querySelectorAll('.remove-from-cart');
            removeBtns.forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.preventDefault();
                    if(!confirm('Remove this item?')) return;

                    const key = this.getAttribute('data-key');
                    const row = document.getElementById('cart_row_' + key);

                    fetch('{{ route("cart.remove") }}', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': '{{ csrf_token() }}'
                        },
                        body: JSON.stringify({ key: key })
                    })
                    .then(response => response.json())
                    .then(data => {
                        if(data.success) {
                            // Update header cart count
                            const cartCountEl = document.getElementById('cart-count');
                            if(cartCountEl) cartCountEl.textContent = data.cartCount;

                            // Reload page to recalculate totals, or we could do it purely in JS
                            window.location.reload();
                        }
                    });
                });
            });
        });
    </script>
@endpush
