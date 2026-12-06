@extends('backend.layouts.app')
@section('content')
<div class="page-header d-flex align-items-center">
    <h4 class="page-title mb-0">Subcategories</h4>
    <a href="{{ route('admin.subcategories.create') }}" class="btn btn-primary ms-4">Add Subcategory</a>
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
                            <th>Category</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        @foreach($subcategories as $sub)
                        <tr>
                            <td>
                                @if($sub->image)
                                    <img src="{{ asset('storage/' . $sub->image) }}" width="50" />
                                @else
                                    No Image
                                @endif
                            </td>
                            <td>{{ $sub->name }}</td>
                            <td>{{ $sub->category->name }}</td>
                            <td>
                                <a href="{{ route('admin.subcategories.edit', $sub->id) }}" class="btn btn-sm btn-warning">Edit</a>
                                <form action="{{ route('admin.subcategories.destroy', $sub->id) }}" method="POST" class="d-inline">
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