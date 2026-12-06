@extends('backend.layouts.app')

@section('content')
<div class="page-header">
  <h4 class="page-title">Subscribers</h4>
  <ul class="breadcrumbs">
    <li class="nav-home">
      <a href="{{ route('admin.dashboard') }}">
        <i class="icon-home"></i>
      </a>
    </li>
    <li class="separator">
      <i class="icon-arrow-right"></i>
    </li>
    <li class="nav-item">
      <a href="#">Subscribers</a>
    </li>
  </ul>
</div>

<div class="row">
  <div class="col-md-12">
    <div class="card">
      <div class="card-header">
        <h4 class="card-title">All Subscribers</h4>
      </div>
      <div class="card-body">
        @if(session('success'))
            <div class="alert alert-success">{{ session('success') }}</div>
        @endif
        <div class="table-responsive">
          <table class="table table-hover">
            <thead>
              <tr>
                <th>ID</th>
                <th>Email</th>
                <th>Subscribed At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @forelse($subscribers as $subscriber)
              <tr>
                <td>{{ $subscriber->id }}</td>
                <td>{{ $subscriber->email }}</td>
                <td>{{ $subscriber->created_at->format('M d, Y h:i A') }}</td>
                <td>
                    <form action="{{ route('admin.subscribers.destroy', $subscriber->id) }}" method="POST" class="d-inline">
                        @csrf
                        @method('DELETE')
                        <button type="submit" class="btn btn-danger btn-sm" onclick="return confirm('Are you sure you want to remove this subscriber?')"><i class="fas fa-trash"></i> Remove</button>
                    </form>
                </td>
              </tr>
              @empty
              <tr>
                <td colspan="4" class="text-center">No subscribers found.</td>
              </tr>
              @endforelse
            </tbody>
          </table>
        </div>
        <div class="mt-4">
            {{ $subscribers->links('pagination::bootstrap-5') }}
        </div>
      </div>
    </div>
  </div>
</div>
@endsection
