@if ($paginator->hasPages())
    <nav style="display: flex; justify-content: center; margin: 40px 0;">
        <ul style="display: flex; align-items: center; gap: 4px; list-style: none; margin: 0; padding: 0;">
            {{-- Previous --}}
            @if ($paginator->onFirstPage())
                <li>
                    <span style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #ccc; cursor: default; letter-spacing: 0.5px;">
                        <i class="fa fa-chevron-left"></i>
                    </span>
                </li>
            @else
                <li>
                    <a href="{{ $paginator->previousPageUrl() }}" style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #333; text-decoration: none; transition: all 0.2s ease; border: 1px solid transparent;" onmouseover="this.style.borderColor='#111'" onmouseout="this.style.borderColor='transparent'">
                        <i class="fa fa-chevron-left"></i>
                    </a>
                </li>
            @endif

            {{-- Pages --}}
            @foreach ($elements as $element)
                {{-- Dots --}}
                @if (is_string($element))
                    <li>
                        <span style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #999; letter-spacing: 2px;">{{ $element }}</span>
                    </li>
                @endif

                {{-- Links --}}
                @if (is_array($element))
                    @foreach ($element as $page => $url)
                        @if ($page == $paginator->currentPage())
                            <li>
                                <span style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; font-weight: 500; color: #fff; background: #111; letter-spacing: 0.5px;">{{ $page }}</span>
                            </li>
                        @else
                            <li>
                                <a href="{{ $url }}" style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #666; text-decoration: none; transition: all 0.2s ease; border: 1px solid transparent; letter-spacing: 0.5px;" onmouseover="this.style.borderColor='#111'; this.style.color='#111'" onmouseout="this.style.borderColor='transparent'; this.style.color='#666'">{{ $page }}</a>
                            </li>
                        @endif
                    @endforeach
                @endif
            @endforeach

            {{-- Next --}}
            @if ($paginator->hasMorePages())
                <li>
                    <a href="{{ $paginator->nextPageUrl() }}" style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #333; text-decoration: none; transition: all 0.2s ease; border: 1px solid transparent;" onmouseover="this.style.borderColor='#111'" onmouseout="this.style.borderColor='transparent'">
                        <i class="fa fa-chevron-right"></i>
                    </a>
                </li>
            @else
                <li>
                    <span style="display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; font-size: 13px; color: #ccc; cursor: default;">
                        <i class="fa fa-chevron-right"></i>
                    </span>
                </li>
            @endif
        </ul>
    </nav>
@endif
