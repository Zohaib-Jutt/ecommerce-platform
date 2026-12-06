@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Feedbacks</h4>
</div>
<div class="row">
    <div class="col-md-12">
        <div class="card">
            <div class="card-body">
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>User</th>
                                <th>Rating</th>
                                <th>Message</th>
                                <th>Approved</th>
                                <th>Featured</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            @forelse($feedbacks as $feedback)
                                <tr>
                                    <td>{{ $feedback->product->name }}</td>
                                    <td>
                                        <strong>{{ $feedback->name }}</strong><br>
                                        <small>{{ $feedback->email }}</small>
                                    </td>
                                    <td>{{ $feedback->rating }} Stars</td>
                                    <td>{{ Str::limit($feedback->message, 50) }}</td>
                                    <td>
                                        <form action="{{ route('admin.feedbacks.toggle-approved', $feedback->id) }}" method="POST">
                                            @csrf
                                            <button type="submit" class="btn btn-sm {{ $feedback->is_approved ? 'btn-success' : 'btn-secondary' }}">
                                                {{ $feedback->is_approved ? 'Yes' : 'No' }}
                                            </button>
                                        </form>
                                    </td>
                                    <td>
                                        <form action="{{ route('admin.feedbacks.toggle-featured', $feedback->id) }}" method="POST">
                                            @csrf
                                            <button type="submit" class="btn btn-sm {{ $feedback->is_featured ? 'btn-warning' : 'btn-secondary' }}">
                                                {{ $feedback->is_featured ? 'Yes' : 'No' }}
                                            </button>
                                        </form>
                                    </td>
                                    <td>
                                        <form action="{{ route('admin.feedbacks.destroy', $feedback->id) }}" method="POST" onsubmit="return confirm('Are you sure?');">
                                            @csrf @method('DELETE')
                                            <button class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
                                        </form>
                                    </td>
                                </tr>
                            @empty
                                <tr>
                                    <td colspan="7" class="text-center">No feedbacks found.</td>
                                </tr>
                            @endforelse
                        </tbody>
                    </table>
                </div>
                <div class="mt-3">
                    {{ $feedbacks->links() }}
                </div>
            </div>
        </div>
    </div>
</div>
@endsection
