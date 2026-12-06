      <div class="sidebar" data-background-color="dark">
        <div class="sidebar-logo">
          <!-- Logo Header -->
          <div class="logo-header" data-background-color="dark">
            <a href="{{ route('admin.dashboard') }}" class="logo">
              <div class="d-flex align-items-center" style="height: 100%;">
                <img
                  src="{{ asset('frontend/images/bn-logo.png') }}"
                  alt="BN Traders"
                  style="height: 40px; width: auto; object-fit: contain; margin-right: 12px; margin-bottom: 0;"
                />
                <span class="text-white fw-bold" style="font-size: 19px; letter-spacing: 1px; line-height: 1; margin-top: 2px;">Admin</span>
              </div>
            </a>
            <div class="nav-toggle">
              <button class="btn btn-toggle toggle-sidebar">
                <i class="gg-menu-right"></i>
              </button>
              <button class="btn btn-toggle sidenav-toggler">
                <i class="gg-menu-left"></i>
              </button>
            </div>
            <button class="topbar-toggler more">
              <i class="gg-more-vertical-alt"></i>
            </button>
          </div>
          <!-- End Logo Header -->
        </div>
        <div class="sidebar-wrapper scrollbar scrollbar-inner">
          <div class="sidebar-content">
            <ul class="nav nav-secondary">
              <li class="nav-item {{ request()->routeIs('admin.dashboard') ? 'active' : '' }}">
                <a href="{{ route('admin.dashboard') }}">
                  <i class="fas fa-home"></i>
                  <p>Dashboard</p>
                </a>
              </li>
              <li class="nav-section">
                <span class="sidebar-mini-icon">
                  <i class="fa fa-ellipsis-h"></i>
                </span>
                <h4 class="text-section">Management</h4>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.categories.*') || request()->routeIs('admin.subcategories.*') ? 'active' : '' }}">
                <a data-bs-toggle="collapse" href="#categories">
                  <i class="fas fa-layer-group"></i>
                  <p>Categories</p>
                  <span class="caret"></span>
                </a>
                <div class="collapse {{ request()->routeIs('admin.categories.*') || request()->routeIs('admin.subcategories.*') ? 'show' : '' }}" id="categories">
                  <ul class="nav nav-collapse">
                    <li class="{{ request()->routeIs('admin.categories.*') ? 'active' : '' }}">
                      <a href="{{ route('admin.categories.index') }}">
                        <span class="sub-item">Categories</span>
                      </a>
                    </li>
                    <li class="{{ request()->routeIs('admin.subcategories.*') ? 'active' : '' }}">
                      <a href="{{ route('admin.subcategories.index') }}">
                        <span class="sub-item">Subcategories</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.products.*') ? 'active' : '' }}">
                <a data-bs-toggle="collapse" href="#products">
                  <i class="fas fa-box"></i>
                  <p>Products</p>
                  <span class="caret"></span>
                </a>
                <div class="collapse {{ request()->routeIs('admin.products.*') ? 'show' : '' }}" id="products">
                  <ul class="nav nav-collapse">
                    <li class="{{ request()->routeIs('admin.products.*') ? 'active' : '' }}">
                      <a href="{{ route('admin.products.index') }}">
                        <span class="sub-item">All Products</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.galleries.*') ? 'active' : '' }}">
                <a href="{{ route('admin.galleries.index') }}">
                  <i class="fas fa-images"></i>
                  <p>Gallery</p>
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.feedbacks.*') ? 'active' : '' }}">
                <a href="{{ route('admin.feedbacks.index') }}">
                  <i class="fas fa-comments"></i>
                  <p>Feedbacks</p>
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.subscribers.*') ? 'active' : '' }}">
                <a href="{{ route('admin.subscribers.index') }}">
                  <i class="fas fa-users"></i>
                  <p>Subscribers</p>
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.contacts.*') ? 'active' : '' }}">
                <a href="{{ route('admin.contacts.index') }}">
                  <i class="fas fa-envelope"></i>
                  <p>Contact Messages</p>
                  @php
                    $unreadMessages = \App\Models\ContactMessage::where('is_read', false)->count();
                  @endphp
                  @if($unreadMessages > 0)
                    <span class="badge badge-success">{{ $unreadMessages }}</span>
                  @endif
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.orders.*') ? 'active' : '' }}">
                <a href="{{ route('admin.orders.index') }}">
                  <i class="fas fa-shopping-cart"></i>
                  <p>Orders</p>
                  @php
                    $pendingOrders = \App\Models\Order::where('order_status', 'pending')->count();
                  @endphp
                  @if($pendingOrders > 0)
                    <span class="badge badge-warning">{{ $pendingOrders }}</span>
                  @endif
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.settings.*') ? 'active' : '' }}">
                <a href="{{ route('admin.settings.index') }}">
                  <i class="fas fa-cogs"></i>
                  <p>Settings</p>
                </a>
              </li>
              <li class="nav-item {{ request()->routeIs('admin.content-settings.*') ? 'active' : '' }}">
                <a href="{{ route('admin.content-settings.index') }}">
                  <i class="fas fa-file-alt"></i>
                  <p>Content Settings</p>
                </a>
              </li>
              <li class="nav-item">
                <a href="#" onclick="event.preventDefault(); document.getElementById('logout-form').submit();">
                  <i class="fas fa-sign-out-alt"></i>
                  <p>Logout</p>
                </a>
                <form id="logout-form" action="{{ route('admin.logout') }}" method="POST" class="d-none">
                    @csrf
                </form>
              </li>
            </ul>
          </div>
        </div>
      </div>
