import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Link, Route, Switch, Router as WouterRouter, useLocation, useParams } from 'wouter';
import { useEffect, useState } from 'react';
import {
  ArrowUpLeft, Bell, CalendarDays, Check, CheckCircle2, ChevronLeft, Circle,
  ClipboardList, Clock3, CreditCard, FileText, LayoutDashboard, MapPin,
  KeyRound, LogOut, Menu, MessageCircle, MoreHorizontal, Pill, Search,
  Settings, ShieldCheck, Star, Stethoscope, UserRound, Users, WalletCards, X,
} from 'lucide-react';
import logo from '@assets/image_1786095293096.png';
import mark from '@assets/image_1786095270348.png';

const queryClient = new QueryClient();

type View = 'home' | 'specialties' | 'appointments' | 'accounts' | 'profile' | 'settings';
type Role = 'patient' | 'doctor' | 'secretary' | 'admin';
type Session = { role: Role; name: string };

const patientDemo = { nationalId: '29801011234567', password: '1234' };
const doctorDemo = { username: 'doctor', password: 'doc123' };
const secretaryDemo = { username: 'secretary', password: 'sec123' };
const adminDemo = { username: 'admin', password: 'admin123' };

type PortalConfig = {
  path: string;
  role: Role;
  eyebrow: string;
  title: string;
  description: string;
  identityLabel: string;
  identityPlaceholder: string;
  submitLabel: string;
  demoHint: string;
};

const portalConfigs: Record<Role, PortalConfig> = {
  patient: {
    path: '/',
    role: 'patient',
    eyebrow: 'دخول بوابة المريض',
    title: 'مرحباً بعودتكِ',
    description: 'سجّلي الدخول للوصول إلى ملفك الطبي ومواعيدك.',
    identityLabel: 'الرقم القومي',
    identityPlaceholder: 'أدخلي الرقم القومي',
    submitLabel: 'دخول إلى بوابتي',
    demoHint: 'الرقم القومي 29801011234567 · كلمة المرور 1234',
  },
  doctor: {
    path: '/doc',
    role: 'doctor',
    eyebrow: 'دخول الأطباء',
    title: 'مساحة الطبيب',
    description: 'تابع جدولك وملفات مرضاك وسجّل الزيارات الطبية بأمان.',
    identityLabel: 'اسم المستخدم',
    identityPlaceholder: 'أدخل اسم المستخدم الطبي',
    submitLabel: 'دخول إلى لوحة الطبيب',
    demoHint: 'اسم المستخدم doctor · كلمة المرور doc123',
  },
  secretary: {
    path: '/sec',
    role: 'secretary',
    eyebrow: 'دخول السكرتارية',
    title: 'مساحة التشغيل',
    description: 'أديري الحجوزات ووصول المرضى وقائمة الانتظار من مكان واحد.',
    identityLabel: 'اسم المستخدم',
    identityPlaceholder: 'أدخل اسم مستخدم السكرتارية',
    submitLabel: 'دخول إلى لوحة السكرتارية',
    demoHint: 'اسم المستخدم secretary · كلمة المرور sec123',
  },
  admin: {
    path: '/admin',
    role: 'admin',
    eyebrow: 'دخول الإدارة',
    title: 'لوحة إدارة العيادات',
    description: 'إدارة المستخدمين والفروع والتقارير وإعدادات منظومة DenTrust.',
    identityLabel: 'اسم المستخدم',
    identityPlaceholder: 'أدخل اسم المستخدم',
    submitLabel: 'دخول إلى لوحة الإدارة',
    demoHint: 'اسم المستخدم admin · كلمة المرور admin123',
  },
};

function portalForPath(pathname: string): PortalConfig {
  const path = pathname.replace(/\/+$/, '') || '/';
  if (path === '/doc') return portalConfigs.doctor;
  if (path === '/sec') return portalConfigs.secretary;
  if (path === '/admin') return portalConfigs.admin;
  return portalConfigs.patient;
}

const navItems: { href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { href: '/', label: 'الرئيسية', icon: LayoutDashboard },
  { href: '/specialties', label: 'التخصصات', icon: Stethoscope },
  { href: '/appointments', label: 'حجوزاتي', icon: CalendarDays },
  { href: '/accounts', label: 'حساباتي', icon: CreditCard },
  { href: '/medical-profile', label: 'ملفي الطبي', icon: ClipboardList },
  { href: '/settings', label: 'الإعدادات', icon: Settings },
];

function AuthPage({
  config,
  onLogin,
}: {
  config: PortalConfig;
  onLogin: (session: Session) => void;
}) {
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const isPatient = config.role === 'patient';

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const matches = isPatient
      ? identity === patientDemo.nationalId && password === patientDemo.password
      : config.role === 'doctor'
        ? identity === doctorDemo.username && password === doctorDemo.password
        : config.role === 'secretary'
          ? identity === secretaryDemo.username && password === secretaryDemo.password
          : identity === adminDemo.username && password === adminDemo.password;

    if (!matches) {
      setError(`بيانات التجربة: ${config.demoHint}`);
      return;
    }

    setError('');
    const names: Record<Role, string> = {
      patient: 'سارة أحمد',
      doctor: 'د. ليان محمود',
      secretary: 'منى إبراهيم',
      admin: 'مدير النظام',
    };
    onLogin({ role: config.role, name: names[config.role] });
  };

  return (
    <main className="auth-page min-h-[100dvh] px-5 py-8 md:px-10">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[30px] bg-white shadow-[0_24px_80px_rgba(3,33,123,.14)] lg:grid-cols-[.85fr_1.15fr]">
          <section className="auth-brand relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="relative z-10">
              <img src={logo} alt="DenTrust" className="h-20 w-auto rounded-xl object-contain object-right" />
              <p className="mt-12 text-xs font-bold tracking-[.22em] text-[#a9e7f9]">رعاية مبنية على الثقة</p>
              <h1 className="mt-4 max-w-sm text-4xl font-extrabold leading-[1.35]">رحلتك الصحية تبدأ من هنا.</h1>
              <p className="mt-5 max-w-sm text-sm leading-7 text-white/70">
                ادخلي إلى مساحتك الصحية لمتابعة مواعيدك وملفك الطبي وحساباتك بكل وضوح وأمان.
              </p>
            </div>
            <div className="relative z-10 flex items-center gap-3 text-xs text-white/65">
              <ShieldCheck className="h-5 w-5 text-[#5fc9f3]" />
              بياناتك الطبية محمية وفق أعلى معايير الرعاية
            </div>
            <div className="auth-orbit absolute -bottom-28 -left-24 h-80 w-80 rounded-full border border-white/10" />
            <div className="auth-orbit absolute -right-20 top-20 h-56 w-56 rounded-full border border-white/10" />
          </section>

          <section className="p-6 md:p-12">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <img src={mark} alt="DenTrust" className="h-12 w-12 object-contain" />
              <span className="text-xs font-bold text-[#5e7891]">بوابة DenTrust</span>
            </div>
            <div className="mx-auto max-w-md">
              <div className="mb-8">
                 <p className="mb-2 text-xs font-bold text-[#d10b0c]">{config.eyebrow}</p>
                 <h2 className="text-3xl font-extrabold tracking-tight text-[#003459]">{config.title}</h2>
                 <p className="mt-3 text-sm leading-7 text-[#7890a4]">{config.description}</p>
              </div>

              <form className="space-y-5" onSubmit={submit}>
                <label className="block">
                  <span className="mb-2 block text-xs font-bold text-[#003459]">
                     {config.identityLabel}
                  </span>
                  <div className="relative">
                    {isPatient ? <UserRound className="auth-input-icon" /> : <KeyRound className="auth-input-icon" />}
                    <input
                      className="auth-input"
                      value={identity}
                      onChange={(event) => setIdentity(event.target.value)}
                       placeholder={config.identityPlaceholder}
                      inputMode={isPatient ? 'numeric' : 'text'}
                      autoComplete="username"
                      data-testid="input-login-identity"
                    />
                  </div>
                </label>
                <label className="block">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-[#003459]">كلمة المرور</span>
                    <button type="button" className="text-[11px] font-bold text-[#03217b]" onClick={() => setError('سيتم تفعيل استعادة كلمة المرور بعد ربط الحسابات')} data-testid="button-forgot-password">نسيتِ كلمة المرور؟</button>
                  </div>
                  <div className="relative">
                    <KeyRound className="auth-input-icon" />
                    <input
                      className="auth-input"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="أدخلي كلمة المرور"
                      type="password"
                      autoComplete="current-password"
                      data-testid="input-login-password"
                    />
                  </div>
                </label>
                {error && <p className="rounded-xl bg-[#fff1f1] px-4 py-3 text-xs font-semibold leading-6 text-[#b20a0b]" role="alert" data-testid="text-login-error">{error}</p>}
                <button className="red-action w-full rounded-xl py-3.5 text-sm font-extrabold" type="submit" data-testid="button-submit-login">
                   {config.submitLabel}
                </button>
              </form>

              <div className="mt-8 rounded-2xl border border-[#d8eef6] bg-[#f3fbfe] p-4">
                <p className="text-[11px] font-bold text-[#003459]">نسخة معاينة</p>
                <p className="mt-1 text-[11px] leading-5 text-[#668095]">
                  استخدمي بيانات التجربة المرفقة عند الحاجة. سيتم استبدالها بتسجيل دخول حقيقي بعد ربط Supabase.
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

const specialties = [
  { id: 'dental', name: 'طب الأسنان', detail: 'فحوصات، ترميم، وتجميل', icon: '✦', tone: 'blue' },
  { id: 'derma', name: 'الجلدية والتجميل', detail: 'عناية متخصصة بالبشرة', icon: '◌', tone: 'sky' },
  { id: 'ortho', name: 'العظام والمفاصل', detail: 'تشخيص وعلاج الحركة', icon: '＋', tone: 'navy' },
  { id: 'family', name: 'طب الأسرة', detail: 'رعاية متكاملة للعائلة', icon: '⌁', tone: 'red' },
];

function Notice({ text, onClose }: { text: string; onClose: () => void }) {
  return (
    <div className="notice fixed left-4 right-4 top-4 z-50 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl bg-[#003459] px-4 py-3 text-sm text-white shadow-2xl md:left-auto md:right-8 md:w-auto" role="status" data-testid="status-notice">
      <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#5fc9f3]" />{text}</span>
      <button onClick={onClose} aria-label="إغلاق التنبيه" data-testid="button-close-notice"><X className="h-4 w-4" /></button>
    </div>
  );
}

function ClinicShell({
  children,
  session,
  onLogout,
}: {
  children: React.ReactNode;
  session: Session;
  onLogout: () => void;
}) {
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const announce = (text: string) => setNotice(text);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(''), 4200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  return (
    <div className="app-shell flex" dir="rtl">
      {notice && <Notice text={notice} onClose={() => setNotice('')} />}
      <aside className={`app-sidebar fixed inset-y-0 right-0 z-40 hidden w-[258px] flex-col px-5 py-7 text-white md:flex ${mobileOpen ? '!flex' : ''}`} aria-label="التنقل الرئيسي">
        <div className="mb-10 flex items-center justify-between px-2">
          <img src={logo} alt="DenTrust Specialty Clinics" className="h-[66px] w-auto rounded-lg object-contain" data-testid="img-brand-logo" />
          <button className="text-white/70 md:hidden" onClick={() => setMobileOpen(false)} data-testid="button-close-menu"><X /></button>
        </div>
        <div className="mb-6 px-3 text-[10px] font-bold tracking-[.18em] text-[#8bdaf5]">مساحتك الصحية</div>
        <nav className="flex flex-1 flex-col gap-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? location === '/' : location.startsWith(href);
            return <Link href={href} key={href} onClick={() => setMobileOpen(false)} className={`sidebar-link flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${active ? 'active' : ''}`} data-testid={`link-nav-${label}`}>
              <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 1.8} /><span>{label}</span>
            </Link>;
          })}
        </nav>
        <div className="rounded-2xl border border-white/10 bg-white/10 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="h-4 w-4 text-[#5fc9f3]" />بياناتك في أمان</div>
          <p className="text-[11px] leading-5 text-white/60">نحافظ على خصوصية معلوماتك الطبية وفق أعلى معايير الرعاية.</p>
        </div>
        <div className="mt-6 flex items-center gap-3 border-t border-white/10 pt-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#5fc9f3] text-sm font-bold text-[#03217b]">{session.name.slice(0, 1)}</div>
          <div><p className="text-sm font-bold">{session.name}</p><p className="text-[10px] text-white/55">مريضة مسجلة</p></div>
          <MoreHorizontal className="mr-auto h-4 w-4 text-white/50" />
        </div>
      </aside>
      <main className="main-canvas min-h-[100dvh] w-full md:mr-[258px]">
        <header className="topbar sticky top-0 z-30 flex h-[76px] items-center justify-between px-5 md:px-10">
          <div className="flex items-center gap-3">
            <button className="rounded-xl p-2 text-[#03217b] md:hidden" onClick={() => setMobileOpen(true)} data-testid="button-open-menu"><Menu /></button>
            <div className="md:hidden"><img src={mark} alt="DenTrust" className="h-9 w-9 object-contain" data-testid="img-mobile-mark" /></div>
            <div className="hidden md:block"><p className="text-[11px] font-bold text-[#5e7891]">الأحد، ٢٥ فبراير ٢٠٢٤</p><h1 className="mt-0.5 text-base font-bold text-[#003459]">صباح الخير، {session.name}</h1></div>
          </div>
          <div className="flex items-center gap-2 md:gap-4">
            <button className="hidden items-center gap-2 rounded-xl border border-[#e1edf4] bg-white px-3 py-2 text-xs text-[#5e7891] md:flex" onClick={() => announce('البحث متاح قريباً في النسخة التجريبية')} data-testid="button-search"><Search className="h-4 w-4" />بحث</button>
            <button className="relative rounded-xl border border-[#e1edf4] bg-white p-2.5 text-[#03217b] transition hover:border-[#5fc9f3]" onClick={() => announce('لا توجد إشعارات جديدة')} aria-label="الإشعارات" data-testid="button-notifications"><Bell className="h-[18px] w-[18px]" /><span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#d10b0c]" /></button>
            <div className="hidden h-9 w-px bg-[#e1edf4] md:block" />
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#dff5fc] text-sm font-bold text-[#03217b]">{session.name.slice(0, 1)}</div>
              <span className="hidden text-sm font-bold text-[#003459] md:block">{session.name}</span>
              <button className="rounded-xl p-2 text-[#668095] transition hover:bg-[#eaf8fd] hover:text-[#03217b]" onClick={onLogout} aria-label="تسجيل الخروج" data-testid="button-patient-logout"><LogOut className="h-4 w-4" /></button>
            </div>
          </div>
        </header>
        {children}
        <nav className="nav-mobile fixed bottom-0 left-0 right-0 z-30 grid grid-cols-4 border-t border-[#e1edf4] bg-white/95 px-2 py-2 backdrop-blur md:hidden">
          {navItems.slice(0, 4).map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? location === '/' : location.startsWith(href);
            return <Link href={href} key={href} className={`flex flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold ${active ? 'text-[#03217b] bg-[#eaf8fd]' : 'text-[#7890a4]'}`} data-testid={`mobile-nav-${label}`}><Icon className="h-[18px] w-[18px]" /><span>{label}</span></Link>;
          })}
        </nav>
      </main>
    </div>
  );
}

function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="mb-7 page-enter"><p className="mb-2 text-xs font-bold text-[#d10b0c]">{eyebrow}</p><h2 className="text-2xl font-extrabold tracking-tight text-[#003459] md:text-3xl">{title}</h2><p className="mt-2 max-w-2xl text-sm leading-7 text-[#668095]">{description}</p></div>;
}

function HomePage() {
  const [, setLocation] = useLocation();
  const [queue, setQueue] = useState(4);
  const [notice, setNotice] = useState('');
  const announce = (text: string) => setNotice(text);
  useEffect(() => { if (!notice) return; const t = window.setTimeout(() => setNotice(''), 4200); return () => window.clearTimeout(t); }, [notice]);

  return <div className="mx-auto max-w-[1400px] px-5 py-7 md:px-10 md:py-10">
    {notice && <Notice text={notice} onClose={() => setNotice('')} />}
    <div className="mb-7 flex items-end justify-between gap-4 md:mb-9">
      <div><p className="mb-2 text-xs font-bold text-[#d10b0c]">لوحة المريض</p><h2 className="text-2xl font-extrabold tracking-tight text-[#003459] md:text-[30px]">أهلاً بكِ في رعايتك الصحية</h2><p className="mt-2 text-sm text-[#668095]">كل ما تحتاجينه لمتابعة رحلتك العلاجية في مكان واحد.</p></div>
      <div className="hidden items-center gap-2 rounded-full bg-[#eaf8fd] px-3 py-2 text-xs font-bold text-[#03217b] md:flex"><ShieldCheck className="h-4 w-4" />رعاية مبنية على الثقة</div>
    </div>

    <section className="hero-panel relative overflow-hidden rounded-[26px] p-6 shadow-[0_18px_40px_rgba(3,33,123,.18)] md:p-8" data-testid="card-upcoming-appointment">
      <div className="relative z-10 grid gap-7 lg:grid-cols-[1.25fr_.75fr] lg:items-center">
        <div><div className="mb-5 flex items-center gap-2 text-xs font-semibold text-[#a9e7f9]"><span className="h-2 w-2 rounded-full bg-[#5fc9f3]" />الموعد القادم</div><h3 className="max-w-xl text-2xl font-extrabold leading-[1.35] md:text-[30px]">موعدك القادم مع<br /><span className="text-[#5fc9f3]">د. ليان محمود</span></h3><p className="mt-3 text-sm text-white/70">استشارية طب الأسنان التجميلي</p><div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold"><span className="hero-glass flex items-center gap-2 rounded-lg px-3 py-2"><CalendarDays className="h-4 w-4 text-[#5fc9f3]" />الأربعاء، ٢٨ فبراير</span><span className="hero-glass flex items-center gap-2 rounded-lg px-3 py-2"><Clock3 className="h-4 w-4 text-[#5fc9f3]" />٠٥:٣٠ مساءً</span></div><div className="mt-7 flex flex-wrap gap-3"><button className="red-action rounded-xl px-5 py-3 text-xs font-bold" onClick={() => announce('تم فتح خيارات إدارة الموعد')} data-testid="button-manage-appointment">إدارة الموعد</button><button className="rounded-xl border border-white/25 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10" onClick={() => announce('تم نسخ تفاصيل الموعد')} data-testid="button-copy-appointment">نسخ التفاصيل</button></div></div>
        <div className="hero-glass rounded-2xl p-5"><div className="mb-4 flex items-center justify-between"><span className="text-sm font-bold">تقدم الدور</span><span className="rounded-full bg-[#5fc9f3] px-2.5 py-1 text-[10px] font-extrabold text-[#03217b]">قريباً</span></div><div className="mb-2 flex items-end justify-between"><span className="text-4xl font-extrabold text-[#5fc9f3]">{queue}</span><span className="pb-1 text-xs text-white/60">مرضى قبلك</span></div><div className="progress-track h-2 overflow-hidden rounded-full"><div className="progress-fill h-full rounded-full" style={{ width: `${Math.max(24, 76 - queue * 5)}%` }} /></div><div className="mt-4 flex items-start gap-2 text-xs leading-5 text-white/65"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5fc9f3]" />فرع طريق الملك عبدالله<br />الطابق الثاني، عيادة ٢٠٤</div><button className="mt-4 flex w-full items-center justify-between rounded-lg border border-white/15 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-white/10" onClick={() => { setQueue(queue > 1 ? queue - 1 : 6); announce('تم تحديث حالة الدور'); }} data-testid="button-refresh-queue">تحديث حالة الدور <ArrowUpLeft className="h-4 w-4 text-[#5fc9f3]" /></button></div>
      </div>
      <div className="absolute -bottom-24 -left-12 h-48 w-48 rounded-full border border-white/10" /><div className="absolute -bottom-16 -left-4 h-32 w-32 rounded-full border border-white/10" />
    </section>

    <section className="mt-7 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
      <div className="surface rounded-2xl p-5 md:p-6"><div className="mb-5 flex items-center justify-between"><div><h3 className="font-extrabold text-[#003459]">اكتشفي تخصصاتنا</h3><p className="mt-1 text-xs text-[#7890a4]">خبرة متخصصة، قريبة منك</p></div><Link href="/specialties" className="flex items-center gap-1 text-xs font-bold text-[#03217b]" data-testid="link-view-specialties">عرض الكل<ChevronLeft className="h-4 w-4" /></Link></div><div className="grid grid-cols-2 gap-3 md:grid-cols-4">{specialties.map((item, index) => <button key={item.id} onClick={() => setLocation('/specialties')} className={`surface-hover group rounded-xl border border-[#e5eff5] p-3 text-right stagger-${index + 1}`} data-testid={`card-specialty-${item.id}`}><div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-xl ${item.tone === 'red' ? 'bg-[#fff0f0] text-[#d10b0c]' : 'icon-tile'}`}>{item.icon}</div><p className="text-xs font-extrabold text-[#003459]">{item.name}</p><p className="mt-1 text-[10px] leading-4 text-[#7890a4]">{item.detail}</p></button>)}</div></div>
      <div className="surface rounded-2xl p-5 md:p-6" data-testid="card-account-balance"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2"><div className="icon-tile rounded-xl p-2"><WalletCards className="h-4 w-4" /></div><h3 className="font-extrabold text-[#003459]">الرصيد المستحق</h3></div><Link href="/accounts" className="text-xs font-bold text-[#03217b]" data-testid="link-view-accounts">التفاصيل</Link></div><p className="text-3xl font-extrabold text-[#003459]">٢٨٥ <span className="text-sm font-semibold text-[#7890a4]">ر.س</span></p><p className="mt-2 text-xs text-[#7890a4]">فاتورة واحدة بانتظار السداد</p><div className="mt-5 flex items-center justify-between border-t border-[#edf3f7] pt-4"><span className="flex items-center gap-1.5 text-[11px] text-[#668095]"><Clock3 className="h-3.5 w-3.5" />تستحق في ٠٣ مارس</span><button className="red-action rounded-lg px-3 py-2 text-[11px] font-bold" onClick={() => announce('تم اختيار الفاتورة للسداد — هذه نسخة تجريبية')} data-testid="button-pay-balance">سداد الآن</button></div></div>
    </section>

    <section className="mt-7 grid gap-5 md:grid-cols-2">
      <div className="surface rounded-2xl p-5 md:p-6" data-testid="card-prescriptions"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-2"><div className="icon-tile rounded-xl p-2"><Pill className="h-4 w-4" /></div><h3 className="font-extrabold text-[#003459]">وصفاتي النشطة</h3></div><Link href="/medical-profile" className="flex items-center gap-1 text-xs font-bold text-[#03217b]" data-testid="link-view-prescriptions">عرض الملف<ChevronLeft className="h-4 w-4" /></Link></div><div className="flex items-center justify-between rounded-xl bg-[#f7fbfd] p-3"><div><p className="text-sm font-bold text-[#003459]">غسول فم طبي</p><p className="mt-1 text-[11px] text-[#7890a4]">مرتين يومياً · متبقي ١٢ يوماً</p></div><span className="rounded-full bg-[#e8f8f0] px-2.5 py-1 text-[10px] font-bold text-[#18885b]">نشطة</span></div><div className="mt-3 flex items-center justify-between rounded-xl bg-[#f7fbfd] p-3"><div><p className="text-sm font-bold text-[#003459]">مسكن ألم ٤٠٠ ملغ</p><p className="mt-1 text-[11px] text-[#7890a4]">عند الحاجة · متبقي ١٨ قرصاً</p></div><span className="rounded-full bg-[#e8f8f0] px-2.5 py-1 text-[10px] font-bold text-[#18885b]">نشطة</span></div></div>
      <div className="surface rounded-2xl p-5 md:p-6" data-testid="card-shortcuts"><div className="mb-5 flex items-center justify-between"><div><h3 className="font-extrabold text-[#003459]">وصول سريع</h3><p className="mt-1 text-xs text-[#7890a4]">اختصارات ملفك الطبي</p></div><FileText className="h-5 w-5 text-[#5fc9f3]" /></div><div className="grid grid-cols-3 gap-3"><Link href="/medical-profile" className="surface-hover rounded-xl border border-[#e5eff5] p-3 text-center" data-testid="link-lab-results"><div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#fff4e8] text-[#d47a17]"><FileText className="h-4 w-4" /></div><span className="text-[11px] font-bold text-[#003459]">نتائج الفحوصات</span></Link><Link href="/medical-profile" className="surface-hover rounded-xl border border-[#e5eff5] p-3 text-center" data-testid="link-medical-history"><div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#eaf8fd] text-[#03217b]"><ClipboardList className="h-4 w-4" /></div><span className="text-[11px] font-bold text-[#003459]">السجل الطبي</span></Link><button onClick={() => announce('تواصلي مع منسقة الرعاية عبر واتساب')} className="surface-hover rounded-xl border border-[#e5eff5] p-3 text-center" data-testid="button-whatsapp-complaint"><div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-[#e8f8f0] text-[#168b5a]"><MessageCircle className="h-4 w-4" /></div><span className="text-[11px] font-bold text-[#003459]">شكوى أو مساعدة</span></button></div></div>
    </section>

    <section className="mt-7 flex flex-col gap-4 rounded-2xl border border-[#cfeaf4] bg-[#eaf8fd] p-5 md:flex-row md:items-center md:justify-between md:px-7"><div className="flex items-start gap-4"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#03217b] text-white"><MessageCircle className="h-5 w-5" /></div><div><h3 className="font-extrabold text-[#003459]">هل تحتاجين إلى مساعدة؟</h3><p className="mt-1 text-xs leading-6 text-[#5e7891]">فريق تجربة المريض متاح لمساعدتك في أي استفسار أو شكوى.</p></div></div><button onClick={() => announce('سيتم تحويلك إلى منسقة تجربة المريض قريباً')} className="blue-action flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold" data-testid="button-contact-care">تواصلي مع المنسقة<ArrowUpLeft className="h-4 w-4" /></button></section>
  </div>;
}

function SpecialtiesPage() {
  const [, setLocation] = useLocation();
  return <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10"><PageIntro eyebrow="اكتشفي خدماتنا" title="التخصصات الطبية" description="رعاية متخصصة تجمع بين الخبرة الطبية والاهتمام بالتفاصيل، لتمنحي نفسك وعائلتك تجربة أكثر اطمئناناً." /><div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">{specialties.map((item) => <button key={item.id} onClick={() => setLocation(`/specialties/${item.id}`)} className="surface surface-hover rounded-2xl p-5 text-right" data-testid={`specialty-detail-${item.id}`}><div className={`mb-8 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${item.tone === 'red' ? 'bg-[#fff0f0] text-[#d10b0c]' : 'icon-tile'}`}>{item.icon}</div><h3 className="text-base font-extrabold text-[#003459]">{item.name}</h3><p className="mt-2 text-xs leading-6 text-[#7890a4]">{item.detail}</p><span className="mt-6 flex items-center gap-1 text-xs font-bold text-[#03217b]">عرض الأطباء<ChevronLeft className="h-4 w-4" /></span></button>)}</div><div className="mt-6 rounded-2xl bg-[#03217b] p-6 text-white md:p-8"><div className="flex flex-col justify-between gap-4 md:flex-row md:items-center"><div><p className="text-xs font-bold text-[#5fc9f3]">باقات الرعاية</p><h3 className="mt-2 text-xl font-extrabold">خطط مصممة لاحتياجك</h3><p className="mt-2 text-xs leading-6 text-white/65">اكتشفي باقات الفحص والعناية المتاحة لدى عيادات DenTrust.</p></div><button onClick={() => setLocation('/appointments')} className="red-action flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-xs font-bold" data-testid="button-explore-packages">استكشفي الباقات<ArrowUpLeft className="h-4 w-4" /></button></div></div></div>;
}

const doctorsMockData: Record<string, { id: string, name: string, image: string, stars: number, price: number, title: string }[]> = {
  dental: [
    { id: 'd1', name: 'د. ليان محمود', image: 'https://i.pravatar.cc/150?u=d1', stars: 5, price: 150, title: 'استشارية طب الأسنان التجميلي' },
    { id: 'd2', name: 'د. أحمد سامي', image: 'https://i.pravatar.cc/150?u=d2', stars: 4, price: 120, title: 'أخصائي جراحة الفم والأسنان' },
  ],
  derma: [
    { id: 'd3', name: 'د. نورة الخالد', image: 'https://i.pravatar.cc/150?u=d3', stars: 5, price: 200, title: 'استشارية الأمراض الجلدية' },
  ],
  ortho: [
    { id: 'd4', name: 'د. خالد حسن', image: 'https://i.pravatar.cc/150?u=d4', stars: 4, price: 180, title: 'استشاري العظام والمفاصل' },
  ],
  family: [
    { id: 'd5', name: 'د. منى إبراهيم', image: 'https://i.pravatar.cc/150?u=d5', stars: 5, price: 100, title: 'أخصائية طب الأسرة' },
  ],
};

function getDoctorById(id: string) {
  for (const specialtyDocs of Object.values(doctorsMockData)) {
    const doc = specialtyDocs.find(d => d.id === id);
    if (doc) return doc;
  }
  return null;
}

function DoctorCard({ doc }: { doc: { id: string, name: string, image: string, stars: number, price: number, title: string } }) {
  const [, setLocation] = useLocation();
  
  return (
    <div className="surface rounded-2xl p-5 md:p-6 transition hover:shadow-[0_8px_30px_rgba(3,33,123,.08)]">
      <div className="mb-5 flex items-center gap-4 border-b border-[#edf3f7] pb-5">
        <img src={doc.image} alt={doc.name} className="h-16 w-16 rounded-2xl object-cover shadow-sm" />
        <div>
          <h3 className="text-lg font-extrabold text-[#003459]">{doc.name}</h3>
          <p className="mt-1 text-xs font-semibold text-[#7890a4]">{doc.title}</p>
          <div className="mt-2 flex items-center gap-1 text-[#f59e0b]">
            {Array.from({ length: doc.stars }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
            {Array.from({ length: 5 - doc.stars }).map((_, i) => <Star key={i + 5} className="h-4 w-4 text-[#e1edf4] fill-current" />)}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] text-[#7890a4]">سعر الكشف</p>
          <p className="mt-1 text-base font-extrabold text-[#003459]">{doc.price} <span className="text-xs font-semibold">ر.س</span></p>
        </div>
        <button className="red-action rounded-xl px-5 py-3 text-xs font-bold" onClick={() => setLocation(`/book/${doc.id}`)} data-testid={`button-book-${doc.id}`}>
          رؤية المواعيد للحجز
        </button>
      </div>
    </div>
  );
}

function DoctorBookingPage({ params }: { params: { id: string } }) {
  const [, setLocation] = useLocation();
  const doc = getDoctorById(params.id);
  const [selectedDate, setSelectedDate] = useState<number>(0);
  const [selectedTime, setSelectedTime] = useState<string>('');
  
  if (!doc) return <div className="flex h-screen items-center justify-center text-sm font-bold text-[#7890a4]">عذراً، الطبيب غير موجود.</div>;

  const dates = Array.from({ length: 14 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const dayName = new Intl.DateTimeFormat('ar-EG', { weekday: 'short' }).format(d);
    const dayNumber = d.getDate();
    return { index: i, dayName: i === 0 ? 'اليوم' : i === 1 ? 'غداً' : dayName, dayNumber };
  });

  const times = ['10:00 ص', '10:30 ص', '11:00 ص', '12:30 م', '01:00 م', '02:30 م', '04:00 م', '05:30 م', '06:00 م'];

  return (
    <div className="mx-auto max-w-[1000px] px-5 py-8 md:px-10 md:py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold text-[#d10b0c]">تأكيد الموعد</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#003459] md:text-3xl">حجز موعدك الطبي</h2>
          <p className="mt-2 text-sm leading-7 text-[#668095]">اختاري الوقت المناسب لكِ لبدء الاستشارة الطبية.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-[#dcebf2] bg-white px-4 py-3 text-xs font-bold text-[#03217b] transition hover:bg-[#eaf8fd]" onClick={() => window.history.back()}>
          <ChevronLeft className="h-4 w-4" /> عودة للخلف
        </button>
      </div>

      <div className="surface mb-8 rounded-2xl p-6 md:p-8">
        <div className="flex items-center gap-5">
          <img src={doc.image} alt={doc.name} className="h-20 w-20 rounded-2xl object-cover shadow-sm md:h-24 md:w-24" />
          <div>
            <h3 className="text-xl font-extrabold text-[#003459] md:text-2xl">{doc.name}</h3>
            <p className="mt-1 text-xs font-semibold text-[#7890a4] md:text-sm">{doc.title}</p>
            <div className="mt-3 flex items-center gap-1 text-[#f59e0b]">
              {Array.from({ length: doc.stars }).map((_, i) => <Star key={i} className="h-4 w-4 fill-current" />)}
              {Array.from({ length: 5 - doc.stars }).map((_, i) => <Star key={i + 5} className="h-4 w-4 text-[#e1edf4] fill-current" />)}
            </div>
          </div>
          <div className="mr-auto hidden rounded-xl bg-[#f7fbfd] p-4 text-center md:block">
            <p className="text-[11px] font-bold text-[#7890a4]">سعر الكشف التقديري</p>
            <p className="mt-1 text-xl font-extrabold text-[#003459]">{doc.price} <span className="text-xs">ر.س</span></p>
          </div>
        </div>
      </div>

      <div className="surface rounded-3xl p-6 shadow-[0_12px_40px_rgba(3,33,123,.05)] md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#03217b] text-sm font-bold text-white">١</div>
          <h3 className="text-base font-extrabold text-[#003459]">اختاري اليوم المناسب</h3>
        </div>
        <div className="mb-10 flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
          {dates.map((d) => (
            <button
              key={d.index}
              onClick={() => { setSelectedDate(d.index); setSelectedTime(''); }}
              className={`flex h-20 w-[72px] shrink-0 flex-col items-center justify-center rounded-2xl border transition-all ${
                selectedDate === d.index 
                  ? 'border-[#5fc9f3] bg-[#03217b] text-white shadow-lg' 
                  : 'border-[#e1edf4] bg-white text-[#668095] hover:border-[#5fc9f3] hover:bg-[#eaf8fd]'
              }`}
            >
              <span className="text-[11px] font-bold">{d.dayName}</span>
              <span className="mt-1 text-xl font-extrabold">{d.dayNumber}</span>
            </button>
          ))}
        </div>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#03217b] text-sm font-bold text-white">٢</div>
          <h3 className="text-base font-extrabold text-[#003459]">اختاري الوقت المتاح</h3>
        </div>
        <div className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-6">
          {times.map((t) => (
            <button
              key={t}
              onClick={() => setSelectedTime(t)}
              className={`rounded-xl border py-3 text-xs font-bold transition-all ${
                selectedTime === t
                  ? 'border-[#5fc9f3] bg-[#eaf8fd] text-[#03217b]'
                  : 'border-[#e1edf4] bg-white text-[#668095] hover:border-[#5fc9f3]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="mt-10 border-t border-[#edf3f7] pt-8">
          <button 
            disabled={!selectedTime}
            className={`w-full rounded-2xl py-4 text-sm font-extrabold text-white transition-all ${
              selectedTime ? 'bg-[#03217b] hover:bg-[#003459] shadow-lg' : 'bg-[#dcebf2] text-[#7890a4] cursor-not-allowed'
            }`} 
            onClick={() => {
              if (selectedTime) setLocation('/appointments');
            }}
          >
            تأكيد الحجز {selectedTime ? `الخاص بك في ${selectedTime}` : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

function SpecialtyDoctorsPage({ params }: { params: { id: string } }) {
  const [, setLocation] = useLocation();
  const specialty = specialties.find(s => s.id === params.id) || specialties[0];
  const doctors = doctorsMockData[specialty.id] || [];

  return (
    <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-bold text-[#d10b0c]">{specialty.name}</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#003459] md:text-3xl">الأطباء المتاحون</h2>
          <p className="mt-2 text-sm leading-7 text-[#668095]">اختاري الطبيب المناسب لبدء الاستشارة الطبية.</p>
        </div>
        <button className="flex items-center gap-2 rounded-xl border border-[#dcebf2] bg-white px-4 py-3 text-xs font-bold text-[#03217b] transition hover:bg-[#eaf8fd]" onClick={() => setLocation('/specialties')}>
          <ChevronLeft className="h-4 w-4" /> عودة للتخصصات
        </button>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {doctors.map(doc => (
          <DoctorCard key={doc.id} doc={doc} />
        ))}
        {doctors.length === 0 && (
          <div className="col-span-full rounded-2xl bg-[#f7fbfd] p-8 text-center">
            <p className="text-sm font-bold text-[#7890a4]">عذراً، لا يوجد أطباء متاحون في هذا التخصص حالياً.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AppointmentsPage() {
  const [notice, setNotice] = useState('');
  return <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10">{notice && <Notice text={notice} onClose={() => setNotice('')} />}<PageIntro eyebrow="مواعيدك" title="حجوزاتي" description="تابعي مواعيدك القادمة والسابقة، واحتفظي بكل تفاصيل زيارتك في متناول يدك." /><div className="surface rounded-2xl p-5 md:p-7"><div className="mb-5 flex items-center justify-between border-b border-[#edf3f7] pb-5"><div><span className="rounded-full bg-[#e8f8f0] px-3 py-1.5 text-[10px] font-bold text-[#18885b]">موعد قادم</span><h3 className="mt-3 text-lg font-extrabold text-[#003459]">استشارة طب الأسنان التجميلي</h3></div><CalendarDays className="h-7 w-7 text-[#5fc9f3]" /></div><div className="grid gap-4 text-sm md:grid-cols-3"><div className="rounded-xl bg-[#f7fbfd] p-4"><p className="text-[11px] text-[#7890a4]">الطبيبة</p><p className="mt-2 font-bold text-[#003459]">د. ليان محمود</p></div><div className="rounded-xl bg-[#f7fbfd] p-4"><p className="text-[11px] text-[#7890a4]">التاريخ والوقت</p><p className="mt-2 font-bold text-[#003459]">الأربعاء، ٢٨ فبراير · ٠٥:٣٠ مساءً</p></div><div className="rounded-xl bg-[#f7fbfd] p-4"><p className="text-[11px] text-[#7890a4]">الموقع</p><p className="mt-2 font-bold text-[#003459]">فرع طريق الملك عبدالله</p></div></div><div className="mt-5 flex flex-wrap gap-3"><button className="red-action rounded-xl px-5 py-3 text-xs font-bold" onClick={() => setNotice('تم فتح طلب تعديل الموعد — سيتواصل معك الفريق')} data-testid="button-reschedule">تعديل الموعد</button><button className="rounded-xl border border-[#dcebf2] px-5 py-3 text-xs font-bold text-[#03217b]" onClick={() => setNotice('تفاصيل الموعد محفوظة في نسختك التجريبية')} data-testid="button-save-appointment">حفظ التفاصيل</button></div></div><div className="mt-5 grid gap-4 md:grid-cols-2"><div className="surface rounded-2xl p-5"><h3 className="font-extrabold text-[#003459]">رحلتك مع العيادة</h3><div className="mt-5 flex items-center justify-between text-center text-[10px] text-[#7890a4]"><div><CheckCircle2 className="mx-auto mb-2 h-5 w-5 text-[#18885b]" /><span>تم الحجز</span></div><div className="h-px flex-1 bg-[#5fc9f3]" /><div><Circle className="mx-auto mb-2 h-5 w-5 text-[#5fc9f3]" /><span>قيد الانتظار</span></div><div className="h-px flex-1 bg-[#dcebf2]" /><div><Circle className="mx-auto mb-2 h-5 w-5 text-[#b6c7d2]" /><span>اكتمال الزيارة</span></div></div></div><div className="surface rounded-2xl p-5"><h3 className="font-extrabold text-[#003459]">المواعيد السابقة</h3><p className="mt-3 text-xs leading-6 text-[#7890a4]">لديك زيارة مكتملة في ١٤ يناير ٢٠٢٤ لدى قسم طب الأسنان.</p></div></div></div>;
}

function AccountsPage() {
  const [paid, setPaid] = useState(false);
  return <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10"><PageIntro eyebrow="الجانب المالي" title="حساباتي" description="نظرة واضحة على الفواتير والمدفوعات المرتبطة بزياراتك في DenTrust." /><div className="grid gap-5 md:grid-cols-[.8fr_1.2fr]"><div className="hero-panel rounded-2xl p-6 text-white"><WalletCards className="mb-8 h-7 w-7 text-[#5fc9f3]" /><p className="text-xs text-white/65">إجمالي الرصيد المستحق</p><p className="mt-2 text-4xl font-extrabold">{paid ? '٠' : '٢٨٥'} <span className="text-sm">ر.س</span></p><p className="mt-3 text-xs text-white/60">{paid ? 'لا توجد فواتير مستحقة حالياً' : 'آخر تحديث: اليوم، ٠٩:٤٠ ص'}</p></div><div className="surface rounded-2xl p-6"><div className="flex items-start justify-between"><div><span className="text-[10px] font-bold text-[#d10b0c]">فاتورة رقم #DT-24018</span><h3 className="mt-2 font-extrabold text-[#003459]">استشارة طب الأسنان التجميلي</h3><p className="mt-2 text-xs text-[#7890a4]">٢٨ فبراير ٢٠٢٤ · فرع طريق الملك عبدالله</p></div><span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${paid ? 'bg-[#e8f8f0] text-[#18885b]' : 'bg-[#fff4e8] text-[#b76a10]'}`}>{paid ? 'مدفوعة' : 'مستحقة'}</span></div><div className="mt-7 flex items-end justify-between border-t border-[#edf3f7] pt-5"><span className="text-xs text-[#7890a4]">المبلغ الإجمالي</span><strong className="text-xl text-[#003459]">٢٨٥ ر.س</strong></div><button disabled={paid} onClick={() => setPaid(true)} className={`mt-5 w-full rounded-xl py-3 text-xs font-bold ${paid ? 'cursor-default bg-[#e8f8f0] text-[#18885b]' : 'red-action'}`} data-testid="button-account-payment">{paid ? 'تم تسجيل السداد' : 'سداد الفاتورة'}</button></div></div></div>;
}

function ProfilePage() {
  return <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10"><PageIntro eyebrow="معلوماتك الصحية" title="ملفي الطبي" description="ملخص آمن ومبسط للمعلومات التي تساعد فريقك الطبي على تقديم رعاية أفضل." /><div className="grid gap-5 md:grid-cols-2"><div className="surface rounded-2xl p-6"><div className="mb-5 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8fd] text-[#03217b]"><UserRound /></div><div><h3 className="font-extrabold text-[#003459]">البيانات الأساسية</h3><p className="text-xs text-[#7890a4]">آخر تحديث منذ ٣ أشهر</p></div></div><div className="grid grid-cols-2 gap-3 text-xs"><div className="rounded-xl bg-[#f7fbfd] p-3"><span className="text-[#7890a4]">الاسم</span><strong className="mt-1 block text-[#003459]">سارة أحمد</strong></div><div className="rounded-xl bg-[#f7fbfd] p-3"><span className="text-[#7890a4]">فصيلة الدم</span><strong className="mt-1 block text-[#003459]">O+</strong></div><div className="rounded-xl bg-[#f7fbfd] p-3"><span className="text-[#7890a4]">الحساسية</span><strong className="mt-1 block text-[#003459]">لا توجد</strong></div><div className="rounded-xl bg-[#f7fbfd] p-3"><span className="text-[#7890a4]">الطوارئ</span><strong className="mt-1 block text-[#003459]">متاح للفريق</strong></div></div></div><div className="surface rounded-2xl p-6"><div className="mb-5 flex items-center justify-between"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#fff4e8] text-[#d47a17]"><Pill /></div><h3 className="font-extrabold text-[#003459]">الوصفات النشطة</h3></div><span className="text-xs font-bold text-[#5e7891]">٢ وصفة</span></div><div className="space-y-3"><div className="flex items-center justify-between rounded-xl border border-[#edf3f7] p-3"><span className="text-xs font-bold text-[#003459]">غسول فم طبي</span><span className="text-[10px] text-[#18885b]">نشطة</span></div><div className="flex items-center justify-between rounded-xl border border-[#edf3f7] p-3"><span className="text-xs font-bold text-[#003459]">مسكن ألم ٤٠٠ ملغ</span><span className="text-[10px] text-[#18885b]">نشطة</span></div></div></div></div><div className="mt-5 surface rounded-2xl p-6"><div className="flex items-center justify-between"><div><h3 className="font-extrabold text-[#003459]">نتائج الفحوصات</h3><p className="mt-1 text-xs text-[#7890a4]">ملفاتك الطبية الأخيرة</p></div><FileText className="text-[#5fc9f3]" /></div><div className="mt-5 rounded-xl bg-[#f7fbfd] p-4 text-xs text-[#668095]">لا توجد نتائج جديدة منذ آخر زيارة. ستظهر نتائجك هنا فور اعتمادها من الفريق الطبي.</div></div></div>;
}

function SettingsPage() {
  const [saved, setSaved] = useState(false);
  return <div className="mx-auto max-w-[1400px] px-5 py-8 md:px-10 md:py-10"><PageIntro eyebrow="تفضيلاتك" title="الإعدادات" description="تحكمي في تجربة استخدامك وإشعاراتك داخل بوابة DenTrust." /><div className="surface max-w-2xl rounded-2xl p-6"><div className="flex items-center justify-between border-b border-[#edf3f7] pb-5"><div><h3 className="font-extrabold text-[#003459]">إشعارات المواعيد</h3><p className="mt-1 text-xs text-[#7890a4]">تنبيه قبل موعدك بـ ٢٤ ساعة</p></div><button onClick={() => setSaved(!saved)} className={`relative h-7 w-12 rounded-full transition ${saved ? 'bg-[#03217b]' : 'bg-[#d5e2e9]'}`} aria-label="تفعيل إشعارات المواعيد" data-testid="switch-appointment-notifications"><span className={`absolute top-1 h-5 w-5 rounded-full bg-white transition-all ${saved ? 'right-1' : 'right-6'}`} /></button></div><div className="flex items-center justify-between border-b border-[#edf3f7] py-5"><div><h3 className="font-extrabold text-[#003459]">لغة البوابة</h3><p className="mt-1 text-xs text-[#7890a4]">العربية · جاهزة للتبديل إلى English</p></div><span className="rounded-lg bg-[#eaf8fd] px-3 py-2 text-xs font-bold text-[#03217b]">العربية</span></div><div className="flex items-center justify-between pt-5"><div><h3 className="font-extrabold text-[#003459]">خصوصية الحساب</h3><p className="mt-1 text-xs text-[#7890a4]">بياناتك الطبية مشفرة ومحمية</p></div><ShieldCheck className="text-[#18885b]" /></div></div></div>;
}

function AdminDashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [notice, setNotice] = useState('');
  const announce = (text: string) => setNotice(text);

  return (
    <main className="admin-page min-h-[100dvh] px-5 py-6 md:px-10 md:py-8" dir="rtl">
      {notice && <Notice text={notice} onClose={() => setNotice('')} />}
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={mark} alt="DenTrust" className="h-12 w-12 rounded-xl object-contain" />
            <div>
              <p className="text-xs font-bold text-[#d10b0c]">لوحة الإدارة</p>
              <h1 className="mt-1 text-2xl font-extrabold text-[#003459]">صباح الخير، {session.name}</h1>
            </div>
          </div>
          <button className="flex items-center gap-2 rounded-xl border border-[#dcebf2] bg-white px-4 py-3 text-xs font-bold text-[#003459] transition hover:border-[#5fc9f3]" onClick={onLogout} data-testid="button-admin-logout">
            <LogOut className="h-4 w-4" /> تسجيل الخروج
          </button>
        </header>

        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'مواعيد اليوم', value: '٢٤', detail: '٣ قيد الانتظار', icon: CalendarDays, tone: 'blue' },
            { label: 'مرضى مسجلون', value: '١٬٢٨٤', detail: '+١٢ هذا الأسبوع', icon: Users, tone: 'sky' },
            { label: 'إيرادات اليوم', value: '١٨٬٤٥٠', detail: 'جنيه مصري', icon: WalletCards, tone: 'green' },
            { label: 'طلبات متابعة', value: '٧', detail: 'تحتاج إجراء', icon: ClipboardList, tone: 'red' },
          ].map(({ label, value, detail, icon: Icon, tone }) => (
            <div className="surface rounded-2xl p-5" key={label}>
              <div className="mb-5 flex items-center justify-between">
                <div className={`admin-icon ${tone}`}><Icon className="h-5 w-5" /></div>
                <span className="text-[10px] font-semibold text-[#7890a4]">{detail}</span>
              </div>
              <p className="text-3xl font-extrabold text-[#003459]">{value}</p>
              <p className="mt-1 text-xs font-semibold text-[#668095]">{label}</p>
            </div>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between">
              <div><h2 className="font-extrabold text-[#003459]">حجوزات اليوم</h2><p className="mt-1 text-xs text-[#7890a4]">متابعة حالة المرضى والزيارات</p></div>
              <button className="text-xs font-bold text-[#03217b]" onClick={() => announce('تم تحديث قائمة الحجوزات')} data-testid="button-refresh-admin-appointments">تحديث القائمة</button>
            </div>
            <div className="space-y-3">
              {[
                { name: 'سارة أحمد', doctor: 'د. ليان محمود', time: '٠٥:٣٠ م', status: 'قيد الانتظار', statusClass: 'waiting' },
                { name: 'محمد علي', doctor: 'د. خالد حسن', time: '٠٦:٠٠ م', status: 'تم التأكيد', statusClass: 'confirmed' },
                { name: 'نور سامح', doctor: 'د. ليان محمود', time: '٠٦:٣٠ م', status: 'جاري الكشف', statusClass: 'active' },
              ].map((appointment) => (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7fbfd] p-4" key={appointment.name}>
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dff5fc] text-sm font-extrabold text-[#03217b]">{appointment.name.slice(0, 1)}</div>
                    <div><p className="text-sm font-extrabold text-[#003459]">{appointment.name}</p><p className="mt-1 text-[11px] text-[#7890a4]">{appointment.doctor} · {appointment.time}</p></div>
                  </div>
                  <span className={`admin-status ${appointment.statusClass}`}>{appointment.status}</span>
                  <button className="rounded-lg p-2 text-[#7890a4] transition hover:bg-white hover:text-[#03217b]" onClick={() => announce(`تم فتح ملف ${appointment.name}`)} aria-label={`فتح ملف ${appointment.name}`}><ChevronLeft className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </section>

          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6"><h2 className="font-extrabold text-[#003459]">إجراءات سريعة</h2><p className="mt-1 text-xs text-[#7890a4]">أكثر المهام استخداماً</p></div>
            <div className="grid gap-3">
              {[
                { label: 'إضافة مريض جديد', icon: UserRound },
                { label: 'حجز موعد يدوي', icon: CalendarDays },
                { label: 'البحث عن مريض', icon: Search },
                { label: 'مراجعة سجل التدقيق', icon: ShieldCheck },
              ].map(({ label, icon: Icon }) => (
                <button key={label} className="admin-quick-action" onClick={() => announce(`${label} متاحة في لوحة التشغيل`)}><span className="admin-quick-icon"><Icon className="h-4 w-4" /></span><span>{label}</span><ArrowUpLeft className="mr-auto h-4 w-4 text-[#7890a4]" /></button>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function StaffHeader({ session, onLogout, label }: { session: Session; onLogout: () => void; label: string }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-4">
        <img src={mark} alt="DenTrust" className="h-12 w-12 rounded-xl object-contain" />
        <div>
          <p className="text-xs font-bold text-[#d10b0c]">{label}</p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#003459]">صباح الخير، {session.name}</h1>
        </div>
      </div>
      <button className="flex items-center gap-2 rounded-xl border border-[#dcebf2] bg-white px-4 py-3 text-xs font-bold text-[#003459] transition hover:border-[#5fc9f3]" onClick={onLogout} data-testid={`button-${session.role}-logout`}>
        <LogOut className="h-4 w-4" /> تسجيل الخروج
      </button>
    </header>
  );
}

function DoctorDashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [notice, setNotice] = useState('');
  const announce = (text: string) => setNotice(text);
  const appointments = [
    { name: 'سارة أحمد', time: '٠٥:٣٠ م', type: 'استشارة أسنان تجميلية', status: 'في الانتظار', statusClass: 'waiting' },
    { name: 'محمد علي', time: '٠٦:٠٠ م', type: 'متابعة علاجية', status: 'تم التأكيد', statusClass: 'confirmed' },
    { name: 'نور سامح', time: '٠٦:٣٠ م', type: 'فحص أولي', status: 'التالي', statusClass: 'active' },
  ];

  return (
    <main className="staff-page min-h-[100dvh] px-5 py-6 md:px-10 md:py-8" dir="rtl">
      {notice && <Notice text={notice} onClose={() => setNotice('')} />}
      <div className="mx-auto max-w-7xl">
        <StaffHeader session={session} onLogout={onLogout} label="بوابة الطبيب" />
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'مواعيد اليوم', value: '١٢', detail: '٣ متبقية', icon: CalendarDays, tone: 'blue' },
            { label: 'مرضى اليوم', value: '٩', detail: 'تم كشف ٣', icon: Users, tone: 'sky' },
            { label: 'زيارات مكتملة', value: '١٥٦', detail: 'هذا الشهر', icon: CheckCircle2, tone: 'green' },
            { label: 'تقارير معلقة', value: '٤', detail: 'تحتاج مراجعة', icon: FileText, tone: 'red' },
          ].map(({ label, value, detail, icon: Icon, tone }) => (
            <div className="surface rounded-2xl p-5" key={label}>
              <div className="mb-5 flex items-center justify-between"><div className={`admin-icon ${tone}`}><Icon className="h-5 w-5" /></div><span className="text-[10px] font-semibold text-[#7890a4]">{detail}</span></div>
              <p className="text-3xl font-extrabold text-[#003459]">{value}</p><p className="mt-1 text-xs font-semibold text-[#668095]">{label}</p>
            </div>
          ))}
        </section>
        <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between"><div><h2 className="font-extrabold text-[#003459]">جدول اليوم</h2><p className="mt-1 text-xs text-[#7890a4]">مواعيدك وملفات المرضى</p></div><button className="text-xs font-bold text-[#03217b]" onClick={() => announce('تم تحديث جدول المواعيد')}>تحديث الجدول</button></div>
            <div className="space-y-3">
              {appointments.map((appointment) => (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7fbfd] p-4" key={appointment.name}>
                  <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dff5fc] text-sm font-extrabold text-[#03217b]">{appointment.name.slice(0, 1)}</div><div><p className="text-sm font-extrabold text-[#003459]">{appointment.name}</p><p className="mt-1 text-[11px] text-[#7890a4]">{appointment.time} · {appointment.type}</p></div></div>
                  <span className={`admin-status ${appointment.statusClass}`}>{appointment.status}</span>
                  <button className="rounded-lg bg-[#03217b] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#003459]" onClick={() => announce(`تم فتح زيارة ${appointment.name}`)}>فتح الزيارة</button>
                </div>
              ))}
            </div>
          </section>
          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6"><h2 className="font-extrabold text-[#003459]">وصول سريع</h2><p className="mt-1 text-xs text-[#7890a4]">أدوات العمل الطبي</p></div>
            <div className="grid gap-3">
              {[
                { label: 'البحث عن مريض', icon: Search },
                { label: 'ملفات المرضى', icon: Users },
                { label: 'إضافة وصفة طبية', icon: Pill },
                { label: 'التقارير الطبية', icon: FileText },
              ].map(({ label, icon: Icon }) => <button key={label} className="admin-quick-action" onClick={() => announce(`${label} متاحة في لوحة الطبيب`)}><span className="admin-quick-icon"><Icon className="h-4 w-4" /></span><span>{label}</span><ArrowUpLeft className="mr-auto h-4 w-4 text-[#7890a4]" /></button>)}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function SecretaryDashboard({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [notice, setNotice] = useState('');
  const announce = (text: string) => setNotice(text);
  return (
    <main className="staff-page min-h-[100dvh] px-5 py-6 md:px-10 md:py-8" dir="rtl">
      {notice && <Notice text={notice} onClose={() => setNotice('')} />}
      <div className="mx-auto max-w-7xl">
        <StaffHeader session={session} onLogout={onLogout} label="بوابة السكرتارية" />
        <section className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'مواعيد اليوم', value: '٢٤', detail: '٣ قيد الانتظار', icon: CalendarDays, tone: 'blue' },
            { label: 'في قائمة الانتظار', value: '٨', detail: 'في الفروع', icon: Clock3, tone: 'sky' },
            { label: 'مرضى جدد', value: '٦', detail: 'هذا الأسبوع', icon: UserRound, tone: 'green' },
            { label: 'مدفوعات اليوم', value: '١٨٬٤٥٠', detail: 'جنيه مصري', icon: WalletCards, tone: 'red' },
          ].map(({ label, value, detail, icon: Icon, tone }) => (
            <div className="surface rounded-2xl p-5" key={label}>
              <div className="mb-5 flex items-center justify-between"><div className={`admin-icon ${tone}`}><Icon className="h-5 w-5" /></div><span className="text-[10px] font-semibold text-[#7890a4]">{detail}</span></div>
              <p className="text-3xl font-extrabold text-[#003459]">{value}</p><p className="mt-1 text-xs font-semibold text-[#668095]">{label}</p>
            </div>
          ))}
        </section>
        <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6 flex items-center justify-between"><div><h2 className="font-extrabold text-[#003459]">تشغيل اليوم</h2><p className="mt-1 text-xs text-[#7890a4]">متابعة وصول المرضى والحجوزات</p></div><button className="text-xs font-bold text-[#03217b]" onClick={() => announce('تم تحديث قائمة التشغيل')}>تحديث القائمة</button></div>
            <div className="space-y-3">
              {[
                { name: 'سارة أحمد', detail: 'د. ليان محمود · ٠٥:٣٠ م', status: 'وصلت', statusClass: 'confirmed', action: 'إدارة الانتظار' },
                { name: 'محمد علي', detail: 'د. خالد حسن · ٠٦:٠٠ م', status: 'لم يصل', statusClass: 'waiting', action: 'تأكيد الوصول' },
                { name: 'نور سامح', detail: 'د. ليان محمود · ٠٦:٣٠ م', status: 'قيد الكشف', statusClass: 'active', action: 'فتح الموعد' },
              ].map((patient) => (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7fbfd] p-4" key={patient.name}>
                  <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#dff5fc] text-sm font-extrabold text-[#03217b]">{patient.name.slice(0, 1)}</div><div><p className="text-sm font-extrabold text-[#003459]">{patient.name}</p><p className="mt-1 text-[11px] text-[#7890a4]">{patient.detail}</p></div></div>
                  <span className={`admin-status ${patient.statusClass}`}>{patient.status}</span>
                  <button className="rounded-lg bg-[#03217b] px-3 py-2 text-[11px] font-bold text-white transition hover:bg-[#003459]" onClick={() => announce(`${patient.action}: ${patient.name}`)}>{patient.action}</button>
                </div>
              ))}
            </div>
          </section>
          <section className="surface rounded-2xl p-5 md:p-7">
            <div className="mb-6"><h2 className="font-extrabold text-[#003459]">إجراءات السكرتارية</h2><p className="mt-1 text-xs text-[#7890a4]">أكثر المهام استخداماً</p></div>
            <div className="grid gap-3">
              {[
                { label: 'حجز موعد جديد', icon: CalendarDays },
                { label: 'إضافة مريض', icon: UserRound },
                { label: 'البحث عن ملف', icon: Search },
                { label: 'تسجيل دفعة', icon: WalletCards },
              ].map(({ label, icon: Icon }) => <button key={label} className="admin-quick-action" onClick={() => announce(`${label} متاحة في لوحة السكرتارية`)}><span className="admin-quick-icon"><Icon className="h-4 w-4" /></span><span>{label}</span><ArrowUpLeft className="mr-auto h-4 w-4 text-[#7890a4]" /></button>)}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function AccessDenied({ session, requestedPath, onLogout }: { session: Session; requestedPath: string; onLogout: () => void }) {
  return (
    <main className="auth-page flex min-h-[100dvh] items-center justify-center px-5" dir="rtl">
      <section className="surface max-w-lg rounded-3xl p-8 text-center md:p-12">
        <ShieldCheck className="mx-auto mb-5 h-12 w-12 text-[#d10b0c]" />
        <h1 className="text-2xl font-extrabold text-[#003459]">لا يمكنك فتح هذه الصفحة</h1>
        <p className="mt-3 text-sm leading-7 text-[#7890a4]">الحساب الحالي ({session.name}) لا يملك صلاحية الوصول إلى {requestedPath}. استخدم رابط البوابة المخصص لدورك.</p>
        <button className="red-action mt-7 rounded-xl px-6 py-3 text-xs font-extrabold" onClick={onLogout}>تسجيل الخروج</button>
      </section>
    </main>
  );
}

function Router({ session, onLogout }: { session: Session; onLogout: () => void }) {
  const [location] = useLocation();
  const path = location.replace(/\/+$/, '') || '/';
  const restrictedPrefix = session.role === 'patient' ? null : portalConfigs[session.role].path;
  const hasAccess = session.role === 'patient'
    ? !['/doc', '/sec', '/admin'].some((prefix) => path === prefix || path.startsWith(`${prefix}/`))
    : path === restrictedPrefix || path.startsWith(`${restrictedPrefix}/`);

  if (!hasAccess) return <AccessDenied session={session} requestedPath={path} onLogout={onLogout} />;
  if (session.role === 'admin') return <AdminDashboard session={session} onLogout={onLogout} />;
  if (session.role === 'doctor') return <DoctorDashboard session={session} onLogout={onLogout} />;
  if (session.role === 'secretary') return <SecretaryDashboard session={session} onLogout={onLogout} />;
  return <ClinicShell session={session} onLogout={onLogout}><Switch><Route path="/" component={HomePage} /><Route path="/specialties" component={SpecialtiesPage} /><Route path="/specialties/:id" component={SpecialtyDoctorsPage} /><Route path="/book/:id" component={DoctorBookingPage} /><Route path="/appointments" component={AppointmentsPage} /><Route path="/accounts" component={AccountsPage} /><Route path="/medical-profile" component={ProfilePage} /><Route path="/settings" component={SettingsPage} /><Route component={NotFound} /></Switch></ClinicShell>;
}

function AppContent() {
  const [location] = useLocation();
  const [session, setSession] = useState<Session | null>(null);
  const portal = portalForPath(location);

  const logout = () => setSession(null);
  useEffect(() => {
    if (session && session.role !== portal.role) setSession(null);
  }, [location, portal.role, session]);

  return session ? <Router session={session} onLogout={logout} /> : <AuthPage config={portal} onLogin={setSession} />;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><AppContent /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;