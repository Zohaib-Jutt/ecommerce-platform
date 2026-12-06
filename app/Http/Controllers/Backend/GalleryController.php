<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use App\Models\Gallery;
use Illuminate\Http\Request;

class GalleryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $galleries = Gallery::orderBy('sort_order', 'asc')->get();
        return view('backend.galleries.index', compact('galleries'));
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        $nextSortOrder = Gallery::max('sort_order') + 1;
        return view('backend.galleries.create', compact('nextSortOrder'));
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $request->validate([
            'image' => 'required|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048',
            'is_active' => 'nullable|boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $imageName = time().'.'.$request->image->extension();  
        $request->image->move(public_path('frontend/images/carousel'), $imageName);

        $sortOrder = $request->filled('sort_order') ? $request->sort_order : (Gallery::max('sort_order') + 1);

        Gallery::create([
            'image_path' => 'frontend/images/carousel/' . $imageName,
            'is_active' => $request->has('is_active') ? true : false,
            'sort_order' => $sortOrder,
        ]);

        return redirect()->route('admin.galleries.index')->with('success', 'Image uploaded successfully.');
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        $gallery = Gallery::findOrFail($id);
        return view('backend.galleries.edit', compact('gallery'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $request->validate([
            'image' => 'nullable|image|mimes:jpeg,png,jpg,gif,svg,webp|max:2048',
            'is_active' => 'nullable|boolean',
            'sort_order' => 'nullable|integer',
        ]);

        $gallery = Gallery::findOrFail($id);

        if ($request->hasFile('image')) {
            // Delete old image if it exists and is in the uploads directory
            if (file_exists(public_path($gallery->image_path))) {
                @unlink(public_path($gallery->image_path));
            }
            
            $imageName = time().'.'.$request->image->extension();  
            $request->image->move(public_path('frontend/images/carousel'), $imageName);
            $gallery->image_path = 'frontend/images/carousel/' . $imageName;
        }

        $gallery->is_active = $request->has('is_active') ? true : false;
        $gallery->sort_order = $request->sort_order ?? 0;
        $gallery->save();

        return redirect()->route('admin.galleries.index')->with('success', 'Image updated successfully.');
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        $gallery = Gallery::findOrFail($id);
        
        if (file_exists(public_path($gallery->image_path))) {
            @unlink(public_path($gallery->image_path));
        }

        $gallery->delete();

        return redirect()->route('admin.galleries.index')->with('success', 'Image deleted successfully.');
    }
}
