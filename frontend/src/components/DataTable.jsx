import { useState } from 'react';

// Sorting stays in the browser to keep this small project easy to follow.
export default function DataTable({ columns, rows }) {
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' });
  const sorted = [...rows].sort((a, b) => {
    const first = a[sort.key] ?? '';
    const second = b[sort.key] ?? '';
    const result = typeof first === 'number' && typeof second === 'number'
      ? first - second : String(first).localeCompare(String(second));
    return sort.direction === 'asc' ? result : -result;
  });

  function changeSort(key) {
    setSort({ key, direction: sort.key === key && sort.direction === 'asc' ? 'desc' : 'asc' });
  }

  return <div className="overflow-x-auto rounded border border-gray-200">
    <table className="w-full">
      <thead><tr>{columns.map(column => <th key={column.key}
        aria-sort={column.key === sort.key ? (sort.direction === 'asc' ? 'ascending' : 'descending') : undefined}>
        {column.sortable === false ? column.label : <button onClick={() => changeSort(column.key)}>
          {column.label} {sort.key === column.key ? (sort.direction === 'asc' ? '↑' : '↓') : '↕'}
        </button>}
      </th>)}</tr></thead>
      <tbody>{sorted.map(row => <tr key={row.id}>{columns.map(column =>
        <td key={column.key}>{column.render ? column.render(row) : row[column.key]}</td>
      )}</tr>)}
      {!rows.length && <tr><td colSpan={columns.length} className="text-center text-gray-500">No records found.</td></tr>}
      </tbody>
    </table>
  </div>;
}
