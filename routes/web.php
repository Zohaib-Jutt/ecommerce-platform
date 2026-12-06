<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FrontendController;
use App\Http\Controllers\Frontend\CartController;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "web" middleware group. Make something great!
|
*/

Route::get('/', [FrontendController::class, 'index'])->name('home');
Route::get('/categories', [FrontendController::class, 'categories'])->name('categories');
Route::get('/product/{slug}', [FrontendController::class, 'product'])->name('product');
Route::post('/product/{product_id}/feedback', [FrontendController::class, 'storeFeedback'])->name('feedback.store');
Route::get('/cart', [CartController::class, 'index'])->name('cart');
Route::post('/cart/add', [CartController::class, 'add'])->name('cart.add');
Route::post('/cart/update', [CartController::class, 'update'])->name('cart.update');
Route::post('/cart/remove', [CartController::class, 'remove'])->name('cart.remove');
Route::get('/checkout', [FrontendController::class, 'checkout'])->name('checkout');
Route::post('/checkout', [FrontendController::class, 'storeCheckout'])->name('checkout.store');
Route::get('/checkout/success', [FrontendController::class, 'checkoutSuccess'])->name('checkout.success');
Route::get('/contact', [FrontendController::class, 'contact'])->name('contact');
Route::post('/contact', [FrontendController::class, 'storeContact'])->name('contact.store');
Route::post('/subscribe', [FrontendController::class, 'subscribe'])->name('subscribe');
Route::get('/search/ajax', [FrontendController::class, 'ajaxSearch'])->name('search.ajax');

// Backend Routes
Route::prefix('admin')->name('admin.')->group(function () {
    
    // Auth Routes
    Route::get('/login', [\App\Http\Controllers\Backend\AuthController::class, 'showLoginForm'])->name('login');
    Route::post('/login', [\App\Http\Controllers\Backend\AuthController::class, 'login']);
    Route::post('/logout', [\App\Http\Controllers\Backend\AuthController::class, 'logout'])->name('logout');

    // Protected Admin Routes
    Route::middleware('auth')->group(function () {
        Route::get('/dashboard', function () {
            $totalProducts = \App\Models\Product::count();
            $subscriberCount = \App\Models\Subscriber::count();
            $newMessages = \App\Models\ContactMessage::where('is_read', false)->count();
            $pendingOrders = \App\Models\Order::where('order_status', 'pending')->count();
            $processingOrders = \App\Models\Order::where('order_status', 'processing')->count();
            $completedOrders = \App\Models\Order::where('order_status', 'completed')->count();
            $cancelledOrders = \App\Models\Order::where('order_status', 'cancelled')->count();
            $totalSales = \App\Models\Order::where('order_status', '!=', 'cancelled')->sum('total');
            $recentOrders = \App\Models\Order::latest()->take(5)->get();
            $recentSubscribers = \App\Models\Subscriber::latest()->take(5)->get();

            // Monthly sales data for chart (last 6 months)
            $monthlySales = [];
            $monthlyOrders = [];
            $monthLabels = [];
            for ($i = 5; $i >= 0; $i--) {
                $date = now()->subMonths($i);
                $monthLabels[] = $date->format('M Y');
                $monthlySales[] = \App\Models\Order::where('order_status', '!=', 'cancelled')
                    ->whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->sum('total');
                $monthlyOrders[] = \App\Models\Order::whereYear('created_at', $date->year)
                    ->whereMonth('created_at', $date->month)
                    ->count();
            }

            return view('backend.dashboard', compact(
                'totalProducts', 'subscriberCount', 'newMessages',
                'pendingOrders', 'processingOrders', 'completedOrders', 'cancelledOrders',
                'totalSales', 'recentOrders', 'recentSubscribers',
                'monthlySales', 'monthlyOrders', 'monthLabels'
            ));
        })->name('dashboard');

        Route::resource('categories', \App\Http\Controllers\Backend\CategoryController::class);
        Route::resource('subcategories', \App\Http\Controllers\Backend\SubcategoryController::class);
        Route::resource('products', \App\Http\Controllers\Backend\ProductController::class);
        Route::delete('product-images/{image}', [\App\Http\Controllers\Backend\ProductController::class, 'destroyImage'])->name('product-images.destroy');
        Route::resource('galleries', \App\Http\Controllers\Backend\GalleryController::class);

        // Feedbacks
        Route::get('feedbacks', [\App\Http\Controllers\Backend\FeedbackController::class, 'index'])->name('feedbacks.index');
        Route::post('feedbacks/{feedback}/toggle-approved', [\App\Http\Controllers\Backend\FeedbackController::class, 'toggleApproved'])->name('feedbacks.toggle-approved');
        Route::post('feedbacks/{feedback}/toggle-featured', [\App\Http\Controllers\Backend\FeedbackController::class, 'toggleFeatured'])->name('feedbacks.toggle-featured');
        Route::delete('feedbacks/{feedback}', [\App\Http\Controllers\Backend\FeedbackController::class, 'destroy'])->name('feedbacks.destroy');

        // Subscribers
        Route::get('subscribers', [\App\Http\Controllers\Backend\SubscriberController::class, 'index'])->name('subscribers.index');
        Route::delete('subscribers/{subscriber}', [\App\Http\Controllers\Backend\SubscriberController::class, 'destroy'])->name('subscribers.destroy');

        // Contacts
        Route::resource('contacts', \App\Http\Controllers\Backend\ContactMessageController::class)->only(['index', 'destroy']);

        // Orders
        Route::get('orders/export', [\App\Http\Controllers\Backend\OrderController::class, 'export'])->name('orders.export');
        Route::resource('orders', \App\Http\Controllers\Backend\OrderController::class)->only(['index', 'show', 'destroy']);
        Route::post('orders/{order}/status', [\App\Http\Controllers\Backend\OrderController::class, 'updateStatus'])->name('orders.updateStatus');
        Route::get('orders/{order}/receipt', [\App\Http\Controllers\Backend\OrderController::class, 'receipt'])->name('orders.receipt');

        // Settings
        Route::get('settings', [\App\Http\Controllers\Backend\SettingController::class, 'index'])->name('settings.index');
        Route::post('settings/password', [\App\Http\Controllers\Backend\SettingController::class, 'updatePassword'])->name('settings.password');
        Route::post('settings/general', [\App\Http\Controllers\Backend\SettingController::class, 'updateGeneral'])->name('settings.general');
        
        // Content Settings
        Route::get('content-settings', [\App\Http\Controllers\Backend\ContentSettingController::class, 'index'])->name('content-settings.index');
        Route::post('content-settings', [\App\Http\Controllers\Backend\ContentSettingController::class, 'update'])->name('content-settings.update');
    });
});
