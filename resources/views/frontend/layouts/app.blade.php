<!DOCTYPE html>
<html lang="en">
<head>
<title>@yield('title', 'BN Traders')</title>
<meta charset="utf-8">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="description" content="BN Traders shop project">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" type="text/css" href="{{ asset('frontend/styles/bootstrap4/bootstrap.min.css') }}">
<link href="{{ asset('frontend/plugins/font-awesome-4.7.0/css/font-awesome.min.css') }}" rel="stylesheet" type="text/css">
@stack('styles')
<link rel="apple-touch-icon" sizes="180x180" href="{{ asset('favicon/apple-touch-icon.png') }}?v=2">
<link rel="icon" type="image/png" sizes="32x32" href="{{ asset('favicon/favicon-32x32.png') }}?v=2">
<link rel="icon" type="image/png" sizes="16x16" href="{{ asset('favicon/favicon-16x16.png') }}?v=2">
<link rel="manifest" href="{{ asset('favicon/site.webmanifest') }}?v=2">
</head>
<body>

<div class="super_container">
	
	<!-- Header -->
	@include('frontend.partials.header')

	<!-- Menu -->
	@include('frontend.partials.menu')

	<!-- Content -->
	@yield('content')

	<!-- Newsletter -->
	@include('frontend.partials.newsletter')

	<!-- Footer -->
	@include('frontend.partials.footer')

</div>

<script src="{{ asset('frontend/js/jquery-3.2.1.min.js') }}"></script>
<script src="{{ asset('frontend/styles/bootstrap4/popper.js') }}"></script>
<script src="{{ asset('frontend/styles/bootstrap4/bootstrap.min.js') }}"></script>
<script src="{{ asset('frontend/plugins/easing/easing.js') }}"></script>
<script src="{{ asset('frontend/plugins/parallax-js-master/parallax.min.js') }}"></script>
@stack('scripts')
<script>
    $(document).ready(function() {
        let debounceTimer;
        const $searchInputs = $('.live_search_input');

        $searchInputs.on('input', function() {
            clearTimeout(debounceTimer);
            const $input = $(this);
            const term = $input.val();
            // Find the closest wrapper and get the results container
            const $searchResults = $input.closest('form').siblings('.live_search_results');

            if (term.length < 2) {
                $searchResults.hide().empty();
                return;
            }

            debounceTimer = setTimeout(function() {
                $.ajax({
                    url: '{{ route("search.ajax") }}',
                    method: 'GET',
                    data: { term: term },
                    success: function(response) {
                        $searchResults.empty();
                        if (response.length > 0) {
                            let html = '<ul style="list-style: none; padding: 0; margin: 0;">';
                            response.forEach(function(product) {
                                let imgUrl = product.images.length > 0 
                                    ? '/storage/' + product.images[0].image_path 
                                    : '{{ asset("frontend/images/product_1.jpg") }}';
                                let productUrl = '/product/' + product.slug;
                                
                                html += `
                                    <li style="border-bottom: 1px solid #eee;">
                                        <a href="${productUrl}" style="display: flex; align-items: center; padding: 10px; text-decoration: none; color: #333; transition: background 0.3s;">
                                            <img src="${imgUrl}" style="width: 50px; height: 50px; object-fit: cover; margin-right: 15px; border-radius: 3px;" alt="${product.name}">
                                            <div style="flex-grow: 1;">
                                                <h6 style="margin: 0; font-size: 14px; color: #333; font-weight: 600;">${product.name}</h6>
                                                <span style="font-size: 12px; color: #999;">PKR ${parseFloat(product.price).toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
                                            </div>
                                        </a>
                                    </li>
                                `;
                            });
                            html += '</ul>';
                            $searchResults.html(html).show();

                            // Add hover effect dynamically
                            $searchResults.find('a').hover(
                                function() { $(this).css('background', '#f8f9fa'); },
                                function() { $(this).css('background', 'transparent'); }
                            );
                        } else {
                            $searchResults.html('<div style="padding: 15px; text-align: center; color: #999; font-size: 14px;">No products found</div>').show();
                        }
                    }
                });
            }, 300); // 300ms debounce
        });

        // Hide results when clicking outside
        $(document).on('click', function(e) {
            if (!$(e.target).closest('.header_search, .search').length) {
                $('.live_search_results').hide();
            }
        });

        // Show results when focusing input if it has value
        $searchInputs.on('focus', function() {
            const $searchResults = $(this).closest('form').siblings('.live_search_results');
            if ($(this).val().length >= 2 && $searchResults.children().length > 0) {
                $searchResults.show();
            }
        });
    });
</script>
</body>
</html>
