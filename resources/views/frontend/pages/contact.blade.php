@extends('frontend.layouts.app')

@section('title', 'BN Traders - Contact')

@push('styles')
    <link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/contact.css') }}">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/contact_responsive.css') }}">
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
							<div class="home_title">Contact</div>
							<div class="breadcrumbs">
								<ul>
									<li><a href="{{ route('home') }}">Home</a></li>
									<li>Contact</li>
								</ul>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Map Removed -->
	
	<!-- Contact Form -->

	<div class="contact">
		<div class="container">
			<div class="row">
				<div class="col">
					<div class="review_form_container">
						<div class="review_form_title">get in touch</div>
						<div class="review_form_content">
                            @if(session('success'))
                                <div class="alert alert-success mt-4">
                                    {{ session('success') }}
                                </div>
                            @endif
							<form action="{{ route('contact.store') }}" method="POST" id="review_form" class="review_form">
                                @csrf
								<div class="d-flex flex-md-row flex-column align-items-start justify-content-between">
									<input type="text" name="name" class="review_form_input" placeholder="Name" required="required">
									<input type="email" name="email" class="review_form_input" placeholder="E-mail" required="required">
									<input type="text" name="subject" class="review_form_input" placeholder="Subject">
								</div>
								<textarea class="review_form_text" name="message" placeholder="Message" required="required"></textarea>
								<button type="submit" class="review_form_button">send message</button>
							</form>
						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

	<!-- Contact Text -->

	<div class="contact_text">
		<div class="container">
			<div class="row">

				<!-- Contact Info -->
				<div class="col-lg-5">

					<div class="contact_info">
						<div class="contact_title">contact info</div>
						<div class="contact_info_content">
							<ul>
								<li>
									<div class="contact_info_icon"><img src="{{ asset('frontend/images/contact_info_1.png') }}" alt=""></div>
									<div class="contact_info_text">Regal City, Shop No. 15 16, A-Block, Sheikhupura</div>
								</li>
								<li>
									<div class="contact_info_icon"><img src="{{ asset('frontend/images/contact_info_2.png') }}" alt=""></div>
									<div class="contact_info_text">sales@bn-traders.store</div>
								</li>
								<li>
									<div class="contact_info_icon"><img src="{{ asset('frontend/images/contact_info_3.png') }}" alt=""></div>
									<div class="contact_info_text">03019596403</div>
								</li>
							</ul>
						</div>
						<div class="contact_info_social">
							<ul>
								<li><a href="#"><i class="fa fa-pinterest" aria-hidden="true"></i></a></li>
								<li><a href="#"><i class="fa fa-linkedin" aria-hidden="true"></i></a></li>
								<li><a href="#"><i class="fa fa-instagram" aria-hidden="true"></i></a></li>
								<li><a href="#"><i class="fa fa-reddit-alien" aria-hidden="true"></i></a></li>
								<li><a href="#"><i class="fa fa-twitter" aria-hidden="true"></i></a></li>
							</ul>
						</div>
					</div>
				</div>

				<!-- FAQ -->
				<div class="col-lg-7">
					<div class="faq">
						<div class="contact_title">faq</div>
						<div class="faq_content">

							<div class="accordions">

								<div class="accordion_container">
									<div class="accordion d-flex flex-row align-items-center"><div>What are your delivery times?</div></div>
									<div class="accordion_panel">
										<p>We process and ship all orders within 24-48 hours. Standard delivery typically takes 3-5 business days across Pakistan.</p>
									</div>
								</div>

								<div class="accordion_container">
									<div class="accordion d-flex flex-row align-items-center"><div>Do you offer Cash on Delivery?</div></div>
									<div class="accordion_panel">
										<p>Yes! We offer convenient Cash on Delivery (COD) services for all our bags and wallets across Pakistan so you can pay when your item arrives.</p>
									</div>
								</div>

								<div class="accordion_container">
									<div class="accordion d-flex flex-row align-items-center active"><div>What is your return policy?</div></div>
									<div class="accordion_panel">
										<p>We offer a hassle-free 7-day return policy. If you are not completely satisfied with your purchase, you can return or exchange the item, provided it is unused and in its original packaging.</p>
									</div>
								</div>

							</div>

						</div>
					</div>
				</div>
			</div>
		</div>
	</div>

@endsection

@push('scripts')
<script src="{{ asset('frontend/js/contact_custom.js') }}"></script>
@endpush
