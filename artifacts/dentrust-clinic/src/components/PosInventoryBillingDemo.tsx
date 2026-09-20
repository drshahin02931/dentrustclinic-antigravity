import { useState } from 'react';
import { ResponsiveTable, type Column, MobileActionButtons } from './ResponsiveTable';
import { 
  Search, Plus, Filter, Download, 
  CreditCard, CheckCircle2, AlertCircle, Edit, Trash2, Printer 
} from 'lucide-react';

// ==========================================
// 1. نموذج صفحة المخزون (Inventory POS Table)
// ==========================================
interface InventoryItem {
  id: string;
  code: string;
  name: string;
  category: string;
  unit: string;
  currentStock: number;
  minAlert: number;
  unitCost: number;
  supplier: string;
}

const mockInventory: InventoryItem[] = [
  { id: '1', code: 'MAT-001', name: 'كومبوزيت حشو تجميلي 3M', category: 'حشوات', unit: 'أمبول', currentStock: 14, minAlert: 5, unitCost: 320, supplier: 'المتحدة للمستلزمات الطبية' },
  { id: '2', code: 'MAT-002', name: 'مخدر موضعي ليدوكائين 2%', category: 'كشف وتخدير', unit: 'علبة (50)', currentStock: 4, minAlert: 6, unitCost: 180, supplier: 'ميديكال إيجيبت' },
  { id: '3', code: 'MAT-003', name: 'أفلام أشعة سينية ديجيتال', category: 'تشخيص', unit: 'باكت', currentStock: 25, minAlert: 10, unitCost: 450, supplier: 'الفا للخدمات الطبية' },
  { id: '4', code: 'MAT-004', name: 'إبر تنظيف عصب أسنان Protaper', category: 'علاج عصب', unit: 'طقم', currentStock: 8, minAlert: 4, unitCost: 290, supplier: 'دينتال تريد' },
];

export function PosInventoryView() {
  const [search, setSearch] = useState('');

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'اسم الصنف / الخامة',
      isStickyStart: true, // ثابت يميناً في العربي
      width: '180px',
      render: (item) => (
        <div>
          <span className="font-extrabold text-[#003459] block">{item.name}</span>
          <span className="text-[10px] text-[#7890a4] font-semibold">{item.code}</span>
        </div>
      ),
    },
    { key: 'category', header: 'القسم', width: '100px' },
    { key: 'unit', header: 'الوحدة', width: '90px' },
    {
      key: 'currentStock',
      header: 'الرصيد بالمخزن',
      width: '110px',
      render: (item) => (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold ${
          item.currentStock <= item.minAlert 
            ? 'bg-[#fff0f0] text-[#d10b0c]' 
            : 'bg-[#e8f8f0] text-[#18885b]'
        }`}>
          {item.currentStock <= item.minAlert && <AlertCircle className="w-3.5 h-3.5" />}
          {item.currentStock} {item.unit}
        </span>
      ),
    },
    {
      key: 'unitCost',
      header: 'سعر الوحدة',
      width: '100px',
      render: (item) => <span className="font-bold text-[#003459]">{item.unitCost} ج.م</span>,
    },
    { key: 'supplier', header: 'المورد الرئيسي', width: '160px' },
    {
      key: 'actions',
      header: 'الإجراءات',
      isStickyEnd: true, // ثابت يساراً في العربي
      width: '130px',
      render: (item) => (
        /* في الموبايل الأزرار تترتب رأسياً ومريحة للمس */
        <div className="flex flex-col sm:flex-row gap-1.5 items-stretch sm:items-center">
          <button 
            className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#eaf8fd] text-[#03217b] hover:bg-[#03217b] hover:text-white transition text-[11px] font-bold"
            title="تعديل"
          >
            <Edit className="w-3.5 h-3.5" />
            <span className="sm:hidden">تعديل</span>
          </button>
          <button 
            className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#fff0f0] text-[#d10b0c] hover:bg-[#d10b0c] hover:text-white transition text-[11px] font-bold"
            title="حذف"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="sm:hidden">حذف</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full max-w-full px-3 sm:px-6 py-4 space-y-4" dir="rtl">
      {/* رأس الصفحة: في الموبايل تحت بعض وفي الديسكتوب جنب بعض */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#003459]">مخزون العيادة والمستلزمات</h2>
          <p className="text-xs text-[#7890a4] mt-0.5">متابعة الكميات وأسعار التكلفة والتنبيهات</p>
        </div>

        {/* أزرار الإجراءات العلوية: رأسية في الفون وأفقية في الديسكتوب */}
        <MobileActionButtons>
          <button className="flex items-center justify-center gap-2 rounded-xl bg-[#03217b] hover:bg-[#003459] text-white px-4 py-2.5 text-xs font-bold shadow-sm transition">
            <Plus className="w-4 h-4" />
            إضافة صنف جديد
          </button>
          <button className="flex items-center justify-center gap-2 rounded-xl border border-[#dcebf2] bg-white text-[#003459] px-4 py-2.5 text-xs font-bold hover:bg-[#f7fbfd] transition">
            <Download className="w-4 h-4" />
            تصدير التقرير
          </button>
        </MobileActionButtons>
      </div>

      {/* شريط البحث والفلترة: متجاوب 100% */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#7890a4]" />
          <input 
            type="text"
            placeholder="البحث باسم الصنف أو الكود..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-3 pr-10 py-2.5 text-xs rounded-xl border border-[#dcebf2] bg-white text-[#003459] focus:outline-none focus:border-[#5fc9f3]"
          />
        </div>
        <button className="flex items-center justify-center gap-2 rounded-xl border border-[#dcebf2] bg-white px-4 py-2.5 text-xs font-bold text-[#5e7891] hover:bg-[#f7fbfd]">
          <Filter className="w-4 h-4" />
          تصفية
        </button>
      </div>

      {/* الجدول بالسكرول المعزول والأعمدة الثابتة */}
      <ResponsiveTable 
        columns={columns}
        data={mockInventory}
        keyExtractor={(item) => item.id}
      />
    </div>
  );
}

// ==========================================
// 2. نموذج صفحة فواتير الـ POS (Invoices Table)
// ==========================================
interface InvoiceItem {
  id: string;
  invoiceNo: string;
  patientName: string;
  service: string;
  total: number;
  paid: number;
  remaining: number;
  status: 'paid' | 'partial' | 'due';
  date: string;
}

const mockInvoices: InvoiceItem[] = [
  { id: '1', invoiceNo: '#INV-8821', patientName: 'سارة أحمد', service: 'كشف واستشارة أسنان', total: 350, paid: 350, remaining: 0, status: 'paid', date: 'اليوم، 10:30 ص' },
  { id: '2', invoiceNo: '#INV-8822', patientName: 'محمد عبد الله', service: 'حشو عصب جلسة 1', total: 1200, paid: 600, remaining: 600, status: 'partial', date: 'اليوم، 11:15 ص' },
  { id: '3', invoiceNo: '#INV-8823', patientName: 'ياسمين محمود', service: 'تنظيف وتلميع أسنان', total: 450, paid: 0, remaining: 450, status: 'due', date: 'أمس، 05:00 م' },
];

export function PosInvoicesView() {
  const columns: Column<InvoiceItem>[] = [
    {
      key: 'patientName',
      header: 'المريض / الفاتورة',
      isStickyStart: true,
      width: '180px',
      render: (inv) => (
        <div>
          <span className="font-extrabold text-[#003459] block">{inv.patientName}</span>
          <span className="text-[10px] text-[#7890a4] font-semibold">{inv.invoiceNo}</span>
        </div>
      ),
    },
    { key: 'service', header: 'الخدمة / الإجراء', width: '160px' },
    { key: 'date', header: 'التاريخ', width: '120px' },
    { 
      key: 'total', 
      header: 'الإجمالي', 
      width: '100px',
      render: (inv) => <span className="font-extrabold text-[#003459]">{inv.total} ج.م</span>
    },
    { 
      key: 'paid', 
      header: 'المدفوع', 
      width: '100px',
      render: (inv) => <span className="font-bold text-[#18885b]">{inv.paid} ج.م</span>
    },
    { 
      key: 'remaining', 
      header: 'المتبقي', 
      width: '100px',
      render: (inv) => (
        <span className={`font-bold ${inv.remaining > 0 ? 'text-[#d10b0c]' : 'text-[#7890a4]'}`}>
          {inv.remaining} ج.م
        </span>
      )
    },
    {
      key: 'status',
      header: 'الحالة',
      width: '100px',
      render: (inv) => (
        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
          inv.status === 'paid' ? 'bg-[#e8f8f0] text-[#18885b]' :
          inv.status === 'partial' ? 'bg-[#fff4e8] text-[#b76a10]' :
          'bg-[#fff0f0] text-[#d10b0c]'
        }`}>
          {inv.status === 'paid' ? 'خالص' : inv.status === 'partial' ? 'سداد جزئي' : 'مستحق'}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'التحصيل والإجراءات',
      isStickyEnd: true,
      width: '150px',
      render: (inv) => (
        <div className="flex flex-col sm:flex-row gap-1.5 items-stretch sm:items-center">
          {inv.remaining > 0 && (
            <button className="flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-[#03217b] text-white hover:bg-[#003459] transition text-[11px] font-bold">
              <CreditCard className="w-3.5 h-3.5" />
              تحصيل
            </button>
          )}
          <button className="flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#dcebf2] bg-white text-[#5e7891] hover:bg-[#f7fbfd] transition text-[11px] font-bold">
            <Printer className="w-3.5 h-3.5" />
            طباعة
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full max-w-full px-3 sm:px-6 py-4 space-y-4" dir="rtl">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#003459]">فواتير الكاشير والتحصيل (POS)</h2>
          <p className="text-xs text-[#7890a4] mt-0.5">تسجيل الدفعات النقدية والفيزا وسندات القبض</p>
        </div>
        <MobileActionButtons>
          <button className="flex items-center justify-center gap-2 rounded-xl bg-[#d10b0c] hover:bg-[#b70a0b] text-white px-4 py-2.5 text-xs font-extrabold shadow-sm transition">
            <Plus className="w-4 h-4" />
            فاتورة كاشير جديدة
          </button>
        </MobileActionButtons>
      </div>

      <ResponsiveTable 
        columns={columns}
        data={mockInvoices}
        keyExtractor={(inv) => inv.id}
      />
    </div>
  );
}
