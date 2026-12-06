@extends('frontend.layouts.app')

@section('title', $product->name . ' - BN Traders')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.css') }}">
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.theme.default.css') }}">
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/product.css') }}">
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/product_responsive.css') }}">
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
							<div class="home_title">{{ $product->name }}</div>
							<div class="breadcrumbs">
								<ul>
									<li><a href="{{ route('home') }}">Home</a></li>
									<li><a href="{{ route('categories') }}">Shop</a></li>
									@if($product->subcategory && $product->subcategory->category)
										<li><a href="{{ route('categories', ['category' => $product->subcategory->category->slug]) }}">{{ $product->subcategory->category->name }}</a></li>
										<li><a href="{{ route('categories', ['category' => $product->subcategory->slug]) }}">{{ $product->subcategory->name }}</a></li>
									@endif
									<li>{{ $product->name }}</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Product -->

	<div class="product">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="current_page">
						<ul>
							<li><a href="{{ route('categories') }}">Shop</a></li>
                            @if($product->subcategory && $product->subcategory->category)
                                <li><a href="{{ route('categories', ['category' => $product->subcategory->category->slug]) }}">{{ $product->subcategory->category->name }}</a></li>
                                <li><a href="{{ route('categories', ['category' => $product->subcategory->slug]) }}">{{ $product->subcategory->name }}</a></li>
                            @endif
                            <li>{{ $product->name }}</li>
						</ul>
					</div>
				</div>
			</div>
			<div class="row product_row">

				<!-- Product Image -->
				<div class="col-lg-5">
					<div class="product_image">
						<div class="product_image_large" style="position:relative;">
                            @if($product->is_on_sale)
                                <div style="position:absolute; top:15px; right:15px; background:#ff4d4d; color:white; padding:6px 15px; font-weight:bold; border-radius:3px; z-index:10; font-size:16px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                                    -{{ $product->sale_percentage }}% OFF
                                </div>
                            @endif
							@if($product->images->count() > 0)
								<img id="main_product_image" src="{{ asset('storage/' . $product->images->first()->image_path) }}" alt="" style="width: 100%; aspect-ratio: 3/4; object-fit: cover; object-position: top center; cursor: zoom-in; transition: opacity 0.3s ease;">
							@else
								<img id="main_product_image" src="{{ asset('frontend/images/product_image_1.jpg') }}" alt="" style="width: 100%; aspect-ratio: 3/4; object-fit: cover; object-position: top center; cursor: zoom-in; transition: opacity 0.3s ease;">
							@endif
						</div>
                        @if($product->images->count() > 3)
                            <div class="product_image_thumbnails owl-carousel owl-theme" style="margin-top: 28px;">
                                @foreach($product->images as $img)
                                <div class="item">
                                    <div class="product_image_thumbnail" style="background-image:url({{ asset('storage/' . $img->image_path) }}); width: 100%; padding-top: 100%; height: 0; margin-right: 0;" data-image="{{ asset('storage/' . $img->image_path) }}"></div>
                                </div>
                                @endforeach
                            </div>
                        @else
                            <div class="product_image_thumbnails d-flex flex-row align-items-start justify-content-start">
                                @foreach($product->images as $img)
                                <div class="product_image_thumbnail" style="background-image:url({{ asset('storage/' . $img->image_path) }})" data-image="{{ asset('storage/' . $img->image_path) }}"></div>
                                @endforeach
                            </div>
                        @endif
					</div>
				</div>

				<!-- Product Content -->
				<div class="col-lg-7">
					<div class="product_content">
						<div class="product_name">{{ $product->name }}</div>
						<div class="product_price">
                            @if($product->is_on_sale)
                                @php
                                    $salePrice = $product->price - ($product->price * ($product->sale_percentage / 100));
                                @endphp
                                PKR {{ number_format($salePrice, 2) }}
                                <del style="color: #999; font-size: 0.7em; margin-left: 10px;">PKR {{ number_format($product->price, 2) }}</del>
                            @else
                                PKR {{ number_format($product->price, 2) }}
                            @endif
						</div>
						@if($product->feedbacks->count() > 0)
                            @php
                                $avgRating = round($product->feedbacks->avg('rating'));
                            @endphp
                            <div class="rating rating_{{ $avgRating }}">
                                @for($i = 1; $i <= 5; $i++)
                                    @if($i <= $avgRating)
                                        <i class="fa fa-star" style="color: #FFD700;"></i>
                                    @else
                                        <i class="fa fa-star-o" style="color: #ccc;"></i>
                                    @endif
                                @endfor
                            </div>
                        @endif
						<!-- In Stock -->
						<div class="in_stock_container">
                            @if($product->in_stock)
							    <div class="in_stock in_stock_true"></div>
							    <span>in stock</span>
                            @else
                                <div class="in_stock in_stock_true" style="background-color: #ff4d4d;"></div>
                                <span style="color: #ff4d4d;">out of stock</span>
                            @endif
						</div>
						<div class="product_text">
							<p>{!! $product->description !!}</p>
						</div>
						<!-- Product Quantity -->
						<div class="product_quantity_container" style="display: flex; align-items: center; margin-bottom: 20px;">
							<span style="margin-right: 20px; font-weight: 500;">Quantity</span>
							<div class="product_quantity_modern" style="display: flex; align-items: center; border: 1px solid #ddd; border-radius: 4px; overflow: hidden; height: 40px;">
								<button id="qty_btn_dec" type="button" style="background: #f9f9f9; border: none; padding: 0 15px; height: 100%; font-size: 18px; cursor: pointer; color: #555; transition: background 0.2s; outline: none;" onmouseover="this.style.background='#eee'" onmouseout="this.style.background='#f9f9f9'">−</button>
								<input id="quantity_input_modern" type="number" min="1" value="1" style="width: 50px; text-align: center; border: none; border-left: 1px solid #ddd; border-right: 1px solid #ddd; padding: 0; margin: 0; font-size: 15px; font-weight: 500; height: 100%; outline: none; -moz-appearance: textfield;">
								<button id="qty_btn_inc" type="button" style="background: #f9f9f9; border: none; padding: 0 15px; height: 100%; font-size: 18px; cursor: pointer; color: #555; transition: background 0.2s; outline: none;" onmouseover="this.style.background='#eee'" onmouseout="this.style.background='#f9f9f9'">+</button>
							</div>
						</div>
                        <style>
                            /* Hide default number arrows */
                            input[type=number]::-webkit-inner-spin-button, 
                            input[type=number]::-webkit-outer-spin-button { 
                                -webkit-appearance: none; 
                                margin: 0; 
                            }
                        </style>
						@if($product->has_sizes)
						<!-- Product Size -->
						<div class="product_size_container">
							<span>Size</span>
							<div class="product_size">
								<ul class="d-flex flex-row align-items-start justify-content-start">
                                    @foreach($product->sizes as $index => $size)
									<li>
										<input type="radio" id="radio_{{ $index }}" name="product_radio" class="regular_radio radio_{{ $index }}" {{ $index == 0 ? 'checked' : '' }} value="{{ $size->size }}">
										<label for="radio_{{ $index }}" title="{{ $size->details }}">{{ $size->size }}</label>
									</li>
                                    @endforeach
								</ul>
							</div>
                            @php
                                $hasDetails = $product->sizes->contains(function($size) {
                                    return !empty($size->details);
                                });
                            @endphp
                            @if($hasDetails)
                            <div class="size_guide_table" style="margin-top: 25px; margin-bottom: 15px;">
                                <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
                                    <thead>
                                        <tr style="border-bottom: 2px solid #333;">
                                            <th style="padding: 8px 0; text-align: left; color: #111; width: 30%; font-weight: 600;">Size</th>
                                            <th style="padding: 8px 0; text-align: left; color: #111; font-weight: 600;">Measurements / Details</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        @foreach($product->sizes as $size)
                                            @if(!empty($size->details))
                                            <tr style="border-bottom: 1px solid #eee;">
                                                <td style="padding: 12px 0; font-weight: 600; color: #a58e7b;">{{ $size->size }}</td>
                                                <td style="padding: 12px 0; color: #555;">{{ $size->details }}</td>
                                            </tr>
                                            @endif
                                        @endforeach
                                    </tbody>
                                </table>
                            </div>
                            @endif
						</div>
                        @endif
						@if($product->has_colors)
						<!-- Product Color -->
						<div class="product_size_container" style="margin-top: 15px;">
							<span>Color</span>
							<div class="product_color">
								<ul class="d-flex flex-row align-items-start justify-content-start" style="gap: 10px; margin-top: 10px;">
                                    @foreach($product->colors as $index => $color)
									<li>
										<input type="radio" id="color_radio_{{ $index }}" name="product_color" class="regular_radio color_radio_{{ $index }}" {{ $index == 0 ? 'checked' : '' }} value="{{ $color->name }}" style="display:none;">
										<label for="color_radio_{{ $index }}" title="{{ $color->name }}" style="display:inline-block; width:30px; height:30px; border-radius:50%; background-color:{{ $color->color_code }}; cursor:pointer; border: 2px solid transparent; transition: all 0.2s;"></label>
									</li>
                                    @endforeach
								</ul>
							</div>
                            <style>
                                input[name="product_color"]:checked + label {
                                    border-color: #333 !important;
                                    transform: scale(1.1);
                                    box-shadow: 0 0 5px rgba(0,0,0,0.3);
                                }
                            </style>
						</div>
                        @endif
                        @if($product->in_stock)
                            <div class="button cart_button"><a href="#" id="add_to_cart_btn" data-id="{{ $product->id }}">add to cart</a></div>
                        @else
                            <div class="button cart_button" style="background: #999; pointer-events: none;"><a href="#" style="color: white;">out of stock</a></div>
                        @endif
                        
                        @php
                            $cart = session()->get('cart', []);
                            $isCartEmpty = count($cart) === 0;
                        @endphp
                        <div id="go_to_cart_container" style="display: {{ $isCartEmpty ? 'none' : 'block' }}; margin-top: 15px;">
                            <a href="{{ route('cart') }}" class="button cart_button" style="background: #333; color: white; display: inline-block; width: 100%; text-align: center; line-height: 52px; font-weight: 600; border-radius: 3px; transition: background 0.3s ease;" onmouseover="this.style.background='#111'" onmouseout="this.style.background='#333'">Go to Cart</a>
                        </div>
					</div>
				</div>
			</div>

			<!-- Reviews -->

			<div class="row">
				<div class="col">
					<div class="reviews">
						<div class="reviews_title">reviews</div>
						<div class="reviews_container">
							<ul>
                                @forelse($product->feedbacks as $feedback)
								<!-- Review -->
								<li class="review clearfix">
									<div class="review_image"><img src="{{ asset('frontend/images/default_avatar.png') }}" onerror="this.src='https://ui-avatars.com/api/?name=' + encodeURIComponent('{{ $feedback->name }}') + '&background=random'" alt="" style="border-radius: 50%; width: 100%; height: 100%; object-fit: cover;"></div>
									<div class="review_content">
										<div class="review_name"><a href="#">{{ $feedback->name }}</a></div>
										<div class="review_date">{{ $feedback->created_at->format('M d, Y') }}</div>
										<div class="rating rating_{{ $feedback->rating }} review_rating" data-rating="{{ $feedback->rating }}">
                                            @for($i = 1; $i <= 5; $i++)
                                                @if($i <= $feedback->rating)
                                                    <i class="fa fa-star" style="color: #FFD700;"></i>
                                                @else
                                                    <i class="fa fa-star-o" style="color: #ccc;"></i>
                                                @endif
                                            @endfor
										</div>
										<div class="review_text">
											<p>{{ $feedback->message }}</p>
										</div>
									</div>
								</li>
                                @empty
                                <li><p>No reviews yet. Be the first to review this product!</p></li>
                                @endforelse
							</ul>
						</div>
					</div>
				</div>
			</div>

			<!-- Leave a Review -->

			<div class="row">
				<div class="col">
					<div class="review_form_container">
						<div class="review_form_title">leave a review</div>
						<div class="review_form_content">
							<form action="{{ route('feedback.store', $product->id) }}" method="POST" id="review_form" class="review_form">
                                @csrf
                                @if(session('success'))
                                    <div class="alert alert-success">{{ session('success') }}</div>
                                @endif
                                @if($errors->any())
                                    <div class="alert alert-danger">{{ $errors->first() }}</div>
                                @endif
								<div class="d-flex flex-md-row flex-column align-items-start justify-content-between">
									<input type="text" name="name" class="review_form_input" placeholder="Name" required="required" style="width: 48%;">
									<input type="email" name="email" class="review_form_input" placeholder="E-mail" required="required" style="width: 48%;">
								</div>
                                <div class="mt-3 mb-3">
                                    <label style="display: block; margin-bottom: 10px;">Your Rating:</label>
                                    <div class="interactive-stars" style="font-size: 24px; cursor: pointer; color: #ccc;">
                                        <i class="fa fa-star-o" data-value="1"></i>
                                        <i class="fa fa-star-o" data-value="2"></i>
                                        <i class="fa fa-star-o" data-value="3"></i>
                                        <i class="fa fa-star-o" data-value="4"></i>
                                        <i class="fa fa-star-o" data-value="5"></i>
                                    </div>
                                    <input type="hidden" name="rating" id="rating_input" required>
                                </div>
								<textarea class="review_form_text" name="message" placeholder="Message" required></textarea>
								<button type="submit" class="review_form_button">leave a review</button>
							</form>
						</div>
					</div>
				</div>
			<!-- Related Products -->
            @if(isset($relatedProducts) && $relatedProducts->count() > 0)
			<div class="row" style="margin-top: 60px;">
				<div class="col">
					<div class="reviews_title">Related Products</div>
					<div class="row mt-4">
                        @foreach($relatedProducts as $related)
                        <div class="col-md-4">
                            <a href="{{ route('product', $related->slug) }}" style="text-decoration: none; color: inherit; display: block; border: 1px solid #eee; padding: 15px; border-radius: 4px; transition: all 0.3s ease; text-align: center;" onmouseover="this.style.boxShadow='0 5px 20px rgba(0,0,0,0.05)'; this.style.borderColor='#ddd'" onmouseout="this.style.boxShadow='none'; this.style.borderColor='#eee'">
                                @if($related->images->count() > 0)
                                    <img src="{{ asset('storage/' . $related->images->first()->image_path) }}" style="width: 100%; aspect-ratio: 3/4; object-fit: cover;">
                                @else
                                    <img src="{{ asset('frontend/images/product_1.jpg') }}" style="width: 100%; aspect-ratio: 3/4; object-fit: cover;">
                                @endif
                                <div class="mt-3">
                                    <h6 style="margin: 0; font-weight: 500; font-size: 15px;">{{ $related->name }}</h6>
                                    <div style="color: #a58e7b; font-weight: bold; margin-top: 5px;">PKR {{ number_format($related->price, 2) }}</div>
                                </div>
                            </a>
                        </div>
                        @endforeach
                    </div>
                </div>
            </div>
            @endif

		</div>		
	</div>

    <!-- Fullscreen Image Lightbox -->
    <div id="image_lightbox" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.9); z-index: 99999; justify-content: center; align-items: center; cursor: zoom-out; opacity: 0; transition: opacity 0.3s ease;">
        <span style="position: absolute; top: 20px; right: 30px; color: white; font-size: 40px; font-weight: 300; cursor: pointer; transition: color 0.2s ease;" onmouseover="this.style.color='#aaa'" onmouseout="this.style.color='white'">&times;</span>
        <img id="lightbox_img" src="" style="max-width: 90%; max-height: 90vh; object-fit: contain; box-shadow: 0 5px 25px rgba(0,0,0,0.5);">
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', function() {
            var mainImage = document.getElementById('main_product_image');
            var lightbox = document.getElementById('image_lightbox');
            var lightboxImg = document.getElementById('lightbox_img');

            if(mainImage && lightbox) {
                // Open lightbox
                mainImage.addEventListener('click', function() {
                    lightboxImg.src = this.src; // Uses the currently active image (even if changed by thumbnails)
                    lightbox.style.display = 'flex';
                    // Trigger reflow for fade in
                    setTimeout(function() {
                        lightbox.style.opacity = '1';
                    }, 10);
                });

                // Close lightbox
                lightbox.addEventListener('click', function() {
                    lightbox.style.opacity = '0';
                    setTimeout(function() {
                        lightbox.style.display = 'none';
                    }, 300); // match transition duration
                });
                
                // Allow changing the image ID if the theme's JS overrides it
                // We'll attach a global click listener just in case the theme replaces the DOM element
                document.body.addEventListener('click', function(e) {
                    if(e.target.closest('.product_image_large img')) {
                        lightboxImg.src = e.target.src;
                        lightbox.style.display = 'flex';
                        setTimeout(function() {
                            lightbox.style.opacity = '1';
                        }, 10);
                    }
                });
            }
        });
    </script>

@endsection

@push('scripts')
<script src="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.js') }}"></script>
<script>
    document.addEventListener('DOMContentLoaded', function() {
        const stars = document.querySelectorAll('.interactive-stars i');
        const ratingInput = document.getElementById('rating_input');
        let currentRating = 0;

        stars.forEach(star => {
            star.addEventListener('mouseover', function() {
                const value = this.getAttribute('data-value');
                highlightStars(value);
            });

            star.addEventListener('mouseout', function() {
                highlightStars(currentRating);
            });

            star.addEventListener('click', function() {
                currentRating = this.getAttribute('data-value');
                ratingInput.value = currentRating;
                highlightStars(currentRating);
            });
        });

        function highlightStars(value) {
            stars.forEach(star => {
                if (star.getAttribute('data-value') <= value) {
                    star.classList.remove('fa-star-o');
                    star.classList.add('fa-star');
                    star.style.color = '#FFD700';
                } else {
                    star.classList.remove('fa-star');
                    star.classList.add('fa-star-o');
                    star.style.color = '#ccc';
                }
            });
        }

        // Custom Quantity Logic
        const qtyDec = document.getElementById('qty_btn_dec');
        const qtyInc = document.getElementById('qty_btn_inc');
        const qtyInput = document.getElementById('quantity_input_modern');

        if(qtyDec && qtyInc && qtyInput) {
            qtyDec.addEventListener('click', function(e) {
                e.preventDefault();
                let val = parseInt(qtyInput.value) || 1;
                if(val > 1) {
                    qtyInput.value = val - 1;
                }
            });

            qtyInc.addEventListener('click', function(e) {
                e.preventDefault();
                let val = parseInt(qtyInput.value) || 1;
                qtyInput.value = val + 1;
            });
            
            qtyInput.addEventListener('blur', function() {
                let val = parseInt(qtyInput.value);
                if(isNaN(val) || val < 1) {
                    qtyInput.value = 1;
                }
            });
        }
        // AJAX Add to Cart
        const addToCartBtn = document.getElementById('add_to_cart_btn');
        if(addToCartBtn) {
            addToCartBtn.addEventListener('click', function(e) {
                e.preventDefault();
                
                const productId = this.getAttribute('data-id');
                const quantity = parseInt(document.getElementById('quantity_input_modern').value) || 1;
                let size = null;
                
                const checkedRadio = document.querySelector('input[name="product_radio"]:checked');
                if(checkedRadio) {
                    size = checkedRadio.value;
                }

                let color = null;
                const checkedColorRadio = document.querySelector('input[name="product_color"]:checked');
                if(checkedColorRadio) {
                    color = checkedColorRadio.value;
                }

                // Show loading state
                const originalText = this.innerHTML;
                this.innerHTML = 'adding...';
                this.style.pointerEvents = 'none';

                fetch('{{ route("cart.add") }}', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': '{{ csrf_token() }}'
                    },
                    body: JSON.stringify({
                        product_id: productId,
                        quantity: quantity,
                        size: size,
                        color: color
                    })
                })
                .then(response => response.json())
                .then(data => {
                    // Restore button
                    this.innerHTML = originalText;
                    this.style.pointerEvents = 'auto';

                    if(data.success) {
                        // Update header cart count
                        const cartCountEl = document.getElementById('cart-count');
                        if(cartCountEl) {
                            cartCountEl.textContent = data.cartCount;
                            
                            // Optional: Add a little bounce animation
                            cartCountEl.style.transform = 'translate(-50%, -50%) scale(1.5)';
                            setTimeout(() => {
                                cartCountEl.style.transform = 'translate(-50%, -50%) scale(1)';
                                cartCountEl.style.transition = 'transform 0.3s ease';
                            }, 150);
                        }

                        // Show Toast
                        showToast(data.message, 'success');

                        // Show Go to Cart button
                        const goToCartContainer = document.getElementById('go_to_cart_container');
                        if (goToCartContainer) {
                            goToCartContainer.style.display = 'block';
                        }
                    }
                })
                .catch(error => {
                    this.innerHTML = originalText;
                    this.style.pointerEvents = 'auto';
                    showToast('An error occurred. Please try again.', 'error');
                });
            });
        }

        // Simple Toast Notification System
        function showToast(message, type) {
            let toastContainer = document.getElementById('toast-container');
            if(!toastContainer) {
                toastContainer = document.createElement('div');
                toastContainer.id = 'toast-container';
                toastContainer.style.position = 'fixed';
                toastContainer.style.bottom = '20px';
                toastContainer.style.right = '20px';
                toastContainer.style.zIndex = '99999';
                document.body.appendChild(toastContainer);
            }

            const toast = document.createElement('div');
            toast.style.background = type === 'success' ? '#28a745' : '#dc3545';
            toast.style.color = '#fff';
            toast.style.padding = '15px 25px';
            toast.style.borderRadius = '4px';
            toast.style.marginBottom = '10px';
            toast.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            toast.style.fontSize = '14px';
            toast.style.fontWeight = '500';
            toast.style.opacity = '0';
            toast.style.transform = 'translateY(20px)';
            toast.style.transition = 'all 0.3s ease';
            toast.innerHTML = message;

            toastContainer.appendChild(toast);

            // Animate in
            setTimeout(() => {
                toast.style.opacity = '1';
                toast.style.transform = 'translateY(0)';
            }, 10);

            // Animate out
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    toast.remove();
                }, 300);
            }, 3000);
        }

        // Initialize thumbnails slider if present
        if($('.product_image_thumbnails.owl-carousel').length)
        {
            $('.product_image_thumbnails.owl-carousel').owlCarousel({
                loop: false,
                margin: 15,
                nav: true,
                dots: false,
                navText: ['<i class="fa fa-angle-left"></i>', '<i class="fa fa-angle-right"></i>'],
                responsive: {
                    0: { items: 3 },
                    576: { items: 4 },
                    992: { items: 4 }
                }
            });
        }
    });
</script>
<script src="{{ asset('frontend/js/product_custom.js') }}"></script>
@endpush
