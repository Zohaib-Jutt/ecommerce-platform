<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'subcategory_id', 'name', 'slug', 'description', 
        'price', 'is_on_sale', 'sale_percentage', 'is_featured', 'has_sizes', 'has_colors', 'in_stock'
    ];

    protected $casts = [
        'is_on_sale' => 'boolean',
        'is_featured' => 'boolean',
        'has_sizes' => 'boolean',
        'has_colors' => 'boolean',
        'in_stock' => 'boolean',
    ];

    public function subcategory()
    {
        return $this->belongsTo(Subcategory::class);
    }

    public function images()
    {
        return $this->hasMany(ProductImage::class);
    }

    public function sizes()
    {
        return $this->hasMany(ProductSize::class);
    }

    public function feedbacks()
    {
        return $this->hasMany(ProductFeedback::class);
    }

    public function colors()
    {
        return $this->hasMany(ProductColor::class);
    }
}
