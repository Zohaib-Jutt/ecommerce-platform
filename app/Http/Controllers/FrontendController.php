<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use App\Models\Product;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Gallery;
use Illuminate\Support\Facades\Mail;
use App\Mail\OrderConfirmation;

class FrontendController extends Controller
{
    public function index()
    {
        $categories = Category::latest()->take(3)->get();
        $featuredProducts = Product::with(['images', 'feedbacks' => function($q) {
            $q->where('is_approved', true);
        }])->where('is_featured', true)->latest()->take(6)->get();
        $latestProducts = Product::with(['images', 'feedbacks' => function($q) {
            $q->where('is_approved', true);
        }])->latest()->take(6)->get();
        $featuredFeedbacks = \App\Models\ProductFeedback::with('product')->where('is_featured', true)->where('is_approved', true)->get();
        $subcategories = \App\Models\Subcategory::inRandomOrder()->take(6)->get();
        $galleries = Gallery::where('is_active', true)->orderBy('sort_order', 'asc')->get();
        
        $settings = \App\Models\Setting::whereIn('key', ['home_slider', 'home_promo'])->pluck('value', 'key');
        $homeSlider = isset($settings['home_slider']) ? json_decode($settings['home_slider'], true) : [];
        $homePromo = isset($settings['home_promo']) ? json_decode($settings['home_promo'], true) : [];

        return view('frontend.pages.home', compact('categories', 'subcategories', 'featuredProducts', 'latestProducts', 'featuredFeedbacks', 'galleries', 'homeSlider', 'homePromo'));
    }

    public function categories(Request $request)
    {
        $categories = Category::with('subcategories')->get();
        
        $query = Product::with(['images', 'feedbacks' => function($q) {
            $q->where('is_approved', true);
        }])->latest();
        
        $currentCategory = null;
        $currentSubcategory = null;
        if ($request->has('category')) {
            $currentCategory = Category::where('slug', $request->category)->first();
            if ($currentCategory) {
                $query->whereHas('subcategory', function($q) use ($currentCategory) {
                    $q->where('category_id', $currentCategory->id);
                });
            } else {
                $currentSubcategory = \App\Models\Subcategory::where('slug', $request->category)->first();
                if ($currentSubcategory) {
                    $query->where('subcategory_id', $currentSubcategory->id);
                }
            }
        }
        
        $products = $query->paginate(12);
        
        if ($request->has('category')) {
            $products->appends(['category' => $request->category]);
        }
        
        return view('frontend.pages.categories', compact('categories', 'products', 'currentCategory', 'currentSubcategory'));
    }

    public function product($slug)
    {
        $product = Product::with(['images', 'sizes', 'subcategory.category', 'feedbacks' => function($q) {
            $q->where('is_approved', true)->latest();
        }])->where('slug', $slug)->firstOrFail();
        $relatedProducts = Product::with('images')->where('subcategory_id', $product->subcategory_id)->where('id', '!=', $product->id)->take(3)->get();
        return view('frontend.pages.product', compact('product', 'relatedProducts'));
    }

    public function cart()
    {
        return view('frontend.pages.cart');
    }

    public function checkout()
    {
        $shippingCharge = \App\Models\Setting::where('key', 'shipping_charge')->value('value') ?? 0;
        return view('frontend.pages.checkout', compact('shippingCharge'));
    }

    public function contact()
    {
        return view('frontend.pages.contact');
    }

    public function storeContact(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'nullable|string|max:255',
            'message' => 'required|string',
        ]);

        \App\Models\ContactMessage::create($request->all());

        return redirect()->back()->with('success', 'Your message has been sent successfully. We will get back to you soon!');
    }

    public function storeFeedback(Request $request, $product_id)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'subject' => 'nullable|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'message' => 'required|string',
        ]);

        \App\Models\ProductFeedback::create([
            'product_id' => $product_id,
            'name' => $request->name,
            'email' => $request->email,
            'subject' => $request->subject,
            'rating' => $request->rating,
            'message' => $request->message,
            'is_approved' => true, // Approved by default
        ]);

        return back()->with('success', 'Your feedback has been submitted successfully.');
    }

    public function subscribe(Request $request)
    {
        $request->validate([
            'email' => 'required|email|unique:subscribers,email',
        ], [
            'email.unique' => 'This email is already subscribed to our newsletter.'
        ]);

        \App\Models\Subscriber::create([
            'email' => $request->email,
        ]);

        return back()->with('newsletter_success', 'Thank you for subscribing to our newsletter!');
    }

    public function ajaxSearch(Request $request)
    {
        $term = $request->term;
        if (!$term) {
            return response()->json([]);
        }

        $products = Product::with('images')
            ->where(function($query) use ($term) {
                $query->where('name', 'like', "%{$term}%")
                      ->orWhereHas('subcategory', function ($subQ) use ($term) {
                          $subQ->where('name', 'like', "%{$term}%")
                               ->orWhereHas('category', function ($catQ) use ($term) {
                                   $catQ->where('name', 'like', "%{$term}%");
                               });
                      });
            })
            ->latest()
            ->take(5)
            ->get();

        return response()->json($products);
    }

    public function storeCheckout(Request $request)
    {
        $cart = session()->get('cart', []);
        if (empty($cart)) {
            return redirect()->route('cart')->with('error', 'Your cart is empty.');
        }

        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|email|max:255',
            'address' => 'required|string|max:255',
            'town' => 'required|string|max:255',
            'zip_code' => 'required|string|max:20',
            'phone' => 'required|string|max:20',
            'payment_method' => 'required|string',
            'shipping_first_name' => 'required_if:is_shipping_different,1|string|max:255|nullable',
            'shipping_last_name' => 'required_if:is_shipping_different,1|string|max:255|nullable',
            'shipping_address' => 'required_if:is_shipping_different,1|string|max:255|nullable',
            'shipping_town' => 'required_if:is_shipping_different,1|string|max:255|nullable',
            'shipping_zip_code' => 'required_if:is_shipping_different,1|string|max:20|nullable',
            'shipping_phone' => 'required_if:is_shipping_different,1|string|max:20|nullable',
        ]);

        $subtotal = 0;
        foreach ($cart as $item) {
            $subtotal += $item['price'] * $item['quantity'];
        }

        $shipping = \App\Models\Setting::where('key', 'shipping_charge')->value('value') ?? 0.00;
        $total = $subtotal + $shipping;

        $order = Order::create([
            'order_number' => 'ORD-' . strtoupper(uniqid()),
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'country' => $request->country ?? 'Pakistan',
            'address' => $request->address,
            'town' => $request->town,
            'zip_code' => $request->zip_code,
            'phone' => $request->phone,
            'comment' => $request->comment,
            'subtotal' => $subtotal,
            'shipping' => $shipping,
            'total' => $total,
            'payment_method' => $request->payment_method,
            'payment_status' => 'pending',
            'order_status' => 'pending',
            'is_shipping_different' => $request->has('is_shipping_different'),
            'shipping_first_name' => $request->shipping_first_name,
            'shipping_last_name' => $request->shipping_last_name,
            'shipping_address' => $request->shipping_address,
            'shipping_town' => $request->shipping_town,
            'shipping_zip_code' => $request->shipping_zip_code,
            'shipping_phone' => $request->shipping_phone,
        ]);

        foreach ($cart as $id => $item) {
            OrderItem::create([
                'order_id' => $order->id,
                'product_id' => $item['id'],
                'product_name' => $item['name'],
                'size' => $item['size'] ?? null,
                'color' => $item['color'] ?? null,
                'price' => $item['price'],
                'original_price' => $item['original_price'] ?? $item['price'],
                'discount_percentage' => $item['sale_percentage'] ?? null,
                'quantity' => $item['quantity'],
            ]);
        }

        // Reload the order with items so we can send them in the email
        $order->load('items');

        try {
            Mail::to($order->email)->send(new OrderConfirmation($order));
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Failed to send order confirmation email: ' . $e->getMessage());
        }

        session()->forget('cart');

        return redirect()->route('checkout.success')->with('success', 'Your order has been placed successfully!');
    }

    public function checkoutSuccess()
    {
        return view('frontend.pages.checkout_success');
    }
}
