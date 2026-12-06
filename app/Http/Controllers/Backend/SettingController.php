<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Setting;
use Illuminate\Support\Facades\Hash;

class SettingController extends Controller
{
    public function index()
    {
        $shippingCharge = Setting::where('key', 'shipping_charge')->value('value') ?? 0;
        return view('backend.settings.index', compact('shippingCharge'));
    }

    public function updatePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|min:8|confirmed',
        ]);

        $user = auth()->user();

        if (!Hash::check($request->current_password, $user->password)) {
            return back()->with('error', 'Current password does not match!');
        }

        $user->update([
            'password' => Hash::make($request->new_password)
        ]);

        return back()->with('success', 'Password changed successfully!');
    }

    public function updateGeneral(Request $request)
    {
        $request->validate([
            'shipping_charge' => 'required|numeric|min:0',
        ]);

        Setting::updateOrCreate(
            ['key' => 'shipping_charge'],
            ['value' => $request->shipping_charge]
        );

        return back()->with('success', 'Settings updated successfully!');
    }
}
