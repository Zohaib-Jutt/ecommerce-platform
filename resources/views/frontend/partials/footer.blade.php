	<!-- Footer -->

	<footer class="footer">
		<div class="container">
			<div class="row">
				<div class="col text-center">
					<div class="footer_logo"><a href="#"><img src="{{ asset('frontend/images/bn-logo.png') }}" alt="BN Traders" style="height: 220px;"></a></div>
					<nav class="footer_nav">
						<ul>
							<li><a href="{{ route('home') }}">home</a></li>
							<li><a href="{{ route('categories') }}">shop</a></li>
							<li><a href="{{ route('contact') }}">contact</a></li>
							<li><a href="{{ route('admin.dashboard') }}">admin</a></li>
						</ul>
					</nav>
					<div class="footer_social">
						<ul>
							<li><a href="#"><i class="fa fa-pinterest" aria-hidden="true"></i></a></li>
							<li><a href="#"><i class="fa fa-linkedin" aria-hidden="true"></i></a></li>
							<li><a href="#"><i class="fa fa-instagram" aria-hidden="true"></i></a></li>
							<li><a href="#"><i class="fa fa-reddit-alien" aria-hidden="true"></i></a></li>
							<li><a href="#"><i class="fa fa-twitter" aria-hidden="true"></i></a></li>
						</ul>
					</div>
					<div class="copyright">
Copyright &copy;<script>document.write(new Date().getFullYear());</script> All rights reserved | BN Traders
</div>
				</div>
			</div>
		</div>
	</footer>
