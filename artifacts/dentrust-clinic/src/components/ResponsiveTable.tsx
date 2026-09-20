import React from 'react';

/**
 * ResponsiveTable:
 * مكوّن جدول متجاوب لشاشات الموبايل بنظام الـ Contained Horizontal Scroll والأعمدة الثابتة
 */
export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  width?: string;
  isStickyStart?: boolean; // يثبت على اليمين في RTL (مثل اسم الصنف أو رقم الفاتورة)
  isStickyEnd?: boolean;   // يثبت على اليسار في RTL (مثل عمود الإجراءات والأزرار)
}

export interface ResponsiveTableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  emptyText?: string;
}

export function ResponsiveTable<T>({
  columns,
  data,
  keyExtractor,
  emptyText = 'لا توجد بيانات متاحة حالياً',
}: ResponsiveTableProps<T>) {
  return (
    <div className="w-full max-w-full overflow-hidden rounded-2xl border border-[#e3edf4] bg-white shadow-sm">
      {/* Container السكرول المعزول */}
      <div 
        className="w-full overflow-x-auto" 
        style={{ 
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'thin',
        }}
      >
        <table className="w-full text-right text-xs border-collapse">
          <thead>
            <tr className="border-b border-[#edf3f7] bg-[#f7fbfd] text-[#668095]">
              {columns.map((col) => {
                let stickyClass = '';
                if (col.isStickyStart) {
                  stickyClass = 'sticky right-0 z-20 bg-[#f7fbfd] shadow-[-3px_0_6px_-2px_rgba(3,33,123,0.08)]';
                } else if (col.isStickyEnd) {
                  stickyClass = 'sticky left-0 z-20 bg-[#f7fbfd] shadow-[3px_0_6px_-2px_rgba(3,33,123,0.08)]';
                }
                return (
                  <th
                    key={col.key}
                    className={`py-3.5 px-4 font-bold whitespace-nowrap ${stickyClass}`}
                    style={{ minWidth: col.width || '110px' }}
                  >
                    {col.header}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#edf3f7]">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-8 text-center text-[#7890a4]">
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr key={keyExtractor(row)} className="transition hover:bg-[#fbfdfe]">
                  {columns.map((col) => {
                    let stickyClass = '';
                    if (col.isStickyStart) {
                      stickyClass = 'sticky right-0 z-10 bg-white group-hover:bg-[#fbfdfe] shadow-[-3px_0_6px_-2px_rgba(3,33,123,0.06)] font-extrabold text-[#003459]';
                    } else if (col.isStickyEnd) {
                      stickyClass = 'sticky left-0 z-10 bg-white group-hover:bg-[#fbfdfe] shadow-[3px_0_6px_-2px_rgba(3,33,123,0.06)]';
                    }
                    return (
                      <td
                        key={col.key}
                        className={`py-3.5 px-4 whitespace-nowrap text-[#003459] ${stickyClass}`}
                      >
                        {col.render ? col.render(row) : (row as Record<string, unknown>)[col.key] as React.ReactNode}
                      </td>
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

/**
 * MobileActionButtons:
 * مكوّن أزرار الإجراءات: تترتب رأسياً تحت بعضها بعرض كامل على الموبايل، وتعود أفقية طبيعية على الديسكتوب
 */
export function MobileActionButtons({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col sm:flex-row gap-2 w-full sm:w-auto items-stretch sm:items-center ${className}`}>
      {children}
    </div>
  );
}
