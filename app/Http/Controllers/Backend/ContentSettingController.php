<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Setting;
use Illuminate\Support\Facades\Storage;

class ContentSettingController extends Controller
{
    public function index()
    {
        // Retrieve existing settings
        $settings = Setting::whereIn('key', [
            'home_slider', 'home_promo', 'page_banner', 'newsletter_banner'
        ])->pluck('value', 'key');

        $homeSlider = isset($settings['home_slider']) ? json_decode($settings['home_slider'], true) : [];
        $homePromo = isset($settings['home_promo']) ? json_decode($settings['home_promo'], true) : [];
        $pageBanner = $settings['page_banner'] ?? null;
        $newsletterBanner = $settings['newsletter_banner'] ?? null;

        return view('backend.content_settings.index', compact('homeSlider', 'homePromo', 'pageBanner', 'newsletterBanner'));
    }

    public function update(Request $request)
    {
        // Handle Home Slider
        if ($request->has('slider')) {
            $existingSlider = Setting::where('key', 'home_slider')->first();
            $existingSliderData = $existingSlider ? json_decode($existingSlider->value, true) : [];

            $sliderData = [];
            foreach ($request->input('slider') as $index => $data) {
                $imagePath = $existingSliderData[$index]['image'] ?? null;
                if ($request->hasFile("slider.{$index}.image")) {
                    if ($imagePath && Storage::disk('public')->exists($imagePath)) {
                        Storage::disk('public')->delete($imagePath);
                    }
                    $imagePath = $request->file("slider.{$index}.image")->store('content', 'public');
                }
                
                $sliderData[] = [
                    'subtitle' => $data['subtitle'] ?? '',
                    'title' => $data['title'] ?? '',
                    'btn_text' => $data['btn_text'] ?? 'Stay Tuned',
                    'btn_link' => $data['btn_link'] ?? '#',
                    'image' => $imagePath
                ];
            }
            Setting::updateOrCreate(['key' => 'home_slider'], ['value' => json_encode($sliderData)]);
        }

        // Handle Home Promo
        if ($request->has('promo')) {
            $existingPromo = Setting::where('key', 'home_promo')->first();
            $existingPromoData = $existingPromo ? json_decode($existingPromo->value, true) : [];

            $promoData = [];
            foreach ($request->input('promo') as $index => $data) {
                $imagePath = $existingPromoData[$index]['image'] ?? null;
                if ($request->hasFile("promo.{$index}.image")) {
                    if ($imagePath && Storage::disk('public')->exists($imagePath)) {
                        Storage::disk('public')->delete($imagePath);
                    }
                    $imagePath = $request->file("promo.{$index}.image")->store('content', 'public');
                }

                $promoData[] = [
                    'price_text' => $data['price_text'] ?? '',
                    'title' => $data['title'] ?? '',
                    'text' => $data['text'] ?? '',
                    'btn_text' => $data['btn_text'] ?? 'Stay Tuned',
                    'btn_link' => $data['btn_link'] ?? '#',
                    'image' => $imagePath
                ];
            }
            Setting::updateOrCreate(['key' => 'home_promo'], ['value' => json_encode($promoData)]);
        }

        // Handle Page Banner
        if ($request->hasFile('page_banner')) {
            $existing = Setting::where('key', 'page_banner')->first();
            if ($existing && Storage::disk('public')->exists($existing->value)) {
                Storage::disk('public')->delete($existing->value);
            }
            $path = $request->file('page_banner')->store('content', 'public');
            Setting::updateOrCreate(['key' => 'page_banner'], ['value' => $path]);
        }

        // Handle Newsletter Banner
        if ($request->hasFile('newsletter_banner')) {
            $existing = Setting::where('key', 'newsletter_banner')->first();
            if ($existing && Storage::disk('public')->exists($existing->value)) {
                Storage::disk('public')->delete($existing->value);
            }
            $path = $request->file('newsletter_banner')->store('content', 'public');
            Setting::updateOrCreate(['key' => 'newsletter_banner'], ['value' => $path]);
        }

        return redirect()->route('admin.content-settings.index')->with('success', 'Content settings updated successfully!');
    }
}
