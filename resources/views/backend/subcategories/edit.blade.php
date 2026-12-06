@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Edit Subcategory</h4>
</div>
<div class="row">
    <div class="col-md-8">
        <div class="card">
            <div class="card-body">
                <form action="{{ route('admin.subcategories.update', $subcategory->id) }}" method="POST" enctype="multipart/form-data">
                    @csrf @method('PUT')
                    <div class="form-group">
                        <label>Category</label>
                        <select name="category_id" class="form-control" required>
                            @foreach($categories as $cat)
                                <option value="{{ $cat->id }}" {{ $subcategory->category_id == $cat->id ? 'selected' : '' }}>{{ $cat->name }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" class="form-control" value="{{ $subcategory->name }}" required>
                    </div>
                    <div class="form-group">
                        <label>Image (Optional)</label>
                        <input type="file" name="image" class="form-control">
                        @if($subcategory->image)
                            <img src="{{ asset('storage/' . $subcategory->image) }}" width="100" class="mt-2" />
                        @endif
                    </div>
                    <button class="btn btn-success mt-3">Update</button>
                </form>
            </div>
        </div>
    </div>
</div>
@endsection