@extends('backend.layouts.app')

@section('content')
<div class="page-header">
  <h4 class="page-title">Dashboard</h4>
  <ul class="breadcrumbs">
    <li class="nav-home">
      <a href="#">
        <i class="icon-home"></i>
      </a>
    </li>
    <li class="separator">
      <i class="icon-arrow-right"></i>
    </li>
    <li class="nav-item">
      <a href="#">Admin</a>
    </li>
    <li class="separator">
      <i class="icon-arrow-right"></i>
    </li>
    <li class="nav-item">
      <a href="#">Dashboard</a>
    </li>
  </ul>
</div>
<div class="page-category">

  <!-- Row 1: Main Stats -->
  <div class="row">
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center icon-primary bubble-shadow-small">
                <i class="fas fa-box-open"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Total Products</p>
                <h4 class="card-title">{{ $totalProducts }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center icon-info bubble-shadow-small">
                <i class="fas fa-user-check"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Subscribers</p>
                <h4 class="card-title">{{ $subscriberCount }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center icon-warning bubble-shadow-small">
                <i class="fas fa-envelope"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">New Messages</p>
                <h4 class="card-title">{{ $newMessages }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center icon-success bubble-shadow-small">
                <i class="fas fa-money-bill-wave"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Total Sales</p>
                <h4 class="card-title">Rs {{ number_format($totalSales, 0) }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Row 2: Order Status Cards -->
  <div class="row">
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center bubble-shadow-small" style="background: #fff3cd; color: #856404;">
                <i class="fas fa-clock"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Pending Orders</p>
                <h4 class="card-title">{{ $pendingOrders }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center bubble-shadow-small" style="background: #cce5ff; color: #004085;">
                <i class="fas fa-spinner"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Processing</p>
                <h4 class="card-title">{{ $processingOrders }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center bubble-shadow-small" style="background: #d4edda; color: #155724;">
                <i class="fas fa-check-circle"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Completed</p>
                <h4 class="card-title">{{ $completedOrders }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="col-sm-6 col-md-3">
      <div class="card card-stats card-round">
        <div class="card-body">
          <div class="row align-items-center">
            <div class="col-icon">
              <div class="icon-big text-center bubble-shadow-small" style="background: #f8d7da; color: #721c24;">
                <i class="fas fa-times-circle"></i>
              </div>
            </div>
            <div class="col col-stats ms-3 ms-sm-0">
              <div class="numbers">
                <p class="card-category">Cancelled</p>
                <h4 class="card-title">{{ $cancelledOrders }}</h4>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Row 3: Charts -->
  <div class="row">
    <div class="col-md-8">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-head-row">
            <div class="card-title">Sales Overview</div>
          </div>
          <p class="card-category" style="margin-top: 5px;">Monthly revenue for the last 6 months</p>
        </div>
        <div class="card-body">
          <div class="chart-container" style="min-height: 350px;">
            <canvas id="salesChart"></canvas>
          </div>
        </div>
      </div>
    </div>
    <div class="col-md-4">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-title">Order Status</div>
          <p class="card-category" style="margin-top: 5px;">Current distribution</p>
        </div>
        <div class="card-body">
          <div class="chart-container" style="min-height: 350px; display: flex; align-items: center; justify-content: center;">
            <canvas id="orderStatusChart"></canvas>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Row 4: Orders Chart + Recent Orders -->
  <div class="row">
    <div class="col-md-5">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-title">Orders Trend</div>
          <p class="card-category" style="margin-top: 5px;">Orders placed per month</p>
        </div>
        <div class="card-body">
          <div class="chart-container" style="min-height: 300px;">
            <canvas id="ordersChart"></canvas>
          </div>
        </div>
      </div>
    </div>
    <div class="col-md-7">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-head-row d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Recent Orders</h4>
            <a href="{{ route('admin.orders.index') }}" class="btn btn-sm btn-primary ms-auto">View All</a>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table align-items-center mb-0">
              <thead class="thead-light">
                <tr>
                  <th scope="col">Order #</th>
                  <th scope="col">Customer</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                @forelse($recentOrders as $order)
                <tr>
                  <td><strong>{{ $order->order_number }}</strong></td>
                  <td>{{ $order->first_name }} {{ $order->last_name }}</td>
                  <td>Rs {{ number_format($order->total, 0) }}</td>
                  <td>
                    @if($order->order_status == 'pending')
                      <span class="badge" style="background: #fff3cd; color: #856404;">Pending</span>
                    @elseif($order->order_status == 'processing')
                      <span class="badge" style="background: #cce5ff; color: #004085;">Processing</span>
                    @elseif($order->order_status == 'completed')
                      <span class="badge" style="background: #d4edda; color: #155724;">Completed</span>
                    @elseif($order->order_status == 'cancelled')
                      <span class="badge" style="background: #f8d7da; color: #721c24;">Cancelled</span>
                    @endif
                  </td>
                  <td>{{ $order->created_at->format('M d, Y') }}</td>
                </tr>
                @empty
                <tr>
                  <td colspan="5" class="text-center">No orders yet.</td>
                </tr>
                @endforelse
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Row 5: Recent Subscribers -->
  <div class="row">
    <div class="col-md-6">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-head-row d-flex justify-content-between align-items-center">
            <h4 class="card-title mb-0">Recent Subscribers</h4>
            <a href="{{ route('admin.subscribers.index') }}" class="btn btn-sm btn-info ms-auto">View All</a>
          </div>
        </div>
        <div class="card-body p-0">
          <div class="table-responsive">
            <table class="table align-items-center mb-0">
              <thead class="thead-light">
                <tr>
                  <th scope="col">Email</th>
                  <th scope="col">Subscribed At</th>
                </tr>
              </thead>
              <tbody>
                @forelse($recentSubscribers as $sub)
                <tr>
                  <td>{{ $sub->email }}</td>
                  <td>{{ $sub->created_at->format('M d, Y h:i A') }}</td>
                </tr>
                @empty
                <tr>
                  <td colspan="2" class="text-center">No subscribers yet.</td>
                </tr>
                @endforelse
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
    <div class="col-md-6">
      <div class="card card-round">
        <div class="card-header">
          <div class="card-title">Quick Links</div>
        </div>
        <div class="card-body">
          <div class="row">
            <div class="col-6 mb-3">
              <a href="{{ route('admin.products.create') }}" class="btn btn-primary btn-block w-100" style="padding: 20px; font-size: 14px;">
                <i class="fas fa-plus-circle me-2"></i> Add Product
              </a>
            </div>
            <div class="col-6 mb-3">
              <a href="{{ route('admin.categories.create') }}" class="btn btn-info btn-block w-100" style="padding: 20px; font-size: 14px;">
                <i class="fas fa-folder-plus me-2"></i> Add Category
              </a>
            </div>
            <div class="col-6 mb-3">
              <a href="{{ route('admin.orders.index') }}" class="btn btn-warning btn-block w-100" style="padding: 20px; font-size: 14px;">
                <i class="fas fa-shopping-cart me-2"></i> View Orders
              </a>
            </div>
            <div class="col-6 mb-3">
              <a href="{{ route('admin.contacts.index') }}" class="btn btn-success btn-block w-100" style="padding: 20px; font-size: 14px;">
                <i class="fas fa-envelope me-2"></i> Messages
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

</div>
@endsection

@push('scripts')
<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
<script>
document.addEventListener('DOMContentLoaded', function() {

    // --- Sales Overview (Line Chart) ---
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    const salesGradient = salesCtx.createLinearGradient(0, 0, 0, 350);
    salesGradient.addColorStop(0, 'rgba(45, 136, 255, 0.3)');
    salesGradient.addColorStop(1, 'rgba(45, 136, 255, 0.0)');

    new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: {!! json_encode($monthLabels) !!},
            datasets: [{
                label: 'Revenue (Rs)',
                data: {!! json_encode($monthlySales) !!},
                borderColor: '#2d88ff',
                backgroundColor: salesGradient,
                borderWidth: 3,
                pointBackgroundColor: '#2d88ff',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
                tension: 0.4,
                fill: true,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1a1a2e',
                    padding: 12,
                    titleFont: { size: 13 },
                    bodyFont: { size: 13 },
                    callbacks: {
                        label: function(context) {
                            return 'Rs ' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: {
                        callback: function(value) { return 'Rs ' + value.toLocaleString(); }
                    }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });

    // --- Order Status (Doughnut Chart) ---
    const statusCtx = document.getElementById('orderStatusChart').getContext('2d');
    new Chart(statusCtx, {
        type: 'doughnut',
        data: {
            labels: ['Pending', 'Processing', 'Completed', 'Cancelled'],
            datasets: [{
                data: [{{ $pendingOrders }}, {{ $processingOrders }}, {{ $completedOrders }}, {{ $cancelledOrders }}],
                backgroundColor: ['#ffc107', '#17a2b8', '#28a745', '#dc3545'],
                borderColor: '#ffffff',
                borderWidth: 3,
                hoverOffset: 10,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        usePointStyle: true,
                        pointStyle: 'circle',
                        font: { size: 12 }
                    }
                }
            }
        }
    });

    // --- Orders Trend (Bar Chart) ---
    const ordersCtx = document.getElementById('ordersChart').getContext('2d');
    new Chart(ordersCtx, {
        type: 'bar',
        data: {
            labels: {!! json_encode($monthLabels) !!},
            datasets: [{
                label: 'Orders',
                data: {!! json_encode($monthlyOrders) !!},
                backgroundColor: [
                    'rgba(255, 99, 132, 0.7)',
                    'rgba(54, 162, 235, 0.7)',
                    'rgba(255, 206, 86, 0.7)',
                    'rgba(75, 192, 192, 0.7)',
                    'rgba(153, 102, 255, 0.7)',
                    'rgba(255, 159, 64, 0.7)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                    'rgba(255, 159, 64, 1)',
                ],
                borderWidth: 2,
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    backgroundColor: '#1a1a2e',
                    padding: 12,
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: 'rgba(0,0,0,0.05)' },
                    ticks: { stepSize: 1 }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });

});
</script>
@endpush
