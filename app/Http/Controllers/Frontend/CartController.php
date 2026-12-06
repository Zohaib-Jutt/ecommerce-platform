<?php

namespace App\Http\Controllers\Frontend;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Product;

class CartController extends Controller
{
    public function index()
    {
        $cart = session()->get('cart', []);
        $shippingCharge = \App\Models\Setting::where('key', 'shipping_charge')->value('value') ?? 0;
        return view('frontend.pages.cart', compact('cart', 'shippingCharge'));
    }

    public function add(Request $request)
    {
        $request->validate([
            'product_id' => 'required|exists:products,id',
            'quantity' => 'required|integer|min:1',
            'size' => 'nullable|string',
            'color' => 'nullable|string'
        ]);

        $product = Product::with('images')->findOrFail($request->product_id);
        $cart = session()->get('cart', []);

        // Create a unique key based on product ID and selected size/color
        $cartKey = $product->id;
        if ($request->filled('size')) {
            $cartKey .= '-' . strtolower($request->size);
        }
        if ($request->filled('color')) {
            $cartKey .= '-' . strtolower($request->color);
        }

        if (isset($cart[$cartKey])) {
            $cart[$cartKey]['quantity'] += $request->quantity;
        } else {
            $imagePath = $product->images->count() > 0 ? asset('storage/' . $product->images->first()->image_path) : asset('frontend/images/no-image.png');
            
            $cart[$cartKey] = [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->is_on_sale
                    ? round($product->price - ($product->price * ($product->sale_percentage / 100)), 2)
                    : $product->price,
                'original_price' => $product->price,
                'is_on_sale' => (bool) $product->is_on_sale,
                'sale_percentage' => $product->sale_percentage,
                'quantity' => $request->quantity,
                'size' => $request->size,
                'color' => $request->color,
                'image' => $imagePath
            ];
        }

        session()->put('cart', $cart);

        // Calculate total items
        $totalItems = array_sum(array_column($cart, 'quantity'));

        return response()->json([
            'success' => true,
            'message' => 'Product added to cart successfully!',
            'cartCount' => $totalItems
        ]);
    }

    public function update(Request $request)
    {
        if($request->key && $request->quantity){
            $cart = session()->get('cart');
            if(isset($cart[$request->key])) {
                $cart[$request->key]['quantity'] = $request->quantity;
                session()->put('cart', $cart);
            }
            
            return response()->json(['success' => true]);
        }
    }

    public function remove(Request $request)
    {
        if($request->key) {
            $cart = session()->get('cart');
            if(isset($cart[$request->key])) {
                unset($cart[$request->key]);
                session()->put('cart', $cart);
            }

            $totalItems = count($cart) > 0 ? array_sum(array_column($cart, 'quantity')) : 0;

            return response()->json([
                'success' => true,
                'cartCount' => $totalItems
            ]);
        }
    }
}
