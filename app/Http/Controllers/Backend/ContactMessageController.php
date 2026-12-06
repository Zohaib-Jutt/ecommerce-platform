<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\ContactMessage;

class ContactMessageController extends Controller
{
    public function index()
    {
        $messages = ContactMessage::latest()->get();
        // Mark as read when viewing
        ContactMessage::where('is_read', false)->update(['is_read' => true]);
        
        return view('backend.contacts.index', compact('messages'));
    }

    public function destroy(ContactMessage $contact)
    {
        $contact->delete();
        return redirect()->back()->with('success', 'Message deleted successfully.');
    }
}
