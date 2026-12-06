@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Edit Gallery Image</h4>
    <ul class="breadcrumbs">
        <li class="nav-home">
            <a href="{{ route('admin.dashboard') }}">
                <i class="fas fa-home"></i>
            </a>
        </li>
        <li class="separator">
            <i class="fas fa-angle-right"></i>
        </li>
        <li class="nav-item">
            <a href="{{ route('admin.galleries.index') }}">Gallery</a>
        </li>
        <li class="separator">
            <i class="fas fa-angle-right"></i>
        </li>
        <li class="nav-item">
            <a href="#">Edit</a>
        </li>
    </ul>
</div>

<div class="row">
    <div class="col-md-12">
        <div class="card">
            <div class="card-header">
                <div class="card-title">Image Details</div>
            </div>
            <form action="{{ route('admin.galleries.update', $gallery->id) }}" method="POST" enctype="multipart/form-data">
                @csrf
                @method('PUT')
                <div class="card-body">
                    <div class="form-group">
                        <label>Current Image</label>
                        <div>
                            <img src="{{ asset($gallery->image_path) }}" width="150" alt="Current Image" style="object-fit: cover;" />
                        </div>
                    </div>

                    <div class="form-group @error('image') has-error @enderror">
                        <label for="image">New Image (Optional)</label>
                        <input type="file" class="form-control-file" id="image" name="image">
                        <small class="form-text text-muted">Leave blank if you do not want to change the image.</small>
                        @error('image')
                            <small class="form-text text-danger">{{ $message }}</small>
                        @enderror
                    </div>

                    <div class="form-group @error('sort_order') has-error @enderror">
                        <label for="sort_order">Sort Order</label>
                        <input type="number" class="form-control" id="sort_order" name="sort_order" value="{{ old('sort_order', $gallery->sort_order) }}">
                        @error('sort_order')
                            <small class="form-text text-danger">{{ $message }}</small>
                        @enderror
                    </div>

                    <div class="form-check">
                        <label class="form-check-label">
                            <input class="form-check-input" type="checkbox" name="is_active" value="1" {{ old('is_active', $gallery->is_active) ? 'checked' : '' }}>
                            <span class="form-check-sign">Active</span>
                        </label>
                    </div>
                </div>
                <div class="card-action">
                    <button type="submit" class="btn btn-success">Update</button>
                    <a href="{{ route('admin.galleries.index') }}" class="btn btn-danger">Cancel</a>
                </div>
            </form>
        </div>
    </div>
</div>
@endsection
