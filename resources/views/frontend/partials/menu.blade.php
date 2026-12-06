	<!-- Menu -->

	<div class="menu d-flex flex-column align-items-start justify-content-start text-left menu_mm trans_400">
		<div class="menu_close_container"><div class="menu_close"><div></div><div></div></div></div>
		<div class="logo menu_mm"><a href="#"><img src="{{ asset('frontend/images/bn-logo.png') }}" alt="BN Traders" style="height: 50px;"></a></div>
		<div class="search" style="position: relative;">
			<form action="{{ route('categories') }}" method="GET">
				<input type="search" name="q" class="search_input menu_mm live_search_input" required="required" autocomplete="off" placeholder="Search products...">
				<button type="submit" id="search_button_menu" class="search_button menu_mm"><img class="menu_mm" src="{{ asset('frontend/images/magnifying-glass.svg') }}" alt=""></button>
			</form>
            <div class="live_search_results" style="display:none; position:absolute; top:100%; left:0; width:100%; background:#fff; z-index:9999; box-shadow:0 4px 10px rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden; margin-top: 5px; max-height: 250px; overflow-y: auto;">
                <!-- Results injected here via JS -->
            </div>
		</div>
		<nav class="menu_nav">
			<ul class="menu_mm">
				<li class="menu_mm"><a href="{{ route('home') }}">Home</a></li>
				<li class="menu_mm"><a href="{{ route('categories') }}">Shop</a></li>
                <li class="menu_mm" style="padding-top:10px; font-weight:bold;">Categories:</li>
                @foreach($globalCategories as $category)
				    <li class="menu_mm" style="padding-left:15px; margin-bottom: 5px;">
                        @if($category->subcategories->count() > 0)
                            <div style="display: flex; justify-content: space-between; align-items: center;" class="menu_mm">
                                <a href="{{ route('categories', ['category' => $category->slug]) }}" class="menu_mm" style="display: block; flex-grow: 1;">
                                    {{ $category->name }}
                                </a>
                                <i class="fa fa-caret-right caret-icon sidebar-category-toggle menu_mm" aria-hidden="true" style="padding: 10px; margin-right: -10px; cursor: pointer; color: #a58e7b; width: 30px; text-align: center;"></i>
                            </div>
                            <ul class="sidebar-subcategory-list menu_mm" style="display: none; padding: 10px 15px; background: rgba(0,0,0,0.02); border-radius: 5px; list-style: none; margin-top: 8px;">
                                @foreach($category->subcategories as $sub)
                                    <li class="menu_mm" style="margin-bottom: 8px;">
                                        <a href="{{ route('categories', ['category' => $sub->slug]) }}" class="menu_mm" style="font-size: 14px; color: #555;">
                                            <i class="fa fa-angle-right menu_mm" aria-hidden="true" style="margin-right: 5px; font-size: 12px; color: #a58e7b;"></i> {{ $sub->name }}
                                        </a>
                                    </li>
                                @endforeach
                            </ul>
                        @else
                            <a href="{{ route('categories', ['category' => $category->slug]) }}" class="menu_mm" style="display: block;">
                                <i class="fa fa-angle-right menu_mm" aria-hidden="true" style="margin-right: 5px; color: #a58e7b; width: 10px; text-align: center;"></i>
                                {{ $category->name }}
                            </a>
                        @endif
                    </li>
                @endforeach
				<li class="menu_mm" style="padding-top:10px;"><a href="{{ route('contact') }}">Contact</a></li>
			</ul>
		</nav>
	</div>

<script>
    document.addEventListener("DOMContentLoaded", function() {
        var toggles = document.querySelectorAll('.sidebar-category-toggle');
        toggles.forEach(function(toggle) {
            toggle.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation(); // Prevent the menu from closing
                
                var icon = this;
                var list = this.parentElement.nextElementSibling;
                
                if (list.style.display === 'none' || list.style.display === '') {
                    list.style.display = 'block';
                    if (icon) {
                        icon.classList.remove('fa-caret-right');
                        icon.classList.add('fa-caret-down');
                    }
                } else {
                    list.style.display = 'none';
                    if (icon) {
                        icon.classList.remove('fa-caret-down');
                        icon.classList.add('fa-caret-right');
                    }
                }
            });
        });
    });
</script>
