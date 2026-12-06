	<!-- Header -->

	<header class="header">
		<div class="header_inner d-flex flex-row align-items-center justify-content-start">
			<div class="logo"><a href="#"><img src="{{ asset('frontend/images/bn-logo.png') }}" alt="BN Traders" class="navbar-logo"></a></div>
			<style>
                .navbar-logo {
                    height: 150px;
                    /* Removed margin-top for better vertical centering */
                }
                @media (max-width: 767px) {
                    .navbar-logo {
                        height: 80px; /* Adjusted size for mobile */
                    }
                }
                .nav-dropdown { position: relative; }
                .nav-dropdown .dropdown-menu-custom {
                    display: none;
                    position: absolute;
                    top: 100%;
                    left: 0;
                    background: #fff;
                    min-width: 180px;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                    z-index: 1000;
                    padding: 10px 0;
                    margin: 0;
                    list-style: none;
                }
                .nav-dropdown:hover .dropdown-menu-custom {
                    display: block;
                }
                .nav-dropdown .dropdown-menu-custom li {
                    display: block;
                    margin: 0;
                    position: relative;
                }
                .sub-dropdown-menu-custom {
                    display: none;
                    position: absolute;
                    top: 0;
                    left: 100%;
                    background: #fff;
                    min-width: 180px;
                    box-shadow: 0 4px 10px rgba(0,0,0,0.1);
                    z-index: 1000;
                    padding: 10px 0;
                    margin: 0;
                    list-style: none;
                }
                .nav-dropdown .dropdown-menu-custom li:hover > .sub-dropdown-menu-custom {
                    display: block;
                }
                .nav-dropdown .dropdown-menu-custom li a {
                    padding: 10px 20px;
                    display: block;
                    color: #333;
                    font-size: 12px;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                }
                .nav-dropdown .dropdown-menu-custom li a:hover {
                    background: #f8f9fa;
                    color: #937c6f;
                }
            </style>
            <nav class="main_nav">
				<ul>
					<li><a href="{{ route('home') }}">Home</a></li>
					<li><a href="{{ route('categories') }}">Shop</a></li>
					<li class="nav-dropdown">
						<a href="#" style="cursor:default;">Categories <i class="fa fa-angle-down"></i></a>
						<ul class="dropdown-menu-custom">
                            @foreach($globalCategories as $category)
							    <li>
                                    <a href="{{ route('categories', ['category' => $category->slug]) }}">
                                        {{ $category->name }}
                                        @if($category->subcategories->count() > 0)
                                            <i class="fa fa-angle-right" style="float:right;"></i>
                                        @endif
                                    </a>
                                    @if($category->subcategories->count() > 0)
                                        <ul class="sub-dropdown-menu-custom">
                                            @foreach($category->subcategories as $sub)
                                                <li><a href="{{ route('categories', ['category' => $sub->slug]) }}">{{ $sub->name }}</a></li>
                                            @endforeach
                                        </ul>
                                    @endif
                                </li>
                            @endforeach
						</ul>
					</li>
					<li><a href="{{ route('contact') }}">Contact</a></li>
				</ul>
			</nav>
			<div class="header_content ml-auto">
				<div class="search header_search" style="position: relative;">
					<form action="{{ route('categories') }}" method="GET">
						<input type="search" name="q" class="search_input live_search_input" required="required" autocomplete="off" placeholder="Search products...">
						<button type="submit" id="search_button" class="search_button"><img src="{{ asset('frontend/images/magnifying-glass.svg') }}" alt=""></button>
					</form>
                    <div class="live_search_results" style="display:none; position:absolute; top:100%; left:0; width:300px; background:#fff; z-index:9999; box-shadow:0 4px 10px rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden; margin-top: 5px;">
                        <!-- Results injected here via JS -->
                    </div>
				</div>
				<div class="shopping">
					<!-- Cart -->
					<a href="{{ route('cart') }}">
						<div class="cart">
							<img src="{{ asset('frontend/images/shopping-bag.svg') }}" alt="">
							<div class="cart_num_container">
								<div class="cart_num_inner">
                                    @php
                                        $cartCount = session()->has('cart') ? array_sum(array_column(session('cart'), 'quantity')) : 0;
                                    @endphp
									<div class="cart_num" id="cart-count">{{ $cartCount }}</div>
								</div>
							</div>
						</div>
					</a>
				</div>
			</div>

			<div class="burger_container d-flex flex-column align-items-center justify-content-around menu_mm"><div></div><div></div><div></div></div>
		</div>
	</header>
