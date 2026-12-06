@extends('backend.layouts.app')
@section('content')
<div class="page-header d-flex align-items-center">
    <h4 class="page-title mb-0">Categories</h4>
    <a href="{{ route('admin.categories.create') }}" class="btn btn-primary ms-4">Add Category</a>
</div>
<div class="row">
    <div class="col-md-12">
        <div class="card">
            <div class="card-body">
                <table class="table">
                    <thead>
                        <tr>
                            <th>Image</th>
                            <th>Name</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($categories as $cat)
                        <tr>
                            <td>
                                @if($cat->image)
                                    <img src="{{ asset('storage/' . $cat->image) }}" width="50" />
                                @else
                                    No Image
                                @endif
                            </td>
                            <td>{{ $cat->name }}</td>
                            <td>
                                <a href="{{ route('admin.categories.edit', $cat->id) }}" class="btn btn-sm btn-warning">Edit</a>
                                <form action="{{ route('admin.categories.destroy', $cat->id) }}" method="POST" class="d-inline">
                                    @csrf @method('DELETE')
                                    <button class="btn btn-sm btn-danger" onclick="return confirm('Are you sure?')">Delete</button>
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
@endsection