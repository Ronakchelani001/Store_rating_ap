export default function Table({ columns, rows, sort, order, onSort, onRowClick }) {
  const safeRows = Array.isArray(rows) ? rows : [];
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.sortable ? 'sortable' : ''}
                onClick={() => col.sortable && onSort(col.key)}
              >
                {col.label}
                {sort === col.key ? (order === 'asc' ? ' ▲' : ' ▼') : ''}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {safeRows.map((row, i) => (
            <tr key={row.id || i} onClick={() => onRowClick && onRowClick(row)} className={onRowClick ? 'clickable' : ''}>
              {columns.map((col) => (
                <td key={col.key}>{col.render ? col.render(row) : row[col.key] ?? '-'}</td>
              ))}
            </tr>
          ))}
          {safeRows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="empty">Nothing to show</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
