import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { capitalize } from '../../lib/format';

/** Page title + breadcrumbs, Kaiadmin style. crumbs: [{ label, to? }] */
export function PageHeader({ title, crumbs = [], actions }) {
  return (
    <div className="page-header d-flex flex-wrap align-items-center">
      <h3 className="fw-bold mb-3 me-4">{title}</h3>
      <ul className="breadcrumbs mb-3">
        <li className="nav-home">
          <Link to="/admin/dashboard">
            <i className="icon-home" />
          </Link>
        </li>
        {crumbs.map((c) => (
          <CrumbItem key={c.label} crumb={c} />
        ))}
      </ul>
      {actions && <div className="ms-md-auto mb-3 d-flex gap-2">{actions}</div>}
    </div>
  );
}

function CrumbItem({ crumb }) {
  return (
    <>
      <li className="separator">
        <i className="icon-arrow-right" />
      </li>
      <li className="nav-item">{crumb.to ? <Link to={crumb.to}>{crumb.label}</Link> : <a href="#crumb" onClick={(e) => e.preventDefault()}>{crumb.label}</a>}</li>
    </>
  );
}

export function Spinner() {
  return (
    <div className="text-center p-5">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  );
}

const STATUS_STYLES = {
  pending: { background: '#fff3cd', color: '#856404' },
  processing: { background: '#cce5ff', color: '#004085' },
  completed: { background: '#d4edda', color: '#155724' },
  cancelled: { background: '#f8d7da', color: '#721c24' },
};
export function StatusBadge({ status }) {
  return (
    <span className="badge" style={STATUS_STYLES[status]}>
      {capitalize(status)}
    </span>
  );
}

/** Shows the first validation message under an input. */
export function FieldError({ error }) {
  return error ? <div className="invalid-feedback d-block">{error}</div> : null;
}

/** Numbered pagination for server-side paged lists. */
export function Pager({ page, lastPage, onPage }) {
  if (!lastPage || lastPage <= 1) return null;
  const pages = [];
  for (let i = Math.max(1, page - 2); i <= Math.min(lastPage, page + 2); i += 1) pages.push(i);
  return (
    <ul className="pagination pg-primary mb-0">
      <li className={`page-item${page <= 1 ? ' disabled' : ''}`}>
        <button type="button" className="page-link" onClick={() => onPage(page - 1)} disabled={page <= 1}>
          Previous
        </button>
      </li>
      {pages.map((p) => (
        <li key={p} className={`page-item${p === page ? ' active' : ''}`}>
          <button type="button" className="page-link" onClick={() => onPage(p)}>
            {p}
          </button>
        </li>
      ))}
      <li className={`page-item${page >= lastPage ? ' disabled' : ''}`}>
        <button type="button" className="page-link" onClick={() => onPage(page + 1)} disabled={page >= lastPage}>
          Next
        </button>
      </li>
    </ul>
  );
}

/**
 * Client-side table with search, sorting and paging (replaces jQuery DataTables).
 * columns: [{ key, label, render?(row), sortValue?(row), sortable? (default true), searchValue?(row) }]
 */
export function DataTable({ columns, rows, defaultSort, filter, emptyText = 'No data available in table' }) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState(defaultSort || null); // { key, dir }
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const valueOf = (col, row, kind) => {
    if (kind === 'sort' && col.sortValue) return col.sortValue(row);
    if (kind === 'search' && col.searchValue) return col.searchValue(row);
    const v = row[col.key];
    return v === null || v === undefined ? '' : v;
  };

  const processed = useMemo(() => {
    let list = filter ? rows.filter(filter) : rows;
    const term = search.trim().toLowerCase();
    if (term) {
      list = list.filter((row) => columns.some((c) => String(valueOf(c, row, 'search')).toLowerCase().includes(term)));
    }
    if (sort) {
      const col = columns.find((c) => c.key === sort.key);
      if (col) {
        list = [...list].sort((a, b) => {
          const x = valueOf(col, a, 'sort');
          const y = valueOf(col, b, 'sort');
          const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
          return sort.dir === 'asc' ? cmp : -cmp;
        });
      }
    }
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, columns, search, sort, filter]);

  const lastPage = Math.max(1, Math.ceil(processed.length / perPage));
  const current = Math.min(page, lastPage);
  const start = (current - 1) * perPage;
  const visible = processed.slice(start, start + perPage);

  const onSort = (col) => {
    if (col.sortable === false) return;
    setSort((s) => (s && s.key === col.key ? { key: col.key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key: col.key, dir: 'asc' }));
  };

  return (
    <div>
      <div className="dt-toolbar">
        <label>
          Show
          <select className="form-select form-select-sm" style={{ width: 'auto' }} value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}>
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          entries
        </label>
        <label>
          Search:
          <input type="search" className="form-control form-control-sm" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </label>
      </div>
      <div className="table-responsive">
        <table className="display table table-striped table-hover">
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  className={c.sortable === false ? undefined : `sortable${sort?.key === c.key ? ` ${sort.dir}` : ''}`}
                  onClick={() => onSort(c)}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center">
                  {search ? 'No matching records found' : emptyText}
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.id}>
                  {columns.map((c) => (
                    <td key={c.key}>{c.render ? c.render(row) : valueOf(c, row)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="dt-footer">
        <div>
          Showing {processed.length ? start + 1 : 0} to {Math.min(start + perPage, processed.length)} of {processed.length} entries
        </div>
        <Pager page={current} lastPage={lastPage} onPage={setPage} />
      </div>
    </div>
  );
}
