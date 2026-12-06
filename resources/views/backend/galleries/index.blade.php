@extends('backend.layouts.app')
@section('content')
<div class="page-header d-flex align-items-center">
    <h4 class="page-title mb-0">Gallery</h4>
    <a href="{{ route('admin.galleries.create') }}" class="btn btn-primary ms-4">Upload Image</a>
</div>
<div class="row">
    <div class="col-md-12">
        <div class="card">
            <div class="card-body">
                <div class="table-responsive">
                    <table id="basic-datatables" class="display table table-striped table-hover">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Active</th>
                                <th>Sort Order</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($galleries as $gallery)
                            <tr>
                                <td>
                                    <img src="{{ asset($gallery->image_path) }}" width="80" alt="Gallery Image" style="object-fit: cover;" />
                                </td>
                                <td>
                                    @if($gallery->is_active)
                                        <span class="badge badge-success">Active</span>
                                    @else
                                        <span class="badge badge-danger">Inactive</span>
                                    @endif
                                </td>
                                <td>{{ $gallery->sort_order }}</td>
                                <td>
                                    <a href="{{ route('admin.galleries.edit', $gallery->id) }}" class="btn btn-sm btn-warning">Edit</a>
                                    <form action="{{ route('admin.galleries.destroy', $gallery->id) }}" method="POST" class="d-inline">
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
</div>
@endsection

@push('scripts')
<script>
    $(document).ready(function() {
        $('#basic-datatables').DataTable({
            "order": [[2, "asc"]]
        });
    });
</script>
@endpush
