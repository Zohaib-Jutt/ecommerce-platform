@extends('backend.layouts.app')
@section('content')
<div class="page-header d-flex align-items-center">
    <h4 class="page-title mb-0">Products</h4>
    <a href="{{ route('admin.products.create') }}" class="btn btn-primary ms-4">Add Product</a>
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
                                <th>Name</th>
                                <th>Subcategory</th>
                                <th>Price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            @foreach($products as $prod)
                            <tr>
                                <td>
                                    @if($prod->images->count() > 0)
                                        <img src="{{ asset('storage/' . $prod->images->first()->image_path) }}" width="50" />
                                    @else
                                        No Image
                                    @endif
                                </td>
                                <td>{{ $prod->name }}</td>
                                <td>{{ $prod->subcategory->name ?? 'None' }}</td>
                                <td>PKR {{ $prod->price }}</td>
                                <td>
                                    <a href="{{ route('admin.products.edit', $prod->id) }}" class="btn btn-sm btn-warning">Edit</a>
                                    <form action="{{ route('admin.products.destroy', $prod->id) }}" method="POST" class="d-inline">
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
            "order": [[1, "asc"]]
        });
    });
</script>
@endpush