<?php

namespace App\Http\Controllers\Backend;

use App\Http\Controllers\Controller;
use App\Models\Order;
use Illuminate\Http\Request;

class OrderController extends Controller
{
    public function index()
    {
        $orders = Order::latest()->get();
        return view('backend.orders.index', compact('orders'));
    }

    public function show(Order $order)
    {
        $order->load('items');
        return view('backend.orders.show', compact('order'));
    }

    public function updateStatus(Request $request, Order $order)
    {
        $request->validate([
            'order_status' => 'required|in:pending,processing,completed,cancelled'
        ]);

        if ($order->order_status !== $request->order_status) {
            $order->update([
                'order_status' => $request->order_status
            ]);
            
            $order->load('items');

            try {
                \Illuminate\Support\Facades\Mail::to($order->email)->send(new \App\Mail\OrderStatusUpdated($order));
            } catch (\Exception $e) {
                \Illuminate\Support\Facades\Log::error('Failed to send order status email: ' . $e->getMessage());
            }
        }

        return back()->with('success', 'Order status updated successfully.');
    }

    public function destroy(Order $order)
    {
        $order->delete();
        return back()->with('success', 'Order deleted successfully.');
    }

    public function receipt(Order $order)
    {
        $order->load('items');
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('backend.orders.receipt', compact('order'));
        return $pdf->download('Receipt_' . $order->order_number . '.pdf');
    }

    public function export(Request $request)
    {
        $startDate = $request->input('start_date');
        $endDate = $request->input('end_date');
        
        return \Maatwebsite\Excel\Facades\Excel::download(new \App\Exports\OrdersExport($startDate, $endDate), 'Orders_' . now()->format('Y-m-d') . '.xlsx');
    }
}
