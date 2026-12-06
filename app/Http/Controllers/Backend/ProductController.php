<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Product;
use App\Models\Subcategory;
use App\Models\ProductImage;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class ProductController extends Controller
{
    public function index()
    {
        $products = Product::with(['subcategory.category', 'images'])->latest()->get();
        return view('backend.products.index', compact('products'));
    }

    public function create()
    {
        $subcategories = Subcategory::with('category')->get();
        return view('backend.products.create', compact('subcategories'));
    }

    public function store(Request $request)
    {
        $request->validate([
            'subcategory_id' => 'required|exists:subcategories,id',
            'name' => 'required|unique:products,name',
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'images' => 'required|array|min:1',
            'images.*' => 'image|max:2048',
            'sale_percentage' => 'nullable|integer|min:1|max:100',
        ]);

        $data = $request->except(['images']);
        $data['slug'] = Str::slug($request->name);
        $data['is_on_sale'] = $request->has('is_on_sale');
        $data['is_featured'] = $request->has('is_featured');
        $data['has_sizes'] = $request->has('has_sizes');
        $data['has_colors'] = $request->has('has_colors');
        $data['in_stock'] = $request->has('in_stock');

        $product = Product::create($data);

        if ($request->has('has_sizes') && $request->has('sizes')) {
            foreach ($request->sizes as $sizeData) {
                if (!empty($sizeData['size'])) {
                    $product->sizes()->create([
                        'size' => $sizeData['size'],
                        'details' => $sizeData['details'] ?? null,
                    ]);
                }
            }
        }

        if ($request->has('has_colors') && $request->has('colors')) {
            foreach ($request->colors as $colorData) {
                if (!empty($colorData['name'])) {
                    $product->colors()->create([
                        'name' => $colorData['name'],
                        'color_code' => $colorData['color_code'] ?? null,
                    ]);
                }
            }
        }

        if ($request->hasFile('images')) {
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => $index === 0 ? true : false
                ]);
            }
        }

        return redirect()->route('admin.products.index')->with('success', 'Product created successfully.');
    }

    public function edit(Product $product)
    {
        $product->load(['sizes', 'colors']);
        $subcategories = Subcategory::with('category')->get();
        return view('backend.products.edit', compact('product', 'subcategories'));
    }

    public function update(Request $request, Product $product)
    {
        $request->validate([
            'subcategory_id' => 'required|exists:subcategories,id',
            'name' => 'required|unique:products,name,' . $product->id,
            'description' => 'nullable|string',
            'price' => 'required|numeric|min:0',
            'images' => 'nullable|array',
            'images.*' => 'image|max:2048',
            'sale_percentage' => 'nullable|integer|min:1|max:100',
        ]);

        $data = $request->except(['images']);
        $data['slug'] = Str::slug($request->name);
        $data['is_on_sale'] = $request->has('is_on_sale');
        $data['is_featured'] = $request->has('is_featured');
        $data['has_sizes'] = $request->has('has_sizes');
        $data['has_colors'] = $request->has('has_colors');
        $data['in_stock'] = $request->has('in_stock');

        $product->update($data);

        if ($request->has('has_sizes') && $request->has('sizes')) {
            $product->sizes()->delete();
            foreach ($request->sizes as $sizeData) {
                if (!empty($sizeData['size'])) {
                    $product->sizes()->create([
                        'size' => $sizeData['size'],
                        'details' => $sizeData['details'] ?? null,
                    ]);
                }
            }
        } elseif (!$request->has('has_sizes')) {
            $product->sizes()->delete();
        }

        if ($request->has('has_colors') && $request->has('colors')) {
            $product->colors()->delete();
            foreach ($request->colors as $colorData) {
                if (!empty($colorData['name'])) {
                    $product->colors()->create([
                        'name' => $colorData['name'],
                        'color_code' => $colorData['color_code'] ?? null,
                    ]);
                }
            }
        } elseif (!$request->has('has_colors')) {
            $product->colors()->delete();
        }

        if ($request->hasFile('images')) {
            $hasExistingImages = $product->images()->count() > 0;
            // Upload new images
            foreach ($request->file('images') as $index => $image) {
                $path = $image->store('products', 'public');
                ProductImage::create([
                    'product_id' => $product->id,
                    'image_path' => $path,
                    'is_primary' => !$hasExistingImages && $index === 0 ? true : false
                ]);
            }
        }

        return redirect()->route('admin.products.index')->with('success', 'Product updated successfully.');
    }

    public function destroy(Product $product)
    {
        foreach ($product->images as $image) {
            Storage::disk('public')->delete($image->image_path);
        }
        $product->delete();
        return redirect()->route('admin.products.index')->with('success', 'Product deleted successfully.');
    }

    public function destroyImage($id)
    {
        $image = ProductImage::findOrFail($id);
        Storage::disk('public')->delete($image->image_path);
        
        // If this was primary and there are other images, make the first of the remaining primary
        $productId = $image->product_id;
        $wasPrimary = $image->is_primary;
        $image->delete();

        if ($wasPrimary) {
            $nextImage = ProductImage::where('product_id', $productId)->first();
            if ($nextImage) {
                $nextImage->is_primary = true;
                $nextImage->save();
            }
        }

        return redirect()->back()->with('success', 'Image removed successfully.');
    }
}
