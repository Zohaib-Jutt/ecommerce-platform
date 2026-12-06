<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Schema;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Schema::defaultStringLength(191);

        \Illuminate\Support\Facades\View::composer(['frontend.partials.header', 'frontend.partials.menu'], function ($view) {
            $view->with('globalCategories', \App\Models\Category::with('subcategories')->latest()->get());
        });

        \Illuminate\Support\Facades\View::composer('frontend.*', function ($view) {
            $settings = \App\Models\Setting::whereIn('key', ['page_banner', 'newsletter_banner'])->pluck('value', 'key');
            $view->with('globalPageBanner', $settings['page_banner'] ?? null);
            $view->with('globalNewsletterBanner', $settings['newsletter_banner'] ?? null);
        });
    }
}
