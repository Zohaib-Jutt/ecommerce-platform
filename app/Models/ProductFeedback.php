<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ProductFeedback extends Model
{
    use HasFactory;

    protected $fillable = [
        'product_id', 'name', 'email', 'subject', 'rating', 'message', 'is_approved', 'is_featured'
    ];

    public function product()
    {
        return $this->belongsTo(Product::class);
    }
}
