@extends('frontend.layouts.app')

@section('title', 'BN Traders - Order Success')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/checkout.css') }}">
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/checkout_responsive.css') }}">
    <style>
        .success_container {
            text-align: center;
            padding: 100px 0;
        }
        .success_icon {
            font-size: 80px;
            color: #28a745;
            margin-bottom: 30px;
        }
        .success_title {
            font-size: 36px;
            font-weight: 700;
            color: #1a1a1a;
            margin-bottom: 20px;
        }
        .success_text {
            font-size: 18px;
            color: #767676;
            margin-bottom: 40px;
        }
        .success_btn {
            display: inline-block;
            background: #1a1a1a;
            color: #FFFFFF;
            padding: 15px 40px;
            text-transform: uppercase;
            font-weight: 700;
            transition: all 0.3s ease;
        }
        .success_btn:hover {
            background: #b5aec4;
            color: #FFFFFF;
        }
    </style>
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
                            <div class="home_title">Order Success</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Success Message -->
    <div class="checkout">
        <div class="container">
            <div class="row">
                <div class="col-12">
                    <div class="success_container">
                        <i class="fa fa-check-circle success_icon" aria-hidden="true"></i>
                        <div class="success_title">Thank you for your order!</div>
                        <div class="success_text">Your order has been placed successfully. We will process it shortly.</div>
                        <a href="{{ route('home') }}" class="success_btn">Return to Shop</a>
                    </div>
                </div>
            </div>
        </div>
    </div>

@endsection

@push('scripts')
@endpush
