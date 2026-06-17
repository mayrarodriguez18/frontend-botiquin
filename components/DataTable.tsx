'use client';
import React, { useState } from 'react';

interface Column<T> {
  header: string;

  accessor: ((item: T) => React.ReactNode) | keyof T | string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchPlaceholder?: string;
  searchField?: (item: T) => string;
}

export function DataTable<T>({ data, columns, searchPlaceholder = "Buscar...", searchField }: DataTableProps<T>) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = data.filter(item => {
    if (!searchTerm || !searchField) return true;
    return searchField(item).toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
      {searchField && (
        <div className="mb-4">
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-xs px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-100">
        <table className="w-full text-left border-collapse text-sm text-slate-600">
          <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs border-b border-slate-200">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className="p-4">{col.header}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center text-slate-400">
                  No se encontraron registros.
                </td>
              </tr>
            ) : (
              filteredData.map((item, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  {columns.map((col, idx) => {
                    const cell = typeof col.accessor === "function"
                      ? (col.accessor as (item: T) => React.ReactNode)(item)
                      : (item as any)[col.accessor as string];
                    return (
                      <td key={idx} className="p-4">{cell}</td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}