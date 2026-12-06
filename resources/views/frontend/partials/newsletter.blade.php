	<!-- Newsletter -->

	<div class="newsletter">
		<div class="newsletter_content">
			<div class="newsletter_image" style="background-image:url({{ !empty($globalNewsletterBanner) ? asset('storage/' . $globalNewsletterBanner) : asset('frontend/images/newsletter.jpg') }})"></div>
			<div class="container">
				<div class="row">
					<div class="col">
						<div class="section_title_container text-center">
							<div class="section_subtitle">only the best</div>
							<div class="section_title">subscribe to our newsletter</div>
						</div>
					</div>
				</div>
				<div class="row newsletter_container">
					<div class="col-lg-10 offset-lg-1">
                        @if(session('newsletter_success'))
                            <div class="alert alert-success text-center" style="margin-bottom: 20px;">
                                {{ session('newsletter_success') }}
                            </div>
                        @endif
                        @if($errors->has('email'))
                            <div class="alert alert-danger text-center" style="margin-bottom: 20px;">
                                {{ $errors->first('email') }}
                            </div>
                        @endif
						<div class="newsletter_form_container">
							<form action="{{ route('subscribe') }}" method="POST">
                                @csrf
								<input type="email" name="email" class="newsletter_input" required="required" placeholder="E-mail here">
								<button type="submit" class="newsletter_button">subscribe</button>
							</form>
						</div>
						<div class="newsletter_text">Stay updated with our latest products, exclusive offers, and trendy collections. Join our community today!</div>
					</div>
				</div>
			</div>
		</div>
	</div>
