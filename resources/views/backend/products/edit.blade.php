@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Edit Product</h4>
</div>
<div class="row">
    <div class="col-md-8">
        <div class="card">
            <div class="card-body">
                <form action="{{ route('admin.products.update', $product->id) }}" method="POST" enctype="multipart/form-data">
                    @csrf @method('PUT')
                    <div class="form-group">
                        <label>Subcategory</label>
                        <select name="subcategory_id" class="form-control" required>
                            @foreach($subcategories as $sub)
                                <option value="{{ $sub->id }}" {{ $product->subcategory_id == $sub->id ? 'selected' : '' }}>{{ $sub->name }} ({{ $sub->category->name }})</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" class="form-control" value="{{ $product->name }}" required>
                    </div>
                    <div class="form-group">
                        <label>Price (PKR)</label>
                        <input type="number" step="0.01" name="price" class="form-control" value="{{ $product->price }}" required>
                    </div>
                    <div class="form-group">
                        <label>New Images (Leaves current images if empty)</label>
                        <input type="file" name="images[]" class="form-control" multiple>
                        <div class="mt-2 d-flex flex-wrap">
                            @foreach($product->images as $img)
                                <div style="position: relative; display: inline-block; margin-right: 15px; margin-bottom: 15px;">
                                    <img src="{{ asset('storage/' . $img->image_path) }}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px; border: 1px solid #ddd;" />
                                    <button type="button" class="btn btn-danger btn-sm p-0" style="position: absolute; top: -8px; right: -8px; border-radius: 50%; line-height: 1; height: 22px; width: 22px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 4px rgba(0,0,0,0.2);" onclick="deleteImage({{ $img->id }})" title="Remove Image">
                                        <i class="fas fa-times" style="font-size: 11px;"></i>
                                    </button>
                                </div>
                            @endforeach
                        </div>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="is_on_sale" class="form-check-input" id="onSale" {{ $product->is_on_sale ? 'checked' : '' }} onchange="document.getElementById('salePercentDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="onSale">On Sale</label>
                    </div>
                    <div class="form-group" id="salePercentDiv" style="display: {{ $product->is_on_sale ? 'block' : 'none' }};">
                        <label>Sale Percentage (%)</label>
                        <input type="number" name="sale_percentage" class="form-control" min="1" max="100" value="{{ $product->sale_percentage }}">
                    </div>
                    <div class="form-group form-check">
                        <input type="checkbox" name="is_featured" class="form-check-input" id="isFeatured" {{ $product->is_featured ? 'checked' : '' }}>
                        <label class="form-check-label" for="isFeatured">Featured Product</label>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="in_stock" class="form-check-input" id="inStock" {{ $product->in_stock ? 'checked' : '' }}>
                        <label class="form-check-label" for="inStock">In Stock</label>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="has_sizes" class="form-check-input" id="hasSizes" {{ $product->has_sizes ? 'checked' : '' }} onchange="document.getElementById('sizesDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="hasSizes">Product has sizes</label>
                    </div>
                    <div class="form-group" id="sizesDiv" style="display: {{ $product->has_sizes ? 'block' : 'none' }};">
                        <label>Sizes</label>
                        <table class="table table-bordered" id="sizesTable">
                            <thead>
                                <tr>
                                    <th>Size (e.g. S, M, L)</th>
                                    <th>Details (Optional)</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                @if($product->has_sizes && $product->sizes->count() > 0)
                                    @foreach($product->sizes as $index => $size)
                                        <tr>
                                            <td><input type="text" name="sizes[{{ $index }}][size]" class="form-control" value="{{ $size->size }}" placeholder="Size Name"></td>
                                            <td><input type="text" name="sizes[{{ $index }}][details]" class="form-control" value="{{ $size->details }}" placeholder="Size Details"></td>
                                            <td><button type="button" class="btn btn-danger btn-sm remove-size"><i class="fas fa-trash"></i></button></td>
                                        </tr>
                                    @endforeach
                                @else
                                    <tr>
                                        <td><input type="text" name="sizes[0][size]" class="form-control" placeholder="Size Name"></td>
                                        <td><input type="text" name="sizes[0][details]" class="form-control" placeholder="Size Details"></td>
                                        <td><button type="button" class="btn btn-danger btn-sm remove-size"><i class="fas fa-trash"></i></button></td>
                                    </tr>
                                @endif
                            </tbody>
                        </table>
                        <button type="button" class="btn btn-primary btn-sm" id="addSizeBtn">Add Size</button>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="has_colors" class="form-check-input" id="hasColors" {{ $product->has_colors ? 'checked' : '' }} onchange="document.getElementById('colorsDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="hasColors">Product has colors</label>
                    </div>
                    <div class="form-group" id="colorsDiv" style="display: {{ $product->has_colors ? 'block' : 'none' }};">
                        <label>Colors</label>
                        <table class="table table-bordered" id="colorsTable">
                            <thead>
                                <tr>
                                    <th>Color Name (e.g. Red, Blue)</th>
                                    <th>Color Picker</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                @if($product->has_colors && $product->colors->count() > 0)
                                    @foreach($product->colors as $index => $color)
                                        <tr>
                                            <td><input type="text" name="colors[{{ $index }}][name]" class="form-control" value="{{ $color->name }}" placeholder="Color Name"></td>
                                            <td><input type="color" name="colors[{{ $index }}][color_code]" value="{{ $color->color_code ?? '#000000' }}" style="width: 50px; height: 38px; padding: 0; border: 1px solid #ced4da; border-radius: 4px; cursor: pointer; background: none;"></td>
                                            <td><button type="button" class="btn btn-danger btn-sm remove-color"><i class="fas fa-trash"></i></button></td>
                                        </tr>
                                    @endforeach
                                @else
                                    <tr>
                                        <td><input type="text" name="colors[0][name]" class="form-control" placeholder="Color Name"></td>
                                        <td><input type="color" name="colors[0][color_code]" style="width: 50px; height: 38px; padding: 0; border: 1px solid #ced4da; border-radius: 4px; cursor: pointer; background: none;" value="#000000"></td>
                                        <td><button type="button" class="btn btn-danger btn-sm remove-color"><i class="fas fa-trash"></i></button></td>
                                    </tr>
                                @endif
                            </tbody>
                        </table>
                        <button type="button" class="btn btn-primary btn-sm" id="addColorBtn">Add Color</button>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea name="description" class="form-control" rows="5">{{ $product->description }}</textarea>
                    </div>
                    <button class="btn btn-success mt-3">Update</button>
                </form>
            </div>
        </div>
    </div>
</div>

<form id="deleteImageForm" method="POST" style="display: none;">
    @csrf
    @method('DELETE')
</form>

@push('scripts')
<script src="https://cdn.tiny.cloud/1/yjmiwj6b7bvz7vsn7w6qeoa4e7epfecfftb5iliiokqy3vdo/tinymce/6/tinymce.min.js" referrerpolicy="origin"></script>
<script>
  tinymce.init({
    selector: 'textarea[name="description"]',
    plugins: 'lists link image table code',
    toolbar: 'undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image | code',
    height: 300
  });

  let sizeIndex = {{ $product->has_sizes ? max($product->sizes->count(), 1) : 1 }};
  document.getElementById('addSizeBtn').addEventListener('click', function() {
      let tableBody = document.querySelector('#sizesTable tbody');
      let row = document.createElement('tr');
      row.innerHTML = `
          <td><input type="text" name="sizes[${sizeIndex}][size]" class="form-control" placeholder="Size Name"></td>
          <td><input type="text" name="sizes[${sizeIndex}][details]" class="form-control" placeholder="Size Details"></td>
          <td><button type="button" class="btn btn-danger btn-sm remove-size"><i class="fas fa-trash"></i></button></td>
      `;
      tableBody.appendChild(row);
      sizeIndex++;
  });

  document.querySelector('#sizesTable').addEventListener('click', function(e) {
      if (e.target.closest('.remove-size')) {
          e.target.closest('tr').remove();
      }
  });

  let colorIndex = {{ $product->has_colors ? max($product->colors->count(), 1) : 1 }};
  document.getElementById('addColorBtn').addEventListener('click', function() {
      let tableBody = document.querySelector('#colorsTable tbody');
      let row = document.createElement('tr');
      row.innerHTML = `
          <td><input type="text" name="colors[${colorIndex}][name]" class="form-control" placeholder="Color Name"></td>
          <td><input type="color" name="colors[${colorIndex}][color_code]" style="width: 50px; height: 38px; padding: 0; border: 1px solid #ced4da; border-radius: 4px; cursor: pointer; background: none;" value="#000000"></td>
          <td><button type="button" class="btn btn-danger btn-sm remove-color"><i class="fas fa-trash"></i></button></td>
      `;
      tableBody.appendChild(row);
      colorIndex++;
  });

  document.querySelector('#colorsTable').addEventListener('click', function(e) {
      if (e.target.closest('.remove-color')) {
          e.target.closest('tr').remove();
      }
  });

  function deleteImage(imageId) {
      if(confirm('Are you sure you want to remove this image?')) {
          var form = document.getElementById('deleteImageForm');
          form.action = '{{ url("admin/product-images") }}/' + imageId;
          form.submit();
      }
  }
</script>
@endpush
@endsection