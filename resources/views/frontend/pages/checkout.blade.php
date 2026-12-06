@extends('frontend.layouts.app')

@section('title', 'BN Traders - Checkout')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/checkout.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/checkout_responsive.css') }}">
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
							<div class="home_title">Checkout</div>
							<div class="breadcrumbs">
								<ul>
									<li><a href="{{ route('home') }}">Home</a></li>
									<li><a href="{{ route('home') }}">Shopping Cart</a></li>
									<li>Shopping Cart</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Checkout -->

	<div class="checkout">
		<div class="container">
			<form action="{{ route('checkout.store') }}" method="POST" id="checkout_form">
                @csrf
                <div class="row">

				<!-- Billing Details -->
				<div class="col-lg-6">
					<div class="billing">
						<div class="checkout_title">billing details</div>
                        @if ($errors->any())
                            <div class="alert alert-danger" style="margin-top:20px;">
                                <ul style="margin-bottom:0; padding-left:20px;">
                                    @foreach ($errors->all() as $error)
                                        <li>{{ $error }}</li>
                                    @endforeach
                                </ul>
                            </div>
                        @endif
						<div class="checkout_form_container">
								<div class="d-flex flex-lg-row flex-column align-items-start justify-content-between">
									<input type="text" name="first_name" class="checkout_input checkout_input_50" placeholder="First Name" required="required" value="{{ old('first_name') }}">
									<input type="text" name="last_name" class="checkout_input checkout_input_50" placeholder="Last Name" required="required" value="{{ old('last_name') }}">
								</div>
								<input type="email" name="email" class="checkout_input" placeholder="E-mail" required="required" value="{{ old('email') }}">
								<select name="country" id="country" class="country_select checkout_input">
									<option value="Pakistan" selected>Pakistan</option>
								</select>
								<input type="text" name="address" class="checkout_input" placeholder="Address" required="required" value="{{ old('address') }}">
								<input type="text" name="town" class="checkout_input" placeholder="Town / City" required="required" value="{{ old('town') }}">
								<div class="d-flex flex-lg-row flex-column align-items-start justify-content-between">
									<input type="text" name="zip_code" class="checkout_input checkout_input_50" placeholder="Zipcode" required="required" value="{{ old('zip_code') }}">
									<input type="text" name="phone" class="checkout_input checkout_input_50" placeholder="Phone No" required="required" value="{{ old('phone') }}">
								</div>
								<textarea name="comment" id="checkout_comment" class="checkout_comment" placeholder="Leave a comment about your order">{{ old('comment') }}</textarea>
								<div class="billing_options">
									<div class="billing_shipping">
										<input type="checkbox" id="checkbox_shipping" name="is_shipping_different" value="1" class="regular_checkbox checkbox_shipping" {{ old('is_shipping_different') ? 'checked' : '' }}>
										<label for="checkbox_shipping"><img src="{{ asset('frontend/images/checked.png') }}" alt=""></label>
										<span>Ship to a different address</span>
									</div>
								</div>

                                <!-- Shipping Details (Hidden by default) -->
                                <div id="shipping_details_block" style="display: {{ old('is_shipping_different') ? 'block' : 'none' }}; margin-top: 30px;">
                                    <div class="checkout_title">shipping details</div>
                                    <div class="d-flex flex-lg-row flex-column align-items-start justify-content-between mt-4">
                                        <input type="text" name="shipping_first_name" class="checkout_input checkout_input_50 shipping_input" placeholder="First Name" value="{{ old('shipping_first_name') }}">
                                        <input type="text" name="shipping_last_name" class="checkout_input checkout_input_50 shipping_input" placeholder="Last Name" value="{{ old('shipping_last_name') }}">
                                    </div>
                                    <input type="text" name="shipping_address" class="checkout_input shipping_input" placeholder="Address" value="{{ old('shipping_address') }}">
                                    <input type="text" name="shipping_town" class="checkout_input shipping_input" placeholder="Town / City" value="{{ old('shipping_town') }}">
                                    <div class="d-flex flex-lg-row flex-column align-items-start justify-content-between">
                                        <input type="text" name="shipping_zip_code" class="checkout_input checkout_input_50 shipping_input" placeholder="Zipcode" value="{{ old('shipping_zip_code') }}">
                                        <input type="text" name="shipping_phone" class="checkout_input checkout_input_50 shipping_input" placeholder="Phone No" value="{{ old('shipping_phone') }}">
                                    </div>
                                </div>
							</form>
						</div>
					</div>
				</div>

				<!-- Cart Details -->
				<div class="col-lg-6">
					<div class="cart_details">
						<div class="checkout_title">cart total</div>
						<div class="cart_total">
							<ul>
								<li class="d-flex flex-row align-items-center justify-content-start">
									<div class="cart_total_title">Product</div>
									<div class="cart_total_price ml-auto">Total</div>
								</li>
                                @php $subtotal = 0; @endphp
                                @if(session('cart'))
                                    @foreach(session('cart') as $item)
                                        @php 
                                            $itemTotal = $item['price'] * $item['quantity'];
                                            $subtotal += $itemTotal;
                                        @endphp
                                        <li class="d-flex flex-row align-items-center justify-content-start">
                                            <div class="cart_total_title">
                                                {{ $item['name'] }} x{{ $item['quantity'] }} {!! $item['size'] ? '<small>('.$item['size'].')</small>' : '' !!}
                                                @if(!empty($item['is_on_sale']) && !empty($item['sale_percentage']))
                                                    <br><small style="color: #ff4d4d; font-weight: bold;">-{{ $item['sale_percentage'] }}% OFF</small>
                                                    <small><del style="color: #999;">PKR {{ number_format($item['original_price'], 2) }}</del></small>
                                                @endif
                                            </div>
                                            <div class="cart_total_price ml-auto">PKR {{ number_format($itemTotal, 2) }}</div>
                                        </li>
                                    @endforeach
                                @endif
								<li class="d-flex flex-row align-items-center justify-content-start">
									<div class="cart_total_title">Subtotal</div>
									<div class="cart_total_price ml-auto">PKR {{ number_format($subtotal, 2) }}</div>
								</li>
								<li class="d-flex flex-row align-items-center justify-content-start">
									<div class="cart_total_title">Shipping</div>
									<div class="cart_total_price ml-auto">PKR {{ number_format($shippingCharge, 2) }}</div>
								</li>
								<li class="d-flex flex-row align-items-start justify-content-start total_row">
									<div class="cart_total_title">Total</div>
									<div class="cart_total_price ml-auto">PKR {{ number_format($subtotal + $shippingCharge, 2) }}</div>
								</li>
							</ul>
						</div>
						<div class="payment_options">
							<div>
								<input type="radio" id="radio_payment_1" name="payment_method" value="cod" class="regular_radio" checked>
								<label for="radio_payment_1">Cash on Delivery</label>
							</div>
							<button type="submit" class="cart_total_button" {{ !session('cart') || count(session('cart')) == 0 ? 'disabled style="background:#999;"' : '' }}>place order</button>
						</div>
					</div>
				</div>

                </div>
            </form>
		</div>
	</div>

@endsection

@push('scripts')
    <script src="{{ asset('frontend/js/checkout_custom.js') }}"></script>
    <script>
        document.addEventListener('DOMContentLoaded', function() {
            const form = document.getElementById('checkout_form');
            const submitBtn = form.querySelector('button[type="submit"]');
            
            // Toggle Shipping Fields
            const checkboxShipping = document.getElementById('checkbox_shipping');
            const shippingDetailsBlock = document.getElementById('shipping_details_block');
            const shippingInputs = document.querySelectorAll('.shipping_input');

            function toggleShippingFields() {
                if (checkboxShipping.checked) {
                    shippingDetailsBlock.style.display = 'block';
                    shippingInputs.forEach(input => input.setAttribute('required', 'required'));
                } else {
                    shippingDetailsBlock.style.display = 'none';
                    shippingInputs.forEach(input => {
                        input.removeAttribute('required');
                        input.style.borderColor = '';
                        const nextSibling = input.nextElementSibling;
                        if (nextSibling && nextSibling.classList.contains('validation-error')) {
                            nextSibling.remove();
                        }
                    });
                }
            }

            checkboxShipping.addEventListener('change', toggleShippingFields);
            toggleShippingFields(); // Run on load

            // Disable only if cart is truly empty (handled by PHP rendering the style normally, but we ensure it here)
            const isCartEmpty = {{ session('cart') && count(session('cart')) > 0 ? 'false' : 'true' }};
            if (isCartEmpty) {
                submitBtn.disabled = true;
                submitBtn.style.background = '#999';
                return;
            }

            form.addEventListener('submit', function(e) {
                let isValid = true;
                const activeRequiredInputs = form.querySelectorAll('input[required]');

                // Clear previous errors
                form.querySelectorAll('.validation-error').forEach(el => el.remove());
                activeRequiredInputs.forEach(input => {
                    input.style.borderColor = '';
                });

                activeRequiredInputs.forEach(input => {
                    if (input.value.trim() === '') {
                        isValid = false;
                        
                        // Highlight border
                        input.style.borderColor = 'red';
                        
                        // Add error message
                        const errorMsg = document.createElement('small');
                        errorMsg.className = 'validation-error text-danger';
                        errorMsg.innerText = 'Please fill this field';
                        errorMsg.style.display = 'block';
                        errorMsg.style.marginTop = '5px';
                        errorMsg.style.marginBottom = '15px';
                        
                        // To prevent breaking flexbox, if input has checkout_input_50, we wrap it
                        if (input.classList.contains('checkout_input_50')) {
                            input.style.marginBottom = '0';
                            const wrapper = document.createElement('div');
                            wrapper.className = 'w-100';
                            input.parentNode.insertBefore(wrapper, input);
                            wrapper.appendChild(input);
                            wrapper.appendChild(errorMsg);
                        } else {
                            input.style.marginBottom = '0';
                            input.parentNode.insertBefore(errorMsg, input.nextSibling);
                        }
                    }
                });

                if (!isValid) {
                    e.preventDefault(); // Stop form submission
                    
                    // Scroll to the first error
                    const firstError = form.querySelector('.validation-error');
                    if (firstError) {
                        firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }
            });

            // Clear error on typing
            form.addEventListener('input', function(e) {
                if (e.target.tagName.toLowerCase() === 'input') {
                    if (e.target.value.trim() !== '') {
                        e.target.style.borderColor = '';
                        e.target.style.marginBottom = '';
                        const nextSibling = e.target.nextElementSibling;
                        if (nextSibling && nextSibling.classList.contains('validation-error')) {
                            nextSibling.remove();
                        }
                    }
                }
            });
        });
    </script>
@endpush
