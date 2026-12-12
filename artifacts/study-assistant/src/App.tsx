import { type FormEvent, type ReactNode, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BrainCircuit,
  Check,
  ChevronLeft,
  CircleHelp,
  Clock3,
  FileText,
  Flame,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Library,
  ListChecks,
  LoaderCircle,
  LogIn,
  LogOut,
  Menu,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  getGetCourseQueryKey,
  getListCoursesQueryKey,
  getListMaterialsQueryKey,
  useCreateCourse,
  useDeleteCourse,
  useGetCourse,
  useGetDashboard,
  useHealthCheck,
  useListAssistantSuggestions,
  useListCourses,
  useListMaterials,
  useListRecentActivity,
  useUpdateCourse,
} from '@workspace/api-client-react';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Link, Route, Switch, Router as WouterRouter, useLocation, useParams } from 'wouter';

const queryClient = new QueryClient();

const navItems = [
  { href: '/', label: 'Overview', icon: LayoutDashboard },
  { href: '/courses', label: 'Courses', icon: Library },
  { href: '/assistant', label: 'Ask your materials', icon: BrainCircuit },
  { href: '/progress', label: 'Progress', icon: BarChart3 },
];

const courseColors = ['#D9A441', '#8FAE9A', '#C98268', '#879AB9', '#BA8D9F'];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3" data-testid="link-logo">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--primary))]">
        <GraduationCap size={20} strokeWidth={2.4} />
      </span>
      <span className="font-display text-[21px] tracking-[-.02em] text-[hsl(var(--sidebar-foreground))]">lumen</span>
    </Link>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [location] = useLocation();
  const health = useHealthCheck({ query: { queryKey: ['/api/healthz'], staleTime: 60_000 } });
  const isReady = health.data?.status === 'ok' || !health.isError;

  return (
    <div className="min-h-[100dvh] bg-background md:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col bg-[hsl(var(--sidebar))] px-5 py-6 text-[hsl(var(--sidebar-foreground))] transition-transform duration-300 md:static md:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="mb-12 flex items-center justify-between">
          <Logo />
          <button className="rounded-lg p-2 text-[hsl(var(--sidebar-foreground)/.65)] hover:bg-[hsl(var(--sidebar-accent))] md:hidden" onClick={() => setMobileOpen(false)} data-testid="button-close-menu" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>
        <p className="mb-3 px-3 font-mono text-[10px] uppercase tracking-[.18em] text-[hsl(var(--sidebar-foreground)/.43)]">Study space</p>
        <nav className="space-y-1" aria-label="Primary navigation">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = href === '/' ? location === '/' : location.startsWith(href);
            return (
              <Link key={href} href={href} onClick={() => setMobileOpen(false)} className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold ${active ? 'bg-[hsl(var(--sidebar-primary))] text-[hsl(var(--sidebar-primary-foreground))]' : 'text-[hsl(var(--sidebar-foreground)/.68)] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-foreground))]'}`} data-testid={`link-nav-${label.toLowerCase().replaceAll(' ', '-')}`}>
                <Icon size={17} strokeWidth={active ? 2.3 : 1.8} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-5">
          <div className="rounded-2xl border border-[hsl(var(--sidebar-border))] bg-[hsl(var(--sidebar-accent)/.58)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[.14em] text-[hsl(var(--sidebar-foreground)/.5)]">System</span>
              <span className={`h-2 w-2 rounded-full ${health.isLoading ? 'bg-[hsl(var(--sidebar-foreground)/.4)]' : isReady ? 'bg-[#9CC7A7]' : 'bg-[#D9A441]'}`} />
            </div>
            <p className="text-xs leading-relaxed text-[hsl(var(--sidebar-foreground)/.65)]">{health.isLoading ? 'Checking your study space…' : isReady ? 'Everything is ready for a good session.' : 'Some services are taking a breather.'}</p>
          </div>
          <Link href="/settings" className="flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold text-[hsl(var(--sidebar-foreground)/.68)] hover:bg-[hsl(var(--sidebar-accent))] hover:text-[hsl(var(--sidebar-foreground))]" data-testid="link-nav-settings">
            <Settings2 size={17} />
            Settings
          </Link>
          <div className="flex items-center gap-3 border-t border-[hsl(var(--sidebar-border))] pt-4">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-[#738D78] text-xs font-bold text-[hsl(var(--sidebar-foreground))]">MS</div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold">Maya Singh</p>
              <p className="truncate text-[11px] text-[hsl(var(--sidebar-foreground)/.48)]">University account</p>
            </div>
          </div>
        </div>
      </aside>
      {mobileOpen && <button className="fixed inset-0 z-30 bg-[hsl(var(--primary)/.35)] md:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation overlay" data-testid="button-overlay-menu" />}
      <main className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-border/70 bg-background/90 px-5 backdrop-blur-md md:px-10">
          <button className="rounded-lg p-2 text-muted-foreground hover:bg-muted md:hidden" onClick={() => setMobileOpen(true)} data-testid="button-open-menu" aria-label="Open menu"><Menu size={20} /></button>
          <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex"><span className="h-1.5 w-1.5 rounded-full bg-[#72977E]" /> Tuesday, October 8</div>
          <div className="flex items-center gap-2 ml-auto">
            <Link href="/assistant" className="hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-foreground hover:border-[hsl(var(--primary)/.35)] sm:flex" data-testid="link-header-assistant"><Sparkles size={14} className="text-[#B68127]" /> Ask lumen</Link>
            <Link href="/settings" className="grid h-9 w-9 place-items-center rounded-full bg-[#E8D3A6] text-xs font-bold text-[hsl(var(--primary))]" data-testid="link-profile-menu">MS</Link>
          </div>
        </header>
        <div className="mx-auto max-w-[1440px] px-5 py-8 md:px-10 md:py-10">{children}</div>
      </main>
    </div>
  );
}

function PageTitle({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
    <div>
      <p className="mb-2 font-mono text-[10px] font-medium uppercase tracking-[.2em] text-[#B68127]">{eyebrow}</p>
      <h1 className="font-display text-[clamp(34px,4vw,51px)] leading-[.98] tracking-[-.045em] text-foreground">{title}</h1>
      {description && <p className="mt-3 max-w-[590px] text-sm leading-6 text-muted-foreground">{description}</p>}
    </div>
    {action}
  </div>;
}

function Skeleton({ className = '' }: { className?: string }) { return <div className={`animate-pulse rounded-xl bg-muted ${className}`} />; }

function QueryState({ loading, error, onRetry, children, empty = false, emptyLabel = 'Nothing here yet.' }: { loading: boolean; error: boolean; onRetry: () => void; children: ReactNode; empty?: boolean; emptyLabel?: string }) {
  if (loading) return <div className="space-y-3"><Skeleton className="h-24" /><Skeleton className="h-24" /><Skeleton className="h-24" /></div>;
  if (error) return <div className="rounded-2xl border border-[#d9b8a9] bg-[#fbf2ee] p-8 text-center"><CircleHelp className="mx-auto mb-3 text-[#ae6753]" size={24} /><p className="font-semibold text-foreground">This page needs a moment</p><p className="mt-1 text-sm text-muted-foreground">We could not reach your study data.</p><button onClick={onRetry} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-bold text-primary-foreground" data-testid="button-retry-query"><RefreshCw size={14} /> Try again</button></div>;
  if (empty) return <div className="rounded-2xl border border-dashed border-border bg-card/55 p-12 text-center"><div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#F2E7CA] text-[#B68127]"><FolderOpen size={21} /></div><p className="font-semibold">{emptyLabel}</p><p className="mx-auto mt-1 max-w-sm text-sm leading-6 text-muted-foreground">Add your first piece of course context and this space will start working for you.</p></div>;
  return children;
}

function ProgressBar({ value, color = '#D9A441' }: { value: number; color?: string }) {
  return <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${Math.max(0, Math.min(100, value))}%`, background: color }} /></div>;
}

function Dashboard() {
  const dashboard = useGetDashboard();
  const activities = useListRecentActivity();
  const data = dashboard.data;
  const stats = data?.stats;
  const topics = data?.focusTopics ?? [];
  const nextUp = data?.nextUp ?? [];
  const activity = activities.data ?? [];
  return <div className="rise-in">
    <PageTitle eyebrow="Tuesday, October 8" title={`Good morning${data?.studentName ? `, ${data.studentName.split(' ')[0]}` : ''}.`} description="A clear mind makes room for better questions. Here’s a gentle plan for today." action={<Link href="/assistant" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-sm hover:-translate-y-0.5" data-testid="link-start-session"><Sparkles size={16} /> Start a study session</Link>} />
    <QueryState loading={dashboard.isLoading} error={dashboard.isError} onRetry={() => dashboard.refetch()}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Courses', value: stats?.courses ?? 0, caption: 'in your space', icon: BookOpen },
          { label: 'Materials', value: stats?.materials ?? 0, caption: 'ready to ask about', icon: FileText },
          { label: 'Questions asked', value: stats?.questions ?? 0, caption: 'this semester', icon: CircleHelp },
          { label: 'Average score', value: stats ? `${stats.averageScore}%` : '—', caption: 'across practice', icon: ListChecks },
        ].map(({ label, value, caption, icon: Icon }, index) => <div key={label} className={`rise-in delay-${index + 1} rounded-2xl border border-border bg-card p-5 shadow-[0_5px_20px_hsl(var(--primary)/.025)]`} data-testid={`card-stat-${label.toLowerCase().replaceAll(' ', '-')}`}>
          <div className="mb-5 flex items-start justify-between"><span className="text-xs font-semibold text-muted-foreground">{label}</span><Icon size={17} className="text-[#B68127]" /></div>
          <p className="font-display text-[34px] leading-none tracking-[-.04em]">{value}</p><p className="mt-2 text-xs text-muted-foreground">{caption}</p>
        </div>)}
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[1.25fr_.75fr]">
        <div className="rounded-2xl border border-border bg-card p-6 md:p-7">
          <div className="mb-7 flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">Keep the thread</p><h2 className="mt-2 font-display text-[25px] tracking-[-.025em]">Your next best moves</h2></div><Link href="/courses" className="text-xs font-bold text-muted-foreground hover:text-foreground" data-testid="link-dashboard-courses">View courses <ArrowRight size={13} className="ml-1 inline" /></Link></div>
          {nextUp.length ? <div className="divide-y divide-border/70">{nextUp.map((item, index) => <div key={`${item.title}-${index}`} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0" data-testid={`row-next-up-${index}`}><span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#F3E8CC] font-mono text-xs text-[#9D7222]">0{index + 1}</span><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="mt-1 text-xs text-muted-foreground">{item.type} · {item.duration}</p></div><Link href="/assistant" className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground hover:border-primary hover:text-primary" data-testid={`link-next-up-${index}`}><ArrowRight size={14} /></Link></div>)}</div> : <div className="rounded-xl bg-muted/50 p-5 text-sm text-muted-foreground">Your plan is open. Ask lumen about a course topic to create your first next move.</div>}
        </div>
        <div className="rounded-2xl bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))] md:p-7">
          <div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[hsl(var(--primary-foreground)/.58)]">Rhythm</p><h2 className="mt-2 font-display text-[25px] tracking-[-.025em]">Study streak</h2></div><Flame size={20} className="text-[hsl(var(--accent))]" /></div>
          <div className="mt-10 flex items-end gap-3"><span className="font-display text-[67px] leading-[.8] tracking-[-.06em]">{data?.studyStreak ?? 0}</span><span className="mb-1 text-sm text-[hsl(var(--primary-foreground)/.62)]">days in a row</span></div>
          <div className="mt-8 border-t border-[hsl(var(--primary-foreground)/.15)] pt-5"><div className="mb-2 flex justify-between text-xs"><span className="text-[hsl(var(--primary-foreground)/.62)]">This week</span><span className="font-mono text-[hsl(var(--accent))]">{data?.weeklyMinutes ?? 0} min</span></div><div className="h-1.5 rounded-full bg-[hsl(var(--primary-foreground)/.15)]"><div className="h-full rounded-full bg-[hsl(var(--accent))]" style={{ width: `${Math.min(100, ((data?.weeklyMinutes ?? 0) / 300) * 100)}%` }} /></div></div>
        </div>
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-[.9fr_1.1fr]">
        <div className="rounded-2xl border border-border bg-card p-6"><div className="mb-6 flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">Signal check</p><h2 className="mt-2 font-display text-[24px]">Focus topics</h2></div><Link href="/progress" className="text-muted-foreground hover:text-foreground" data-testid="link-dashboard-progress"><ArrowRight size={16} /></Link></div>{topics.length ? <div className="space-y-5">{topics.map((topic, index) => <div key={`${topic.name}-${index}`} data-testid={`row-focus-topic-${index}`}><div className="mb-2 flex items-center justify-between text-sm"><div><span className="font-semibold">{topic.name}</span><span className="ml-2 text-xs text-muted-foreground">{topic.course}</span></div><span className="font-mono text-xs text-muted-foreground">{topic.score}%</span></div><ProgressBar value={topic.score} color={index % 2 ? '#8FAE9A' : '#D9A441'} /></div>)}</div> : <p className="rounded-xl bg-muted/50 p-5 text-sm leading-6 text-muted-foreground">Practice a question to reveal the ideas worth another look.</p>}</div>
        <div className="rounded-2xl border border-border bg-card p-6"><div className="mb-6 flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">The paper trail</p><h2 className="mt-2 font-display text-[24px]">Recent activity</h2></div><Clock3 size={17} className="text-muted-foreground" /></div><QueryState loading={activities.isLoading} error={activities.isError} onRetry={() => activities.refetch()} empty={!activity.length} emptyLabel="Your study story starts here."><div className="space-y-1">{activity.slice(0, 4).map((item, index) => <div key={item.id} className="flex items-center gap-3 rounded-xl p-3 hover:bg-muted/60" data-testid={`row-activity-${item.id}`}><div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#EDE6D6] text-[#8D6A2E]">{item.kind === 'quiz' ? <ListChecks size={15} /> : item.kind === 'assistant' ? <BrainCircuit size={15} /> : <FileText size={15} />}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{item.title}</p><p className="truncate text-xs text-muted-foreground">{item.detail}</p></div><span className="shrink-0 font-mono text-[10px] text-muted-foreground">{item.timeLabel}</span></div>)}</div></QueryState></div>
      </div>
    </QueryState>
  </div>;
}

type CourseFormValues = { name: string; code: string; description: string; instructor: string; semester: string; academicYear: string; color: string };
const blankCourse: CourseFormValues = { name: '', code: '', description: '', instructor: '', semester: 'Fall', academicYear: '2024–25', color: courseColors[0] };

function CourseModal({ open, editing, initial, onClose, onSaved }: { open: boolean; editing?: { id: number }; initial?: Partial<CourseFormValues>; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<CourseFormValues>({ ...blankCourse, ...initial });
  const create = useCreateCourse();
  const update = useUpdateCourse();
  if (!open) return null;
  const pending = create.isPending || update.isPending;
  const set = (key: keyof CourseFormValues, value: string) => setForm((old) => ({ ...old, [key]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.code.trim()) return;
    const data = { ...form, description: form.description || undefined, instructor: form.instructor || undefined };
    if (editing) update.mutate({ courseId: editing.id, data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() }); queryClient.invalidateQueries({ queryKey: getGetCourseQueryKey(editing.id) }); onSaved(); } });
    else create.mutate({ data }, { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getListCoursesQueryKey() }); onSaved(); } });
  };
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[hsl(var(--primary)/.4)] p-0 backdrop-blur-sm sm:items-center sm:p-5" role="dialog" aria-modal="true"><div className="max-h-[92vh] w-full max-w-[560px] overflow-y-auto rounded-t-3xl bg-card p-6 shadow-2xl sm:rounded-3xl sm:p-8"><div className="mb-7 flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">{editing ? 'Refine course' : 'New study space'}</p><h2 className="mt-2 font-display text-[28px]">{editing ? 'Edit course' : 'Add a course'}</h2></div><button onClick={onClose} className="rounded-full p-2 text-muted-foreground hover:bg-muted" data-testid="button-close-course-modal"><X size={18} /></button></div><form onSubmit={submit} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-[1fr_140px]"><Field label="Course name" value={form.name} onChange={(v) => set('name', v)} placeholder="e.g. Cognitive Psychology" testId="input-course-name" /><Field label="Course code" value={form.code} onChange={(v) => set('code', v)} placeholder="PSYC 204" testId="input-course-code" /></div>
    <Field label="Description" value={form.description} onChange={(v) => set('description', v)} placeholder="What will you explore here?" textarea testId="input-course-description" />
    <div className="grid gap-4 sm:grid-cols-2"><Field label="Instructor" value={form.instructor} onChange={(v) => set('instructor', v)} placeholder="Dr. Name" testId="input-course-instructor" /><Field label="Academic year" value={form.academicYear} onChange={(v) => set('academicYear', v)} placeholder="2024–25" testId="input-course-year" /></div>
    <div><label className="mb-2 block text-xs font-bold text-foreground">Term</label><div className="flex gap-2">{['Fall', 'Spring', 'Summer'].map((term) => <button type="button" key={term} onClick={() => set('semester', term)} className={`rounded-lg border px-3 py-2 text-xs font-semibold ${form.semester === term ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground'}`} data-testid={`button-term-${term.toLowerCase()}`}>{term}</button>)}</div></div>
    <div><label className="mb-2 block text-xs font-bold">Accent</label><div className="flex gap-3">{courseColors.map((color) => <button type="button" key={color} onClick={() => set('color', color)} className={`h-7 w-7 rounded-full border-2 ${form.color === color ? 'border-primary ring-2 ring-[#D9A441]/35 ring-offset-2' : 'border-transparent'}`} style={{ backgroundColor: color }} aria-label={`Select accent ${color}`} data-testid={`button-color-${color.slice(1)}`} />)}</div></div>
    <div className="flex justify-end gap-3 border-t border-border pt-5"><button type="button" onClick={onClose} className="rounded-xl px-4 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted" data-testid="button-cancel-course">Cancel</button><button disabled={pending} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground disabled:opacity-60" data-testid="button-submit-course">{pending && <LoaderCircle size={15} className="animate-spin" />}{editing ? 'Save changes' : 'Create course'}</button></div>
  </form></div></div>;
}

function Field({ label, value, onChange, placeholder, textarea = false, testId }: { label: string; value: string; onChange: (value: string) => void; placeholder: string; textarea?: boolean; testId: string }) {
  return <label className="block"><span className="mb-2 block text-xs font-bold">{label}</span>{textarea ? <textarea value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} className="w-full resize-none rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-[hsl(var(--primary)/.55)] focus:ring-2 focus:ring-[hsl(var(--accent)/.28)]" data-testid={testId} /> : <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-11 w-full rounded-xl border border-input bg-background px-3.5 text-sm outline-none placeholder:text-muted-foreground/60 focus:border-[hsl(var(--primary)/.55)] focus:ring-2 focus:ring-[hsl(var(--accent)/.28)]" data-testid={testId} />}</label>;
}

function Courses() {
  const courses = useListCourses();
  const del = useDeleteCourse();
  const [modal, setModal] = useState<{ mode: 'new' | 'edit'; course?: any } | null>(null);
  const [search, setSearch] = useState('');
  const list = (courses.data ?? []).filter((course) => `${course.name} ${course.code} ${course.instructor}`.toLowerCase().includes(search.toLowerCase()));
  const remove = (course: any) => { if (window.confirm(`Remove ${course.name} from your study space?`)) del.mutate({ courseId: course.id }, { onSuccess: () => courses.refetch() }); };
  return <div className="rise-in"><PageTitle eyebrow="Your curriculum" title="Courses" description="Keep every lecture, reading, and question anchored to the course it belongs to." action={<button onClick={() => setModal({ mode: 'new' })} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground hover:-translate-y-0.5" data-testid="button-add-course"><Plus size={17} /> Add course</button>} />
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"><div className="relative max-w-sm flex-1"><Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Find a course" className="h-11 w-full rounded-xl border border-input bg-card pl-10 pr-4 text-sm outline-none focus:border-primary" data-testid="input-search-courses" /></div><span className="font-mono text-[10px] uppercase tracking-[.14em] text-muted-foreground">{list.length} {list.length === 1 ? 'course' : 'courses'}</span></div>
    <QueryState loading={courses.isLoading} error={courses.isError} onRetry={() => courses.refetch()} empty={!courses.data?.length} emptyLabel="Your curriculum is waiting."><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{list.map((course, index) => <CourseCard key={course.id} course={course} index={index} onEdit={() => setModal({ mode: 'edit', course })} onDelete={() => remove(course)} />)}</div>{courses.data?.length && !list.length ? <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">No course matches “{search}”. Try a different title or code.</div> : null}</QueryState>
    {modal && <CourseModal open editing={modal.mode === 'edit' ? { id: modal.course.id } : undefined} initial={modal.course} onClose={() => setModal(null)} onSaved={() => { setModal(null); courses.refetch(); }} />}
  </div>;
}

function CourseCard({ course, index, onEdit, onDelete }: { course: any; index: number; onEdit: () => void; onDelete: () => void }) {
  return <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-[0_5px_20px_hsl(var(--primary)/.025)] transition-transform duration-200 hover:-translate-y-1" data-testid={`card-course-${course.id}`}><div className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: course.color || courseColors[index % courseColors.length] }} /><div className="mb-7 flex items-start justify-between pt-1"><span className="rounded-lg bg-muted px-2 py-1 font-mono text-[10px] font-medium tracking-[.08em] text-muted-foreground">{course.code}</span><div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100"><button onClick={onEdit} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label={`Edit ${course.name}`} data-testid={`button-edit-course-${course.id}`}><Pencil size={14} /></button><button onClick={onDelete} className="rounded-lg p-2 text-muted-foreground hover:bg-[#fbf2ee] hover:text-destructive" aria-label={`Delete ${course.name}`} data-testid={`button-delete-course-${course.id}`}><Trash2 size={14} /></button></div></div><Link href={`/courses/${course.id}`} className="block" data-testid={`link-course-${course.id}`}><h2 className="font-display text-[26px] leading-tight tracking-[-.03em]">{course.name}</h2><p className="mt-2 line-clamp-2 min-h-[40px] text-sm leading-5 text-muted-foreground">{course.description || 'A space for your notes, questions, and practice.'}</p><div className="mt-7 flex items-center justify-between border-t border-border/70 pt-4 text-xs"><span className="flex items-center gap-1.5 text-muted-foreground"><FileText size={14} /> {course.materialCount ?? 0} materials</span><span className="font-mono text-muted-foreground">{course.progress ?? 0}%</span></div><ProgressBar value={course.progress ?? 0} color={course.color || courseColors[index % courseColors.length]} /></Link></div>;
}

function CourseDetail() {
  const params = useParams<{ courseId: string }>();
  const [, setLocation] = useLocation();
  const courseId = Number(params.courseId);
  const course = useGetCourse(courseId, { query: { queryKey: getGetCourseQueryKey(courseId) } });
  const materials = useListMaterials({ courseId }, { query: { queryKey: getListMaterialsQueryKey({ courseId }) } });
  const [editing, setEditing] = useState(false);
  const del = useDeleteCourse();
  const data = course.data;
  const remove = () => { if (data && window.confirm(`Remove ${data.name} from your study space?`)) del.mutate({ courseId }, { onSuccess: () => { setLocation('/courses'); } }); };
  return <div className="rise-in"><Link href="/courses" className="mb-7 inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-foreground" data-testid="link-back-courses"><ChevronLeft size={15} /> All courses</Link><QueryState loading={course.isLoading} error={course.isError} onRetry={() => course.refetch()} empty={!data} emptyLabel="That course could not be found."><div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end"><div><span className="rounded-lg bg-muted px-2 py-1 font-mono text-[10px] font-medium tracking-[.08em] text-muted-foreground">{data?.code}</span><h1 className="mt-4 font-display text-[clamp(36px,5vw,58px)] leading-[.95] tracking-[-.05em]">{data?.name}</h1><p className="mt-3 text-sm text-muted-foreground">{data?.instructor || 'Instructor not added'} · {data?.semester || 'Current term'} {data?.academicYear || ''}</p></div><div className="flex gap-2"><button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold hover:bg-muted" data-testid="button-edit-course-detail"><Pencil size={15} /> Edit</button><button onClick={remove} className="rounded-xl border border-[#e1c5ba] px-3 py-2.5 text-[#ae6753] hover:bg-[#fbf2ee]" data-testid="button-delete-course-detail" aria-label="Delete course"><Trash2 size={15} /></button></div></div><div className="grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><div className="rounded-2xl border border-border bg-card p-6 md:p-7"><div className="flex items-start justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">Course context</p><h2 className="mt-2 font-display text-[25px]">A little orientation</h2></div><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#F3E8CC] text-[#9D7222]"><BookOpen size={20} /></div></div><p className="mt-7 max-w-xl text-[15px] leading-7 text-muted-foreground">{data?.description || 'Add a description so lumen can keep this course in context when you ask a question.'}</p><div className="mt-8 border-t border-border pt-5"><div className="mb-2 flex justify-between text-xs font-semibold"><span>Course progress</span><span className="font-mono text-muted-foreground">{data?.progress ?? 0}%</span></div><ProgressBar value={data?.progress ?? 0} color={data?.color || '#D9A441'} /></div></div><div className="rounded-2xl bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))]"><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[hsl(var(--primary-foreground)/.57)]">Quick start</p><h2 className="mt-2 font-display text-[25px]">Make this course useful.</h2><p className="mt-3 text-sm leading-6 text-[hsl(var(--primary-foreground)/.65)]">Ask a focused question against the materials you’ve added, or see what needs your attention next.</p><div className="mt-7 flex flex-wrap gap-2"><Link href="/assistant" className="inline-flex items-center gap-2 rounded-xl bg-[hsl(var(--accent))] px-3.5 py-2.5 text-xs font-bold text-[hsl(var(--primary))]" data-testid="link-course-ask"><Sparkles size={14} /> Ask lumen</Link><Link href="/progress" className="inline-flex items-center gap-2 rounded-xl border border-[hsl(var(--primary-foreground)/.18)] px-3.5 py-2.5 text-xs font-bold text-[hsl(var(--primary-foreground))]" data-testid="link-course-progress">See progress <ArrowRight size={14} /></Link></div></div></div><div className="mt-5 rounded-2xl border border-border bg-card p-6 md:p-7"><div className="mb-6 flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">Course library</p><h2 className="mt-2 font-display text-[25px]">Materials</h2></div><span className="font-mono text-xs text-muted-foreground">{materials.data?.length ?? data?.materials?.length ?? 0} files</span></div><QueryState loading={materials.isLoading} error={materials.isError} onRetry={() => materials.refetch()} empty={!materials.data?.length && !data?.materials?.length} emptyLabel="No materials in this course yet."><div className="space-y-2">{(materials.data ?? data?.materials ?? []).map((material, index) => <div key={material.id} className="flex items-center gap-3 rounded-xl border border-border/70 p-3.5" data-testid={`row-material-${material.id}`}><div className="grid h-9 w-9 place-items-center rounded-lg bg-[#F3E8CC] text-[#9D7222]"><FileText size={16} /></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{material.filename}</p><p className="mt-1 text-xs text-muted-foreground">{material.fileType} · {material.sizeLabel}{material.pageCount ? ` · ${material.pageCount} pages` : ''}</p></div><span className={`rounded-md px-2 py-1 font-mono text-[9px] uppercase tracking-[.08em] ${material.status === 'READY' ? 'bg-[#E4F0E5] text-[#4E7758]' : material.status === 'FAILED' ? 'bg-[#fbf2ee] text-[#ae6753]' : 'bg-[#F3E8CC] text-[#9D7222]'}`}>{material.status}</span></div>)}</div></QueryState></div></QueryState>{editing && data && <CourseModal open editing={{ id: data.id }} initial={data} onClose={() => setEditing(false)} onSaved={() => { setEditing(false); course.refetch(); }} />}</div>;
}

function Assistant() {
  const suggestions = useListAssistantSuggestions();
  const [question, setQuestion] = useState('');
  const [asked, setAsked] = useState<string[]>([]);
  const submit = (event: FormEvent) => { event.preventDefault(); if (question.trim()) { setAsked((items) => [question.trim(), ...items]); setQuestion(''); } };
  const suggestionsList = suggestions.data ?? [];
  return <div className="rise-in mx-auto max-w-[1030px]"><PageTitle eyebrow="Grounded study" title="Ask your materials." description="A thinking partner for the pages you’ve uploaded. Ask for connections, explanations, or a sharper way in." /><div className="grid gap-5 lg:grid-cols-[1.35fr_.65fr]"><div className="rounded-2xl border border-border bg-card p-5 shadow-[0_7px_30px_hsl(var(--primary)/.03)] md:p-8"><div className="mb-8 flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-[#F3E8CC] text-[#9D7222]"><BrainCircuit size={19} /></div><div><p className="text-sm font-bold">Lumen is ready</p><p className="text-xs text-muted-foreground">Answers stay close to your course material.</p></div><span className="ml-auto h-2 w-2 rounded-full bg-[#72977E]" /></div>{asked.length ? <div className="mb-7 space-y-4">{asked.map((item, index) => <div key={`${item}-${index}`} className="rounded-xl bg-muted/65 p-4" data-testid={`text-asked-question-${index}`}><p className="text-sm font-semibold">{item}</p><div className="mt-3 flex gap-2 text-xs text-muted-foreground"><div className="grid h-6 w-6 place-items-center rounded-full bg-[#E8D3A6] text-[9px] font-bold">L</div><p className="pt-1">Your answer will appear here once the assistant is connected.</p></div></div>)}</div> : <div className="mb-7 rounded-2xl border border-dashed border-border bg-[#FCFAF3] p-8 text-center"><Sparkles className="mx-auto mb-3 text-[#B68127]" size={23} /><p className="font-display text-[22px]">Start with a real question.</p><p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Try asking for an explanation, a comparison, or the idea most likely to appear on your next quiz.</p></div>}<form onSubmit={submit}><div className="rounded-2xl border border-input bg-background p-2 focus-within:border-[hsl(var(--primary)/.5)] focus-within:ring-2 focus-within:ring-[hsl(var(--accent)/.24)]"><textarea value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="What would you like to understand?" rows={3} className="w-full resize-none bg-transparent px-3 py-2 text-sm outline-none placeholder:text-muted-foreground/60" data-testid="textarea-assistant-question" /><div className="flex items-center justify-between px-2 pb-1"><span className="text-[11px] text-muted-foreground">Answers are grounded in your uploaded materials</span><button disabled={!question.trim()} className="inline-flex items-center gap-2 rounded-xl bg-primary px-3.5 py-2.5 text-xs font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-40" data-testid="button-ask-assistant">Ask <ArrowRight size={14} /></button></div></div></form></div><div className="rounded-2xl bg-[#E7EFE7] p-6"><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#51715B]">Try these</p><h2 className="mt-2 font-display text-[25px] text-[hsl(var(--primary))]">Good questions have edges.</h2><p className="mt-3 text-sm leading-6 text-[hsl(var(--primary)/.64)]">The more specific your prompt, the more useful the answer.</p><QueryState loading={suggestions.isLoading} error={suggestions.isError} onRetry={() => suggestions.refetch()} empty={!suggestionsList.length} emptyLabel="Add materials to unlock prompts."><div className="mt-7 space-y-2">{suggestionsList.map((suggestion, index) => <button key={`${suggestion}-${index}`} onClick={() => setQuestion(suggestion)} className="group flex w-full items-start justify-between gap-3 rounded-xl border border-[#c9dbca] bg-[#F2F7F0] p-3 text-left text-sm font-semibold text-[hsl(var(--primary))] hover:-translate-y-0.5 hover:bg-card" data-testid={`button-suggestion-${index}`}><span>{suggestion}</span><ArrowRight size={14} className="mt-0.5 shrink-0 text-[#6A9473] transition-transform group-hover:translate-x-0.5" /></button>)}</div></QueryState></div></div></div>;
}

function ProgressPage() {
  const dashboard = useGetDashboard();
  const data = dashboard.data;
  const topics = data?.focusTopics ?? [];
  return <div className="rise-in"><PageTitle eyebrow="Your learning loop" title="Progress" description="Notice what is sticking, then choose the next small thing to practice." /><QueryState loading={dashboard.isLoading} error={dashboard.isError} onRetry={() => dashboard.refetch()}><div className="grid gap-5 md:grid-cols-3"><div className="rounded-2xl bg-[hsl(var(--primary))] p-6 text-[hsl(var(--primary-foreground))]"><Flame size={20} className="mb-9 text-[hsl(var(--accent))]" /><p className="font-mono text-[11px] uppercase tracking-[.15em] text-[hsl(var(--primary-foreground)/.55)]">Current streak</p><p className="mt-2 font-display text-[54px] leading-none">{data?.studyStreak ?? 0}<span className="ml-2 text-base tracking-normal text-[hsl(var(--primary-foreground)/.55)]">days</span></p></div><div className="rounded-2xl border border-border bg-card p-6"><Clock3 size={20} className="mb-9 text-[#B68127]" /><p className="font-mono text-[11px] uppercase tracking-[.15em] text-muted-foreground">Study time</p><p className="mt-2 font-display text-[54px] leading-none">{data?.weeklyMinutes ?? 0}<span className="ml-2 text-base tracking-normal text-muted-foreground">min</span></p></div><div className="rounded-2xl border border-border bg-card p-6"><ListChecks size={20} className="mb-9 text-[#6A9473]" /><p className="font-mono text-[11px] uppercase tracking-[.15em] text-muted-foreground">Practice average</p><p className="mt-2 font-display text-[54px] leading-none">{data?.stats?.averageScore ?? 0}<span className="ml-1 text-base tracking-normal text-muted-foreground">%</span></p></div></div><div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><div className="rounded-2xl border border-border bg-card p-6 md:p-7"><div className="mb-8"><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">Where to focus</p><h2 className="mt-2 font-display text-[26px]">Topic confidence</h2></div>{topics.length ? <div className="space-y-6">{topics.map((topic, index) => <div key={`${topic.name}-${index}`} data-testid={`progress-topic-${index}`}><div className="mb-2 flex items-end justify-between"><div><p className="text-sm font-bold">{topic.name}</p><p className="mt-1 text-xs text-muted-foreground">{topic.course}</p></div><p className="font-mono text-xs">{topic.score}%</p></div><ProgressBar value={topic.score} color={index === 0 ? '#D9A441' : '#8FAE9A'} /></div>)}</div> : <div className="rounded-xl bg-muted/50 p-6 text-sm leading-6 text-muted-foreground">Complete a little practice to see which topics are becoming reliable.</div>}</div><div className="rounded-2xl border border-border bg-card p-6 md:p-7"><p className="font-mono text-[10px] uppercase tracking-[.17em] text-[#B68127]">A useful rule</p><h2 className="mt-2 font-display text-[26px]">Consistency beats intensity.</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">Short, focused sessions give your memory more chances to make the connection. Keep your next session small enough that you can start it now.</p><div className="mt-8 rounded-xl bg-[#FCF6E7] p-4"><p className="text-sm font-semibold text-[hsl(var(--primary))]">Your next move</p><Link href="/assistant" className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#9D7222]" data-testid="link-progress-next">Ask one question <ArrowRight size={14} /></Link></div></div></div></QueryState></div>;
}

function Settings() {
  const [, setLocation] = useLocation();
  const [saved, setSaved] = useState(false);
  const [name, setName] = useState('Maya Singh');
  const [email, setEmail] = useState('maya.singh@university.edu');
  const save = (event: FormEvent) => { event.preventDefault(); setSaved(true); window.setTimeout(() => setSaved(false), 2200); };
  return <div className="rise-in max-w-[840px]"><PageTitle eyebrow="Your account" title="Settings" description="Keep your study space feeling like yours." /><form onSubmit={save} className="space-y-5"><section className="rounded-2xl border border-border bg-card p-6 md:p-8"><div className="mb-7"><h2 className="font-display text-[25px]">Profile</h2><p className="mt-1 text-sm text-muted-foreground">This is how lumen will speak to you.</p></div><div className="grid gap-5 sm:grid-cols-2"><Field label="Name" value={name} onChange={setName} placeholder="Your name" testId="input-settings-name" /><Field label="University email" value={email} onChange={setEmail} placeholder="you@university.edu" testId="input-settings-email" /></div></section><section className="rounded-2xl border border-border bg-card p-6 md:p-8"><div className="mb-7"><h2 className="font-display text-[25px]">Preferences</h2><p className="mt-1 text-sm text-muted-foreground">A few gentle choices for your sessions.</p></div><div className="divide-y divide-border/70"><ToggleRow title="Daily study nudge" detail="A small reminder to keep your rhythm" defaultOn /><ToggleRow title="Weekly progress note" detail="A summary of what changed this week" defaultOn /><ToggleRow title="Reduced motion" detail="Keep transitions quiet" /></div></section><div className="flex items-center justify-between"><button type="button" onClick={() => setLocation('/login')} className="inline-flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-muted-foreground hover:bg-muted" data-testid="button-log-out"><LogOut size={15} /> Sign out</button><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground" data-testid="button-save-settings">{saved ? <><Check size={15} /> Saved</> : 'Save changes'}</button></div></form></div>;
}

function ToggleRow({ title, detail, defaultOn = false }: { title: string; detail: string; defaultOn?: boolean }) { const [on, setOn] = useState(defaultOn); return <div className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"><div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-muted-foreground">{detail}</p></div><button type="button" onClick={() => setOn(!on)} className={`relative h-6 w-11 shrink-0 rounded-full p-1 ${on ? 'bg-primary' : 'bg-muted'}`} aria-pressed={on} data-testid={`button-toggle-${title.toLowerCase().replaceAll(' ', '-')}`}><span className={`block h-4 w-4 rounded-full bg-card transition-transform ${on ? 'translate-x-5' : 'translate-x-0'}`} /></button></div>; }

function Auth({ register = false }: { register?: boolean }) {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); setLocation('/'); };
  return <div className="flex min-h-[100dvh] bg-[#F8F4EA]"><div className="hidden w-[42%] flex-col justify-between bg-[hsl(var(--primary))] p-10 text-[hsl(var(--primary-foreground))] lg:flex"><Logo /><div className="max-w-md pb-10"><p className="mb-4 font-mono text-[10px] uppercase tracking-[.2em] text-[hsl(var(--accent))]">A calmer way to study</p><h1 className="font-display text-[clamp(45px,5vw,70px)] leading-[.93] tracking-[-.06em]">Make room for the ideas that matter.</h1><p className="mt-7 max-w-sm text-[15px] leading-7 text-[hsl(var(--primary-foreground)/.63)]">Lumen keeps your materials close, your questions grounded, and your progress visible.</p></div><p className="font-mono text-[10px] uppercase tracking-[.15em] text-[hsl(var(--primary-foreground)/.4)]">For curious people, not perfect ones.</p></div><div className="flex flex-1 items-center justify-center px-6 py-10"><div className="w-full max-w-[420px]"><div className="mb-10 lg:hidden"><Logo /></div><p className="font-mono text-[10px] uppercase tracking-[.2em] text-[#B68127]">{register ? 'Begin here' : 'Welcome back'}</p><h2 className="mt-3 font-display text-[40px] leading-none tracking-[-.045em]">{register ? 'Create your space.' : 'Good to see you.'}</h2><p className="mt-4 text-sm leading-6 text-muted-foreground">{register ? 'Bring your courses and make studying feel a little less scattered.' : 'Your materials are waiting where you left them.'}</p><form onSubmit={submit} className="mt-9 space-y-4"><Field label="University email" value={email} onChange={setEmail} placeholder="you@university.edu" testId="input-auth-email" /><Field label="Password" value={password} onChange={setPassword} placeholder="At least 8 characters" testId="input-auth-password" /><button className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-bold text-primary-foreground hover:-translate-y-0.5" data-testid="button-submit-auth">{register ? 'Create account' : <><LogIn size={16} /> Sign in</>}</button></form><p className="mt-7 text-center text-sm text-muted-foreground">{register ? 'Already have an account?' : 'New to lumen?'} <Link href={register ? '/login' : '/register'} className="font-bold text-foreground underline decoration-[#D9A441] decoration-2 underline-offset-4" data-testid="link-switch-auth">{register ? 'Sign in' : 'Create an account'}</Link></p></div></div></div>;
}

function Router() { const [location] = useLocation(); return <ErrorBoundary resetKey={location}><Switch><Route path="/login"><Auth /></Route><Route path="/register"><Auth register /></Route><Route path="/"><Shell><Dashboard /></Shell></Route><Route path="/courses"><Shell><Courses /></Shell></Route><Route path="/courses/:courseId"><Shell><CourseDetail /></Shell></Route><Route path="/assistant"><Shell><Assistant /></Shell></Route><Route path="/progress"><Shell><ProgressPage /></Shell></Route><Route path="/settings"><Shell><Settings /></Shell></Route><Route component={NotFound} /></Switch></ErrorBoundary>; }

function App() { return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>; }

export default App;