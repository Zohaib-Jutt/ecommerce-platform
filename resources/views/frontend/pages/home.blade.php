@extends('frontend.layouts.app')

@section('title', 'BN Traders - Home')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.theme.default.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/animate.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/colorbox/colorbox.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/main_styles.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/responsive.css') }}">
<style>
    .subcat-circle-card {
        display: block;
        text-align: center;
        text-decoration: none;
        color: inherit;
        transition: transform 0.3s ease;
    }
    .subcat-circle-card:hover {
        transform: translateY(-5px);
    }
    .subcat-circle-img-wrapper {
        width: 150px;
        height: 150px;
        border-radius: 50%;
        overflow: hidden;
        margin: 0 auto 15px;
        border: 3px solid #f8f9fa;
        box-shadow: 0 4px 15px rgba(0,0,0,0.05);
        transition: box-shadow 0.3s ease, border-color 0.3s ease;
    }
    .subcat-circle-card:hover .subcat-circle-img-wrapper {
        box-shadow: 0 10px 25px rgba(0,0,0,0.15);
        border-color: #1a1a1a; 
    }
    .subcat-circle-img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    .subcat-name {
        font-size: 15px;
        font-weight: 600;
        color: #1a1a1a;
        text-transform: uppercase;
        letter-spacing: 1px;
    }
</style>
@endpush

@section('content')

<!-- Home -->

	<div class="home">
		
		<!-- Home Slider -->

		<style>
			.slider_outlined_btn {
				display: inline-block;
				margin-top: 30px;
				padding: 15px 40px;
				border: 2px solid #ffffff;
				color: #ffffff;
				font-size: 14px;
				text-transform: uppercase;
				letter-spacing: 0.2em;
				font-weight: 600;
				transition: all 0.3s ease;
				text-decoration: none;
			}
			.slider_outlined_btn:hover {
				background: #ffffff;
				color: #2f2f2f;
			}
		</style>
		<div class="home_slider_container">
			<div class="owl-carousel owl-theme home_slider">
				
				@if(isset($homeSlider) && count($homeSlider) > 0)
					@foreach($homeSlider as $slider)
						@if(!empty($slider['image']))
						<div class="owl-item">
							<div class="home_slider_background" style="background-image:url('{{ asset('storage/' . $slider['image']) }}'); background-position: center;"></div>
							<div class="home_slider_content">
								<div class="home_slider_content_inner">
									<div class="home_slider_subtitle">{{ $slider['subtitle'] ?? '' }}</div>
									<div class="home_slider_title">{{ $slider['title'] ?? '' }}</div>
								</div>	
							</div>
						</div>
						@endif
					@endforeach
				@else
					<!-- Home Slider Item 1 -->
					<div class="owl-item">
						<div class="home_slider_background" style="background-image:url('{{ asset('frontend/images/1000151829.png') }}'); background-position: center;"></div>
						<div class="home_slider_content">
							<div class="home_slider_content_inner">
								<div class="home_slider_subtitle">Elegant Designs</div>
								<div class="home_slider_title">Premium Bags</div>
							</div>	
						</div>
					</div>

					<!-- Home Slider Item 2 -->
					<div class="owl-item">
						<div class="home_slider_background" style="background-image:url('{{ asset('frontend/images/1000151832.png') }}'); background-position: center;"></div>
						<div class="home_slider_content">
							<div class="home_slider_content_inner">
								<div class="home_slider_subtitle">Chic & Stylish</div>
								<div class="home_slider_title">Trendy Wallets</div>
							</div>	
						</div>
					</div>

					<!-- Home Slider Item 3 -->
					<div class="owl-item">
						<div class="home_slider_background" style="background-image:url('{{ asset('frontend/images/1000151833.png') }}'); background-position: center;"></div>
						<div class="home_slider_content">
							<div class="home_slider_content_inner">
								<div class="home_slider_subtitle">Luxury Collection</div>
								<div class="home_slider_title">Exclusive Styles</div>
							</div>	
						</div>
					</div>
				@endif

			</div>
			
			<!-- Home Slider Nav -->

			<div class="home_slider_next d-flex flex-column align-items-center justify-content-center"><img src="{{ asset('frontend/images/arrow_r.png') }}" alt=""></div>

			<!-- Home Slider Dots -->

			<div class="home_slider_dots_container">
				<div class="container">
					<div class="row">
						<div class="col">
							<div class="home_slider_dots">
								<ul id="home_slider_custom_dots" class="home_slider_custom_dots">
									<li class="home_slider_custom_dot active">01.<div></div></li>
									<li class="home_slider_custom_dot">02.<div></div></li>
									<li class="home_slider_custom_dot">03.<div></div></li>
								</ul>
							</div>
						</div>
					</div>
				</div>		
			</div>
		</div>
	</div>

	<!-- Promo -->

	<div class="promo">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="section_title_container text-center">
						<div class="section_subtitle">explore our</div>
						<div class="section_title">categories</div>
					</div>
				</div>
			</div>
			<div class="row promo_container">

                @foreach($categories as $index => $category)
				<!-- Category Item -->
				<div class="col-lg-4 promo_col">
                    <a href="{{ route('categories', ['category' => $category->slug]) }}" style="display:block; text-decoration:none; color:inherit;">
					<div class="promo_item">
						<div class="promo_image">
                            @if($category->image)
                                <img src="{{ asset('storage/' . $category->image) }}" alt="" style="width:100%; height:350px; object-fit:cover;">
                            @else
                                @php
                                    $fallbackImages = ['1000151826.png', '1000151821.png'];
                                    $fallbackImg = $fallbackImages[$index % count($fallbackImages)];
                                @endphp
							    <img src="{{ asset('frontend/images/' . $fallbackImg) }}" alt="" style="width:100%; height:350px; object-fit:cover;">
                            @endif
							<div class="promo_content promo_content_2">
								<div class="promo_title">{{ $category->name }}</div>
								<div class="promo_subtitle">Explore Collection</div>
							</div>
						</div>
						<div class="promo_link"><span style="display: block; font-family: 'Lucida', serif; font-size: 18px; color: #FFFFFF; line-height: 60px;">Shop Now</span></div>
					</div>
                    </a>
				</div>
                @endforeach

			</div>
		</div>
	</div>

    <!-- Subcategories (Circular) -->
    @if(isset($subcategories) && $subcategories->count() > 0)
    <div class="subcategories_section" style="padding: 100px 0 60px; background: #ffffff;">
        <div class="container">
            <div class="row">
                <div class="col">
                    <div class="section_title_container text-center" style="margin-bottom: 50px;">
                        <div class="section_subtitle">discover more</div>
                        <div class="section_title">subcategories</div>
                    </div>
                </div>
            </div>
            <div class="row justify-content-center">
                @foreach($subcategories as $subcat)
                <div class="col-6 col-md-4 col-lg-2 mb-4">
                    <a href="{{ route('categories', ['category' => $subcat->slug]) }}" class="subcat-circle-card">
                        <div class="subcat-circle-img-wrapper">
                            @if($subcat->image)
                                <img src="{{ asset('storage/' . $subcat->image) }}" class="subcat-circle-img" alt="{{ $subcat->name }}">
                            @else
                                <!-- Fallback image if no image is uploaded -->
                                <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?ixlib=rb-4.0.3&auto=format&fit=crop&w=300&q=80" class="subcat-circle-img" alt="{{ $subcat->name }}">
                            @endif
                        </div>
                        <div class="subcat-name">{{ $subcat->name }}</div>
                    </a>
                </div>
                @endforeach
            </div>
        </div>
    </div>
    @endif

	<!-- New Arrivals -->

	<div class="arrivals">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="section_title_container text-center">
						<div class="section_subtitle">only the best</div>
						<div class="section_title">new arrivals</div>
					</div>
				</div>
			</div>
			<div class="row products_container">

				@foreach($latestProducts as $prod)
				<!-- Product -->
				<div class="col-lg-4 product_col mb-5">
                    <a href="{{ route('product', $prod->slug) }}" style="display:block; text-decoration:none; color:inherit;">
					<div class="product">
						<div class="product_image" style="position:relative;">
                            @if($prod->is_on_sale)
                                <div style="position:absolute; top:10px; right:10px; background:#ff4d4d; color:white; padding:4px 10px; font-weight:bold; border-radius:3px; z-index:10; font-size:12px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                                    -{{ $prod->sale_percentage }}%
                                </div>
                            @endif
							@if($prod->images->count() > 0)
								<img src="{{ asset('storage/' . $prod->images->first()->image_path) }}" alt="" style="width: 100%; height: 350px; object-fit: cover;">
							@else
								<img src="{{ asset('frontend/images/product_1.jpg') }}" alt="" style="width: 100%; height: 350px; object-fit: cover;">
							@endif
						</div>
						@if($prod->feedbacks->count() > 0)
                            @php
                                $avgRating = round($prod->feedbacks->avg('rating'));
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
						<div class="product_content clearfix">
							<div class="product_info">
								<div class="product_name">{{ $prod->name }}</div>
								<div class="product_price">
                                    @if($prod->is_on_sale)
                                        @php
                                            $salePrice = $prod->price - ($prod->price * ($prod->sale_percentage / 100));
                                        @endphp
                                        PKR {{ number_format($salePrice, 2) }}
                                        <del style="color: #999; font-size: 0.8em; margin-left: 8px;">PKR {{ number_format($prod->price, 2) }}</del>
                                    @else
									    PKR {{ number_format($prod->price, 2) }}
                                    @endif
								</div>
							</div>
						</div>
					</div>
                    </a>
				</div>
				@endforeach

			</div>
		</div>
	</div>

	<!-- Featured Products -->

	<div class="arrivals" style="padding-top: 50px;">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="section_title_container text-center">
						<div class="section_subtitle">handpicked for you</div>
						<div class="section_title">featured products</div>
					</div>
				</div>
			</div>
			<div class="row products_container">

				@foreach($featuredProducts as $prod)
				<!-- Product -->
				<div class="col-lg-4 product_col mb-5">
                    <a href="{{ route('product', $prod->slug) }}" style="display:block; text-decoration:none; color:inherit;">
					<div class="product">
						<div class="product_image" style="position:relative;">
                            @if($prod->is_on_sale)
                                <div style="position:absolute; top:10px; right:10px; background:#ff4d4d; color:white; padding:4px 10px; font-weight:bold; border-radius:3px; z-index:10; font-size:12px; box-shadow: 0 2px 4px rgba(0,0,0,0.2);">
                                    -{{ $prod->sale_percentage }}%
                                </div>
                            @endif
							@if($prod->images->count() > 0)
								<img src="{{ asset('storage/' . $prod->images->first()->image_path) }}" alt="" style="width: 100%; height: 350px; object-fit: cover;">
							@else
								<img src="{{ asset('frontend/images/product_1.jpg') }}" alt="" style="width: 100%; height: 350px; object-fit: cover;">
							@endif
						</div>
						@if($prod->feedbacks->count() > 0)
                            @php
                                $avgRating = round($prod->feedbacks->avg('rating'));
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
						<div class="product_content clearfix">
							<div class="product_info">
								<div class="product_name">{{ $prod->name }}</div>
								<div class="product_price">
                                    @if($prod->is_on_sale)
                                        @php
                                            $salePrice = $prod->price - ($prod->price * ($prod->sale_percentage / 100));
                                        @endphp
                                        PKR {{ number_format($salePrice, 2) }}
                                        <del style="color: #999; font-size: 0.8em; margin-left: 8px;">PKR {{ number_format($prod->price, 2) }}</del>
                                    @else
									    PKR {{ number_format($prod->price, 2) }}
                                    @endif
								</div>
							</div>
						</div>
					</div>
                    </a>
				</div>
				@endforeach

			</div>
		</div>
	</div>

	<!-- Extra -->

	<div class="extra clearfix">
		@if(isset($homePromo) && count($homePromo) >= 2 && (!empty($homePromo[0]['image']) || !empty($homePromo[1]['image'])))
			@if(!empty($homePromo[0]['image']))
			<div class="extra_promo extra_promo_1">
				<div class="extra_promo_image" style="background-image:url({{ asset('storage/' . $homePromo[0]['image']) }})"></div>
				<div class="extra_1_content d-flex flex-column align-items-center justify-content-center text-center">
					<div class="extra_1_price" style="font-size: 36px; line-height: 1.2;">{{ $homePromo[0]['price_text'] ?? '' }}</div>
					<div class="extra_1_title">{{ $homePromo[0]['title'] ?? '' }}</div>
					<div class="extra_1_text">{{ $homePromo[0]['text'] ?? '' }}</div>
					<div class="button extra_1_button"><a href="{{ $homePromo[0]['btn_link'] ?? '#' }}">{{ $homePromo[0]['btn_text'] ?? 'Shop Now' }}</a></div>
				</div>
			</div>
			@endif
			@if(!empty($homePromo[1]['image']))
			<div class="extra_promo extra_promo_2">
				<div class="extra_promo_image" style="background-image:url({{ asset('storage/' . $homePromo[1]['image']) }})"></div>
				<div class="extra_2_content d-flex flex-column align-items-center justify-content-center text-center">
					<div class="extra_1_price" style="font-size: 36px; line-height: 1.2; color: #1a1a1a;">{{ $homePromo[1]['price_text'] ?? '' }}</div>
					<div class="extra_1_title" style="color: #1a1a1a;">{{ $homePromo[1]['title'] ?? '' }}</div>
					<div class="extra_1_text" style="color: #4a4a4a;">{{ $homePromo[1]['text'] ?? '' }}</div>
					<div class="button extra_2_button"><a href="{{ $homePromo[1]['btn_link'] ?? '#' }}">{{ $homePromo[1]['btn_text'] ?? 'Shop Now' }}</a></div>
				</div>
			</div>
			@endif
		@else
			<div class="extra_promo extra_promo_1">
				<div class="extra_promo_image" style="background-image:url({{ asset('frontend/images/1000151826.png') }})"></div>
				<div class="extra_1_content d-flex flex-column align-items-center justify-content-center text-center">
					<div class="extra_1_price" style="font-size: 36px; line-height: 1.2;">Premium</div>
					<div class="extra_1_title">Bags</div>
					<div class="extra_1_text">Discover our latest handpicked bags designed to elevate your everyday style.</div>
					<div class="button extra_1_button"><a href="{{ route('categories') }}">Shop Now</a></div>
				</div>
			</div>
			<div class="extra_promo extra_promo_2">
				<div class="extra_promo_image" style="background-image:url({{ asset('frontend/images/1000151821.png') }})"></div>
				<div class="extra_2_content d-flex flex-column align-items-center justify-content-center text-center">
					<div class="extra_2_title">
						<div class="extra_2_center">&</div>
						<div class="extra_2_top">Chic</div>
						<div class="extra_2_bottom">Wallets</div>
					</div>
					<div class="extra_2_text">Explore endless possibilities and create your perfect look from our exclusive range.</div>
					<div class="button extra_2_button"><a href="{{ route('categories') }}">Shop Now</a></div>
				</div>
			</div>
		@endif
	</div>

	<!-- Gallery -->

	<div class="gallery">
		<div class="gallery_image" style="background-image:url({{ asset('frontend/images/gallery.jpg') }})"></div>
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="gallery_title text-center">
						<ul>
							<li><a href="#" style="font-size: 48px; text-transform: none;">Coming Soon</a></li>
						</ul>
					</div>
					<div class="gallery_text text-center">Get ready for our amazing upcoming products! Stay tuned as we prepare to launch our exciting new collection.</div>
					<div class="button gallery_button"><a href="#">Stay Tuned</a></div>
				</div>
			</div>
		</div>	
		<div class="gallery_slider_container">
			
			<!-- Gallery Slider -->
			<div class="owl-carousel owl-theme gallery_slider">
				
                @if(isset($galleries) && $galleries->count() > 0)
                    @foreach($galleries as $gallery)
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset($gallery->image_path) }}">
                            <img src="{{ asset($gallery->image_path) }}" alt="Gallery Image">
                        </a>
                    </div>
                    @endforeach
                @else
                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_1.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_1.jpg') }}" alt="">
                        </a>
                    </div>

                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_2.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_2.jpg') }}" alt="">
                        </a>
                    </div>

                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_3.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_3.jpg') }}" alt="">
                        </a>
                    </div>

                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_4.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_4.jpg') }}" alt="">
                        </a>
                    </div>

                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_5.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_5.jpg') }}" alt="">
                        </a>
                    </div>

                    <!-- Gallery Item -->
                    <div class="owl-item gallery_item">
                        <a class="colorbox" href="{{ asset('frontend/images/gallery_6.jpg') }}">
                            <img src="{{ asset('frontend/images/gallery_6.jpg') }}" alt="">
                        </a>
                    </div>
                @endif

			</div>
		</div>	
	</div>

	<!-- Testimonials -->

	<div class="testimonials">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="section_title_container text-center">
						<div class="section_subtitle">only the best</div>
						<div class="section_title">testimonials</div>
					</div>
				</div>
			</div>
			<div class="row test_slider_container">
				<div class="col">

					<!-- Testimonials Slider -->
					<div class="owl-carousel owl-theme test_slider text-center">
                        @forelse($featuredFeedbacks as $feedback)
						<!-- Testimonial Item -->
						<div class="owl-item">
							<div class="test_text">“{{ $feedback->message }}”</div>
							<div class="test_content">
								<div class="test_image"><img src="{{ asset('frontend/images/default_avatar.png') }}" onerror="this.src='https://ui-avatars.com/api/?name=' + encodeURIComponent('{{ $feedback->name }}') + '&background=random'" alt="" style="border-radius: 50%; width: 100%; height: 100%; object-fit: cover;"></div>
								<div class="test_name">{{ $feedback->name }}</div>
								<div class="test_title">Reviewing: <a href="{{ route('product', $feedback->product->slug) }}">{{ $feedback->product->name }}</a></div>
							</div>
						</div>
                        @empty
                        <div class="owl-item">
							<div class="test_text">“No featured feedbacks available at the moment.”</div>
							<div class="test_content">
								<div class="test_name">Admin</div>
							</div>
						</div>
                        @endforelse
					</div>

				</div>
			</div>
		</div>
	</div>

@endsection

@push('scripts')
    <script src="{{ asset('frontend/plugins/OwlCarousel2-2.2.1/owl.carousel.js') }}"></script>
<script src="{{ asset('frontend/plugins/colorbox/jquery.colorbox-min.js') }}"></script>
<script src="{{ asset('frontend/js/custom.js') }}"></script>
@endpush
