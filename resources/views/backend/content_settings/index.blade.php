@extends('backend.layouts.app')

@section('content')
<div class="page-header">
    <h3 class="fw-bold mb-3">Content Settings</h3>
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
            <a href="#">Content Settings</a>
        </li>
    </ul>
</div>

<form action="{{ route('admin.content-settings.update') }}" method="POST" enctype="multipart/form-data">
    @csrf

    <div class="row">
        <!-- Homepage Carousel Settings -->
        <div class="col-md-12">
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Homepage Carousel (Up to 3 Slides)</div>
                </div>
                <div class="card-body">
                    <div class="row">
                        @for($i = 0; $i < 3; $i++)
                        <div class="col-md-4 mb-4">
                            <h5>Slide {{ $i + 1 }}</h5>
                            <div class="form-group border p-3">
                                @if(isset($homeSlider[$i]['image']) && $homeSlider[$i]['image'])
                                    <div class="mb-2">
                                        <img src="{{ asset('storage/' . $homeSlider[$i]['image']) }}" alt="Slide {{ $i + 1 }}" style="max-width: 100%; height: auto; max-height: 100px;">
                                    </div>
                                @endif
                                <label for="slider_{{ $i }}_image">Background Image</label>
                                <input type="file" class="form-control-file mb-2" id="slider_{{ $i }}_image" name="slider[{{ $i }}][image]" accept="image/*">
                                
                                <label for="slider_{{ $i }}_subtitle">Subtitle</label>
                                <input type="text" class="form-control mb-2" id="slider_{{ $i }}_subtitle" name="slider[{{ $i }}][subtitle]" value="{{ $homeSlider[$i]['subtitle'] ?? '' }}">
                                
                                <label for="slider_{{ $i }}_title">Title</label>
                                <input type="text" class="form-control mb-2" id="slider_{{ $i }}_title" name="slider[{{ $i }}][title]" value="{{ $homeSlider[$i]['title'] ?? '' }}">
                            </div>
                        </div>
                        @endfor
                    </div>
                </div>
            </div>
        </div>

        <!-- Homepage Promo Sections -->
        <div class="col-md-12">
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Homepage Promo Sections</div>
                </div>
                <div class="card-body">
                    <div class="row">
                        @for($i = 0; $i < 2; $i++)
                        <div class="col-md-6 mb-4">
                            <h5>Promo Section {{ $i + 1 }}</h5>
                            <div class="form-group border p-3">
                                @if(isset($homePromo[$i]['image']) && $homePromo[$i]['image'])
                                    <div class="mb-2">
                                        <img src="{{ asset('storage/' . $homePromo[$i]['image']) }}" alt="Promo {{ $i + 1 }}" style="max-width: 100%; height: auto; max-height: 100px;">
                                    </div>
                                @endif
                                <label for="promo_{{ $i }}_image">Background Image</label>
                                <input type="file" class="form-control-file mb-2" id="promo_{{ $i }}_image" name="promo[{{ $i }}][image]" accept="image/*">
                                
                                <label for="promo_{{ $i }}_price_text">Small Text (e.g. Price or Subtitle)</label>
                                <input type="text" class="form-control mb-2" id="promo_{{ $i }}_price_text" name="promo[{{ $i }}][price_text]" value="{{ $homePromo[$i]['price_text'] ?? '' }}">
                                
                                <label for="promo_{{ $i }}_title">Title (e.g. Bags)</label>
                                <input type="text" class="form-control mb-2" id="promo_{{ $i }}_title" name="promo[{{ $i }}][title]" value="{{ $homePromo[$i]['title'] ?? '' }}">
                                
                                <label for="promo_{{ $i }}_text">Description Text</label>
                                <textarea class="form-control mb-2" id="promo_{{ $i }}_text" name="promo[{{ $i }}][text]" rows="2">{{ $homePromo[$i]['text'] ?? '' }}</textarea>
                            </div>
                        </div>
                        @endfor
                    </div>
                </div>
            </div>
        </div>

        <!-- Global Banners -->
        <div class="col-md-12">
            <div class="card">
                <div class="card-header">
                    <div class="card-title">Global Banners (Newsletter & Pages)</div>
                </div>
                <div class="card-body">
                    <div class="row">
                        <!-- Page Banner -->
                        <div class="col-md-6">
                            <div class="form-group border p-3">
                                <h5>Common Pages Banner</h5>
                                <p class="text-muted small">Appears on Contact, Cart, Checkout, Product, and Category pages.</p>
                                @if($pageBanner)
                                    <div class="mb-2">
                                        <img src="{{ asset('storage/' . $pageBanner) }}" alt="Page Banner" style="max-width: 100%; height: auto; max-height: 100px;">
                                    </div>
                                @endif
                                <input type="file" class="form-control-file" name="page_banner" accept="image/*">
                            </div>
                        </div>

                        <!-- Newsletter Banner -->
                        <div class="col-md-6">
                            <div class="form-group border p-3">
                                <h5>Newsletter Section Background</h5>
                                <p class="text-muted small">Appears at the footer of almost all pages.</p>
                                @if($newsletterBanner)
                                    <div class="mb-2">
                                        <img src="{{ asset('storage/' . $newsletterBanner) }}" alt="Newsletter Banner" style="max-width: 100%; height: auto; max-height: 100px;">
                                    </div>
                                @endif
                                <input type="file" class="form-control-file" name="newsletter_banner" accept="image/*">
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div class="row mb-5">
        <div class="col-md-12 text-right">
            <button type="submit" class="btn btn-primary btn-lg">Save Content Settings</button>
        </div>
    </div>

</form>
@endsection
