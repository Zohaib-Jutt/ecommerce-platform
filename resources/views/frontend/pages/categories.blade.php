@extends('frontend.layouts.app')

@section('title', 'BN Traders - Categories')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/malihu-custom-scrollbar/jquery.mCustomScrollbar.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/plugins/jquery-ui-1.12.1.custom/jquery-ui.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/categories.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/categories_responsive.css') }}">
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
							<div class="home_title">
                                @if(isset($currentCategory))
                                    {{ $currentCategory->name }}
                                @elseif(isset($currentSubcategory))
                                    {{ $currentSubcategory->name }}
                                @else
                                    Shop
                                @endif
                            </div>
							<div class="breadcrumbs">
								<ul>
									<li><a href="{{ route('home') }}">Home</a></li>
									@if(isset($currentCategory))
									<li><a href="{{ route('categories') }}">Shop</a></li>
									<li>{{ $currentCategory->name }}</li>
                                    @elseif(isset($currentSubcategory))
                                    <li><a href="{{ route('categories') }}">Shop</a></li>
                                    <li><a href="{{ route('categories', ['category' => $currentSubcategory->category->slug]) }}">{{ $currentSubcategory->category->name }}</a></li>
                                    <li>{{ $currentSubcategory->name }}</li>
									@else
									<li>Shop</li>
									@endif
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Products -->

	<div class="products">
		<div class="container">
			<div class="row">
				<div class="col-12">
					
					<!-- Sidebar Left -->

					<div class="sidebar_left clearfix">

						<!-- Categories Filter -->
						<div style="margin-bottom: 40px;">

                            <style>
                                .filter-pill {
                                    display: inline-block;
                                    padding: 9px 22px;
                                    font-size: 13px;
                                    font-weight: 400;
                                    letter-spacing: 0.5px;
                                    text-transform: uppercase;
                                    text-decoration: none;
                                    color: #888;
                                    background: transparent;
                                    border: 1px solid #e0e0e0;
                                    border-radius: 0;
                                    transition: all 0.25s ease;
                                    cursor: pointer;
                                }
                                .filter-pill:hover {
                                    color: #111;
                                    border-color: #111;
                                }
                                .filter-pill.active-main {
                                    color: #fff;
                                    background: #111;
                                    border-color: #111;
                                }
                                .filter-pill.active-parent {
                                    color: #111;
                                    border-color: #111;
                                    font-weight: 500;
                                }
                                .sub-pill {
                                    display: inline-block;
                                    padding: 6px 16px;
                                    font-size: 12px;
                                    font-weight: 400;
                                    letter-spacing: 0.3px;
                                    text-transform: uppercase;
                                    text-decoration: none;
                                    color: #999;
                                    background: transparent;
                                    border-bottom: 1px solid transparent;
                                    transition: all 0.2s ease;
                                }
                                .sub-pill:hover {
                                    color: #333;
                                    border-bottom-color: #333;
                                }
                                .sub-pill.active-sub {
                                    color: #111;
                                    border-bottom: 2px solid #111;
                                    font-weight: 500;
                                }
                            </style>

                            <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px;">
                                <a href="{{ route('categories') }}" class="filter-pill {{ !isset($currentCategory) && !isset($currentSubcategory) ? 'active-main' : '' }}">All</a>
								@foreach($categories as $cat)
                                    <a href="{{ route('categories', ['category' => $cat->slug]) }}" class="filter-pill {{ isset($currentCategory) && $currentCategory->id == $cat->id ? 'active-main' : '' }} {{ isset($currentSubcategory) && $currentSubcategory->category_id == $cat->id ? 'active-parent' : '' }}">{{ $cat->name }}</a>
								@endforeach
							</div>

                            {{-- Subcategory pills --}}
                            @php
                                $activeParent = null;
                                if(isset($currentCategory) && $currentCategory->subcategories->count() > 0) {
                                    $activeParent = $currentCategory;
                                } elseif(isset($currentSubcategory)) {
                                    $activeParent = $categories->firstWhere('id', $currentSubcategory->category_id);
                                }
                            @endphp

                            @if($activeParent && $activeParent->subcategories->count() > 0)
                                <div style="padding-top: 15px; border-top: 1px solid #eee;">
                                    <div style="display: flex; flex-wrap: wrap; gap: 4px;">
                                        <a href="{{ route('categories', ['category' => $activeParent->slug]) }}" class="sub-pill {{ isset($currentCategory) && $currentCategory->id == $activeParent->id ? 'active-sub' : '' }}">All {{ $activeParent->name }}</a>
                                        @foreach($activeParent->subcategories as $sub)
                                            <a href="{{ route('categories', ['category' => $sub->slug]) }}" class="sub-pill {{ isset($currentSubcategory) && $currentSubcategory->id == $sub->id ? 'active-sub' : '' }}">{{ $sub->name }}</a>
                                        @endforeach
                                    </div>
                                </div>
                            @endif
						</div>
						
					</div>
				</div>
			</div>

			<div class="row products_container">
				<div class="col">
					
					<!-- Products -->

                    @if($products->count() > 0)
                        <div class="product_grid">

                            @foreach($products as $prod)
                            <!-- Product -->
                            <div class="product">
                                <a href="{{ route('product', $prod->slug) }}" style="display:block; text-decoration:none; color:inherit;">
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
                                </a>
                            </div>
                            @endforeach
                        </div>
                        <div class="mt-5">
                            {{ $products->links() }}
                        </div>
                    @else
                        <div style="width: 100%; text-align: center; padding: 60px 20px; background: #fdfbf7; border-radius: 8px; margin-bottom: 30px;">
                            <i class="fa fa-box-open" style="font-size: 50px; color: #ddd; margin-bottom: 20px;"></i>
                            <h3 style="color: #444; margin-bottom: 10px;">No Products Found</h3>
                            <p style="color: #777; font-size: 16px;">We currently don't have any products available in this section. Please check back later or explore other categories.</p>
                            <a href="{{ route('categories') }}" class="btn" style="background: #a58e7b; color: white; padding: 10px 30px; border-radius: 25px; margin-top: 15px; display: inline-block; font-weight: bold;">Browse All Products</a>
                        </div>
                    @endif
				</div>
					
			</div>

	

		</div>
		
		<!-- Sidebar Right -->

		<div class="sidebar_right clearfix">

			<!-- Promo 1 -->
			<div class="sidebar_promo_1 sidebar_promo d-flex flex-column align-items-center justify-content-center">
				<div class="sidebar_promo_image" style="background-image: url({{ asset('frontend/images/sidebar_promo_1.jpg') }})"></div>
				<div class="sidebar_promo_content text-center">
					<div class="sidebar_promo_title" style="font-size: 24px; line-height: 1.2;">Premium</div>
					<div class="sidebar_promo_subtitle">Collection</div>
					<div class="sidebar_promo_button"><a href="{{ route('categories') }}">Shop</a></div>
				</div>
			</div>

			<!-- Promo 2 -->
			<div class="sidebar_promo_2 sidebar_promo">
				<div class="sidebar_promo_image" style="background-image: url({{ asset('frontend/images/sidebar_promo_2.jpg') }})"></div>
				<div class="sidebar_promo_content text-center">
					<div class="sidebar_promo_title" style="font-size: 24px; line-height: 1.2;">Exclusive</div>
					<div class="sidebar_promo_subtitle">Styles</div>
					<div class="sidebar_promo_button"><a href="{{ route('categories') }}">Shop</a></div>
				</div>
			</div>
		</div>

	</div>

	<!-- Extra -->

@endsection

@push('scripts')
    <script src="{{ asset('frontend/plugins/Isotope/isotope.pkgd.min.js') }}"></script>
<script src="{{ asset('frontend/plugins/malihu-custom-scrollbar/jquery.mCustomScrollbar.js') }}"></script>
<script src="{{ asset('frontend/plugins/jquery-ui-1.12.1.custom/jquery-ui.js') }}"></script>
<script src="{{ asset('frontend/js/categories_custom.js') }}"></script>
@endpush
