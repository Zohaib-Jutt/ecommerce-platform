@extends('backend.layouts.app')
@section('content')
<div class="page-header">
    <h4 class="page-title">Add Product</h4>
</div>
<div class="row">
    <div class="col-md-8">
        <div class="card">
            <div class="card-body">
                <form action="{{ route('admin.products.store') }}" method="POST" enctype="multipart/form-data">
                    @csrf
                    <div class="form-group">
                        <label>Subcategory</label>
                        <select name="subcategory_id" class="form-control" required>
                            @foreach($subcategories as $sub)
                                <option value="{{ $sub->id }}">{{ $sub->name }} ({{ $sub->category->name }})</option>
                            @endforeach
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Name</label>
                        <input type="text" name="name" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>Price (PKR)</label>
                        <input type="number" step="0.01" name="price" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label>Images (Multiple allowed, First is primary)</label>
                        <input type="file" name="images[]" class="form-control" multiple required>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="is_on_sale" class="form-check-input" id="onSale" onchange="document.getElementById('salePercentDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="onSale">On Sale</label>
                    </div>
                    <div class="form-group" id="salePercentDiv" style="display:none;">
                        <label>Sale Percentage (%)</label>
                        <input type="number" name="sale_percentage" class="form-control" min="1" max="100">
                    </div>
                    <div class="form-group form-check">
                        <input type="checkbox" name="is_featured" class="form-check-input" id="isFeatured">
                        <label class="form-check-label" for="isFeatured">Featured Product</label>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="in_stock" class="form-check-input" id="inStock" checked>
                        <label class="form-check-label" for="inStock">In Stock</label>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="has_sizes" class="form-check-input" id="hasSizes" onchange="document.getElementById('sizesDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="hasSizes">Product has sizes</label>
                    </div>
                    <div class="form-group" id="sizesDiv" style="display:none;">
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
                                <tr>
                                    <td><input type="text" name="sizes[0][size]" class="form-control" placeholder="Size Name"></td>
                                    <td><input type="text" name="sizes[0][details]" class="form-control" placeholder="Size Details"></td>
                                    <td><button type="button" class="btn btn-danger btn-sm remove-size"><i class="fas fa-trash"></i></button></td>
                                </tr>
                            </tbody>
                        </table>
                        <button type="button" class="btn btn-primary btn-sm" id="addSizeBtn">Add Size</button>
                    </div>
                    <div class="form-group form-check mt-3">
                        <input type="checkbox" name="has_colors" class="form-check-input" id="hasColors" onchange="document.getElementById('colorsDiv').style.display = this.checked ? 'block' : 'none';">
                        <label class="form-check-label" for="hasColors">Product has colors</label>
                    </div>
                    <div class="form-group" id="colorsDiv" style="display:none;">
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
                                <tr>
                                    <td><input type="text" name="colors[0][name]" class="form-control" placeholder="Color Name"></td>
                                    <td><input type="color" name="colors[0][color_code]" style="width: 50px; height: 38px; padding: 0; border: 1px solid #ced4da; border-radius: 4px; cursor: pointer; background: none;" value="#000000"></td>
                                    <td><button type="button" class="btn btn-danger btn-sm remove-color"><i class="fas fa-trash"></i></button></td>
                                </tr>
                            </tbody>
                        </table>
                        <button type="button" class="btn btn-primary btn-sm" id="addColorBtn">Add Color</button>
                    </div>
                    <div class="form-group">
                        <label>Description</label>
                        <textarea name="description" class="form-control" rows="5"></textarea>
                    </div>
                    <button class="btn btn-success mt-3">Save</button>
                </form>
            </div>
        </div>
    </div>
</div>
@push('scripts')
<script src="https://cdn.tiny.cloud/1/yjmiwj6b7bvz7vsn7w6qeoa4e7epfecfftb5iliiokqy3vdo/tinymce/6/tinymce.min.js" referrerpolicy="origin"></script>
<script>
  tinymce.init({
    selector: 'textarea[name="description"]',
    plugins: 'lists link image table code',
    toolbar: 'undo redo | blocks | bold italic | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image | code',
    height: 300
  });

  let sizeIndex = 1;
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

  let colorIndex = 1;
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
</script>
@endpush
@endsection