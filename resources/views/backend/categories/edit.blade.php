@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Edit Category</h4>
</div>
<div class="row">
    <div class="col-md-8">
        <div class="card">
            <div class="card-body">
                <form action="{{ route('admin.categories.update', $category->id) }}" method="POST" enctype="multipart/form-data">
                    @csrf @method('PUT')
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" class="form-control" value="{{ $category->name }}" required>
                    </div>
                    <div class="form-group">
                        <label>Image (Optional)</label>
                        <input type="file" name="image" class="form-control">
                        @if($category->image)
                            <img src="{{ asset('storage/' . $category->image) }}" width="100" class="mt-2" />
                        @endif
                    </div>
                    <button class="btn btn-success mt-3">Update</button>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection