<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use App\Models\ProductFeedback;
use Illuminate\Http\Request;

class FeedbackController extends Controller
{
    public function index()
    {
        $feedbacks = ProductFeedback::with('product')->latest()->paginate(20);
        return view('backend.feedbacks.index', compact('feedbacks'));
    }

    public function toggleApproved(ProductFeedback $feedback)
    {
        $feedback->update(['is_approved' => !$feedback->is_approved]);
        return back()->with('success', 'Feedback approval status updated.');
    }

    public function toggleFeatured(ProductFeedback $feedback)
    {
        $feedback->update(['is_featured' => !$feedback->is_featured]);
        return back()->with('success', 'Feedback featured status updated.');
    }

    public function destroy(ProductFeedback $feedback)
    {
        $feedback->delete();
        return back()->with('success', 'Feedback deleted.');
    }
}
