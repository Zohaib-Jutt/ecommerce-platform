@extends('backend.layouts.app')

@section('content')
<div class="page-header">
    <h3 class="fw-bold mb-3">Orders</h3>
    <ul class="breadcrumbs mb-3">
        <li class="nav-home">
            <a href="{{ route('admin.dashboard') }}">
                <i class="icon-home"></i>
            </a>
        </li>
        <li class="separator">
            <i class="icon-arrow-right"></i>
        </li>
        <li class="nav-item">
            <a href="#">Orders List</a>
        </li>
    </ul>
</div>

<div class="row mb-3">
    <div class="col-md-12">
        <form action="{{ route('admin.orders.export') }}" method="GET" class="d-flex align-items-end justify-content-end gap-3">
            <div>
                <label for="start_date" class="form-label mb-1">Start Date</label>
                <input type="date" name="start_date" id="start_date" class="form-control form-control-sm">
            </div>
            <div>
                <label for="end_date" class="form-label mb-1">End Date</label>
                <input type="date" name="end_date" id="end_date" class="form-control form-control-sm">
            </div>
            <div>
                <button type="submit" class="btn btn-success btn-sm">
                    <i class="fas fa-file-excel"></i> Export Excel
                </button>
            </div>
        </form>
    </div>
</div>

<div class="row">
    <div class="col-md-12">
        <div class="card">
            <div class="card-header d-flex justify-content-between align-items-center">
                <h4 class="card-title">All Orders</h4>
                <div class="d-flex align-items-center">
                    <label class="me-2 mb-0" style="margin-right: 10px;">Filter Status:</label>
                    <select id="status-filter" class="form-select form-select-sm" style="width: auto;">
                        <option value="">All</option>
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
            </div>
            <div class="card-body">
                <div class="table-responsive">
                    <table id="basic-datatables" class="display table table-striped table-hover">
                        <thead>
                            <tr>
                                <th>Order #</th>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach ($orders as $order)
                            <tr>
                                <td>{{ $order->order_number }}</td>
                                <td>{{ $order->created_at->format('Y-m-d H:i') }}</td>
                                <td>{{ $order->first_name }} {{ $order->last_name }}</td>
                                <td>PKR {{ number_format($order->total, 2) }}</td>
                                <td>
                                    @if($order->order_status == 'pending')
                                        <span class="badge badge-warning">Pending</span>
                                    @elseif($order->order_status == 'processing')
                                        <span class="badge badge-info">Processing</span>
                                    @elseif($order->order_status == 'completed')
                                        <span class="badge badge-success">Completed</span>
                                    @else
                                        <span class="badge badge-danger">Cancelled</span>
                                    @endif
                                </td>
                                <td>
                                    <a href="{{ route('admin.orders.show', $order->id) }}" class="btn btn-primary btn-sm">
                                        <i class="fas fa-eye"></i> View
                                    </a>
                                    <form action="{{ route('admin.orders.destroy', $order->id) }}" method="POST" style="display:inline-block;">
                                        @csrf
                                        @method('DELETE')
                                        <button type="submit" class="btn btn-danger btn-sm" onclick="return confirm('Are you sure you want to delete this order?')">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </form>
                                </td>
                            </tr>
                            @endforeach
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>
@endsection

@push('scripts')
<script>
    $(document).ready(function() {
        var table = $('#basic-datatables').DataTable({
            "order": [[1, "desc"]]
        });

        $('#status-filter').on('change', function() {
            var val = $.fn.dataTable.util.escapeRegex($(this).val());
            table.column(4).search(val, true, false).draw();
        });
    });
</script>
@endpush
