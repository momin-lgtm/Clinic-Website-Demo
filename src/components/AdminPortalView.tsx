import {
  BarChart3,
  Building2,
  CalendarCheck2,
  Check,
  FileEdit,
  Globe,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquareText,
  Plus,
  RefreshCw,
  Shield,
  Stethoscope,
  Users,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  Appointment,
  AppointmentStatus,
  Department,
  Doctor,
  EnquiryFollowUpStatus,
  FAQItem,
  HospitalInfo,
  PatientEnquiry,
  SEOSettings,
} from '../types/hospital';

interface AdminOverviewData {
  metrics: {
    totalAppointments: number;
    pendingBookings: number;
    confirmedBookings: number;
    rescheduledBookings: number;
    cancelledBookings: number;
    totalEnquiries: number;
    newEnquiries: number;
    activeDoctors: number;
  };
  deptActivity: Array<{
    departmentId: string;
    departmentName: string;
    appointmentCount: number;
    enquiryCount: number;
  }>;
  appointments: Appointment[];
  enquiries: PatientEnquiry[];
  doctors: Doctor[];
  departments: Department[];
  hospitalInfo: HospitalInfo;
  faqs: FAQItem[];
  seoSettings: SEOSettings;
}

type AdminTab =
  | 'dashboard'
  | 'appointments'
  | 'doctors'
  | 'departments'
  | 'enquiries'
  | 'cms'
  | 'seo'
  | 'reports';

interface AdminPortalViewProps {
  onDataMutated: () => void;
  onExitAdmin: () => void;
}

export function AdminPortalView({ onDataMutated, onExitAdmin }: AdminPortalViewProps) {
  // Keep admin session token strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string>('');
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    requiresClaim: boolean;
    authenticated: boolean;
  }>({ loading: true, requiresClaim: false, authenticated: false });

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [saveNotice, setSaveNotice] = useState('');
  const [actionError, setActionError] = useState('');

  // Filters & Editor states
  const [apptFilter, setApptFilter] = useState<'all' | AppointmentStatus>('all');
  const [rescheduleTarget, setRescheduleTarget] = useState<{
    id: string;
    date: string;
    timeSlot: string;
  } | null>(null);
  const [selectedEnquiry, setSelectedEnquiry] = useState<PatientEnquiry | null>(null);

  // Add Doctor inline state
  const [newDocName, setNewDocName] = useState('');
  const [newDocDept, setNewDocDept] = useState('dept-cardiology');
  const [newDocQual, setNewDocQual] = useState('');
  const [newDocSpec, setNewDocSpec] = useState('');

  // Editable CMS / SEO drafts
  const [cmsDraft, setCmsDraft] = useState<HospitalInfo | null>(null);
  const [faqsDraft, setFaqsDraft] = useState<FAQItem[]>([]);
  const [seoDraft, setSeoDraft] = useState<SEOSettings | null>(null);

  const showToast = (msg: string) => {
    setSaveNotice(msg);
    setTimeout(() => setSaveNotice(''), 3500);
  };

  useEffect(() => {
    fetch('/api/admin/auth-status')
      .then((r) => r.json())
      .then((d) => {
        setAuthStatus({
          loading: false,
          requiresClaim: Boolean(d.requiresClaim),
          authenticated: false,
        });
      })
      .catch(() => {
        setAuthStatus({ loading: false, requiresClaim: false, authenticated: false });
      });
  }, []);

  const loadOverview = useCallback(
    async (authToken: string) => {
      if (!authToken) return;
      setLoadingData(true);
      setActionError('');
      try {
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (!res.ok) {
          if (res.status === 401) {
            setToken('');
            setAuthStatus((prev) => ({ ...prev, authenticated: false }));
          }
          throw new Error(data.error || 'Failed to load admin overview.');
        }
        setOverview(data as AdminOverviewData);
        setCmsDraft(data.hospitalInfo);
        setFaqsDraft(data.faqs);
        setSeoDraft(data.seoSettings);
      } catch (err) {
        setActionError(err instanceof Error ? err.message : 'Unable to load portal data.');
      } finally {
        setLoadingData(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (token) {
      loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.error || 'Setup failed.');
      setToken(data.token);
      setAuthStatus({ loading: false, requiresClaim: false, authenticated: true });
      setPasscodeInput('');
      setConfirmInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup error.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.token) throw new Error(data.error || 'Sign-in failed.');
      setToken(data.token);
      setAuthStatus({ loading: false, requiresClaim: false, authenticated: true });
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid passcode.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      await fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => undefined);
    }
    setToken('');
    setOverview(null);
    setAuthStatus((prev) => ({ ...prev, authenticated: false }));
  };

  const updateAppointmentStatus = async (
    id: string,
    status: AppointmentStatus,
    date?: string,
    timeSlot?: string,
  ) => {
    setActionError('');
    try {
      const res = await fetch(`/api/admin/appointments/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, date, timeSlot }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update appointment.');
      setRescheduleTarget(null);
      await loadOverview(token);
      onDataMutated();
      showToast(`Appointment updated to ${status}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const toggleDoctorBookings = async (doc: Doctor) => {
    try {
      const res = await fetch(`/api/admin/doctors/${doc.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ acceptingBookings: !doc.acceptingBookings }),
      });
      if (!res.ok) throw new Error('Could not update doctor availability.');
      await loadOverview(token);
      onDataMutated();
      showToast(`${doc.name} availability updated.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    try {
      const res = await fetch('/api/admin/doctors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newDocName,
          departmentId: newDocDept,
          qualification: newDocQual || 'MD (Configured Entry)',
          specialization: newDocSpec || 'Specialist Consultation',
        }),
      });
      if (!res.ok) throw new Error('Could not add specialist.');
      setNewDocName('');
      setNewDocQual('');
      setNewDocSpec('');
      await loadOverview(token);
      onDataMutated();
      showToast('New specialist added to directory.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to create specialist.');
    }
  };

  const updateDepartmentDetails = async (dept: Department, extension: string, summary: string) => {
    try {
      const res = await fetch(`/api/admin/departments/${dept.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ contactExtension: extension, shortSummary: summary }),
      });
      if (!res.ok) throw new Error('Failed to save department.');
      await loadOverview(token);
      onDataMutated();
      showToast(`${dept.name} department updated.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const updateEnquiryStatus = async (id: string, followUpStatus: EnquiryFollowUpStatus) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ followUpStatus }),
      });
      if (!res.ok) throw new Error('Failed to update enquiry.');
      await loadOverview(token);
      showToast(`Enquiry marked as ${followUpStatus}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const saveCms = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cmsDraft) return;
    try {
      const res = await fetch('/api/admin/cms', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ hospitalInfo: cmsDraft, faqs: faqsDraft }),
      });
      if (!res.ok) throw new Error('Could not save CMS updates.');
      await loadOverview(token);
      onDataMutated();
      showToast('Website CMS content published.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'CMS save failed.');
    }
  };

  const saveSeoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seoDraft) return;
    try {
      const res = await fetch('/api/admin/seo', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(seoDraft),
      });
      if (!res.ok) throw new Error('Could not save SEO configuration.');
      await loadOverview(token);
      onDataMutated();
      showToast('SEO / GEO / AEO configuration saved.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'SEO save failed.');
    }
  };

  // --- AUTH GATE VIEW ---
  if (authStatus.loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] pt-16">
        <p className="text-sm text-[#123B60]/70">Verifying portal access...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7FAFC] px-4 pt-20 pb-12">
        <div className="w-full max-w-md rounded-2xl border border-[#123B60]/12 bg-white p-8 shadow-xl">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF4FB] text-[#1769AA]">
            {authStatus.requiresClaim ? <Shield className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
          </div>

          <h1 className="mt-4 font-display text-2xl font-bold text-[#123B60]">
            {authStatus.requiresClaim
              ? 'Claim Medora Admin Portal'
              : 'Hospital Admin Sign In'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#123B60]/75">
            {authStatus.requiresClaim
              ? 'Create your initial administrator passcode to secure patient bookings, enquiries, CMS content, and clinical schedules.'
              : 'Enter your hospital administrator passcode to manage appointments, clinicians, and patient enquiries.'}
          </p>

          <form
            onSubmit={authStatus.requiresClaim ? handleClaim : handleLogin}
            className="mt-6 space-y-4"
          >
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-[#123B60]/80">
                {authStatus.requiresClaim ? 'Create Admin Passcode (min 8 chars)' : 'Admin Passcode'}
              </span>
              <input
                type="password"
                required
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
              />
            </label>

            {authStatus.requiresClaim && (
              <label className="block">
                <span className="mb-1 block text-xs font-medium text-[#123B60]/80">
                  Confirm Passcode
                </span>
                <input
                  type="password"
                  required
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3.5 py-2.5 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
                />
              </label>
            )}

            {authError && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authSubmitting}
              className="w-full cursor-pointer rounded-lg bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123B60] disabled:opacity-50"
            >
              {authSubmitting
                ? 'Verifying...'
                : authStatus.requiresClaim
                  ? 'Set Admin Passcode & Enter Portal'
                  : 'Sign In to Admin Portal'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExitAdmin}
            className="mt-5 w-full cursor-pointer text-center text-xs font-medium text-[#123B60]/65 hover:text-[#1769AA]"
          >
            Return to Medora Hospital Tour
          </button>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'appointments', label: 'Appointments', icon: CalendarCheck2 },
    { id: 'doctors', label: 'Doctors', icon: Stethoscope },
    { id: 'departments', label: 'Departments', icon: Building2 },
    { id: 'enquiries', label: 'Patient Enquiries', icon: MessageSquareText },
    { id: 'cms', label: 'Website CMS', icon: FileEdit },
    { id: 'seo', label: 'SEO / GEO / AEO', icon: Globe },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
  ];

  const filteredAppointments =
    overview?.appointments.filter((a) => apptFilter === 'all' || a.status === apptFilter) || [];

  return (
    <div className="min-h-screen bg-[#F7FAFC] pt-16 text-[#123B60]">
      <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="border-b border-[#123B60]/10 bg-white px-4 py-5 lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:border-r lg:border-b-0">
          <div className="mb-4 px-2">
            <p className="text-xs font-medium text-[#1769AA]">Clinical Operations</p>
            <h1 className="font-display text-lg font-bold text-[#123B60]">Admin Portal</h1>
          </div>

          <nav className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1769AA] text-white'
                      : 'text-[#123B60]/75 hover:bg-[#EAF4FB] hover:text-[#123B60]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 hidden border-t border-[#123B60]/10 pt-4 lg:block">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#123B60]/75 hover:bg-red-50 hover:text-red-700"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-6 lg:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#123B60]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </h2>
              <p className="text-xs text-[#123B60]/65">
                Synchronized live with the Medora public website.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {saveNotice && (
                <span className="flex items-center gap-1.5 rounded-lg border border-[#1769AA]/20 bg-[#EAF4FB] px-3 py-1.5 text-xs font-medium text-[#123B60]">
                  <Check className="h-3.5 w-3.5 text-[#1769AA]" />
                  {saveNotice}
                </span>
              )}
              <button
                type="button"
                onClick={() => loadOverview(token)}
                className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#123B60]/15 bg-white px-3 py-2 text-xs font-medium text-[#123B60] hover:bg-[#EAF4FB]"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {actionError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {actionError}
            </div>
          )}

          {!overview ? (
            <div className="rounded-2xl border border-[#123B60]/10 bg-white p-10 text-center text-sm text-[#123B60]/70">
              Loading Medora operational records...
            </div>
          ) : (
            <>
              {/* TAB 1: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: 'Total Appointments', val: overview.metrics.totalAppointments },
                      { label: 'Pending Bookings', val: overview.metrics.pendingBookings },
                      { label: 'Confirmed Bookings', val: overview.metrics.confirmedBookings },
                      { label: 'Patient Enquiries', val: overview.metrics.totalEnquiries },
                    ].map((kpi) => (
                      <div
                        key={kpi.label}
                        className="rounded-2xl border border-[#123B60]/10 bg-white p-5"
                      >
                        <p className="text-xs text-[#123B60]/65">{kpi.label}</p>
                        <p className="mt-2 font-mono text-3xl font-semibold text-[#123B60] tabular-nums">
                          {kpi.val}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6 lg:col-span-7">
                      <h3 className="font-display text-base font-semibold text-[#123B60]">
                        Recent Bookings
                      </h3>
                      <div className="mt-4 divide-y divide-[#123B60]/10">
                        {overview.appointments.slice(0, 5).map((a) => (
                          <div key={a.id} className="flex items-center justify-between gap-4 py-3 text-xs">
                            <div>
                              <p className="font-semibold text-[#123B60]">
                                {a.patientName} · <span className="font-mono text-[#1769AA]">{a.referenceCode}</span>
                              </p>
                              <p className="text-[#123B60]/65">
                                {a.departmentName} · {a.doctorName} · {a.date} {a.timeSlot}
                              </p>
                            </div>
                            <span className="font-mono font-medium capitalize text-[#123B60]">
                              {a.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6 lg:col-span-5">
                      <h3 className="font-display text-base font-semibold text-[#123B60]">
                        Department Activity
                      </h3>
                      <div className="mt-4 space-y-3">
                        {overview.deptActivity.slice(0, 6).map((row) => (
                          <div key={row.departmentId} className="text-xs">
                            <div className="flex justify-between font-medium">
                              <span>{row.departmentName}</span>
                              <span className="font-mono tabular-nums">
                                {row.appointmentCount} appts · {row.enquiryCount} enq
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[#EAF4FB]">
                              <div
                                className="h-full bg-[#1769AA]"
                                style={{
                                  width: `${Math.min(100, Math.max(8, (row.appointmentCount + row.enquiryCount) * 20))}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: APPOINTMENTS */}
              {activeTab === 'appointments' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#123B60]/10 bg-white p-1.5 w-fit">
                    {(['all', 'pending', 'confirmed', 'rescheduled', 'cancelled'] as const).map(
                      (st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setApptFilter(st)}
                          className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                            apptFilter === st
                              ? 'bg-[#123B60] text-white'
                              : 'text-[#123B60]/75 hover:bg-[#EAF4FB]'
                          }`}
                        >
                          {st}
                        </button>
                      ),
                    )}
                  </div>

                  <div className="overflow-x-auto rounded-2xl border border-[#123B60]/10 bg-white">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-[#123B60]/10 bg-[#F7FAFC] text-[#123B60]/70">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Ref</th>
                          <th className="px-4 py-3 font-semibold">Patient</th>
                          <th className="px-4 py-3 font-semibold">Department / Doctor</th>
                          <th className="px-4 py-3 font-semibold">Schedule</th>
                          <th className="px-4 py-3 font-semibold">Source</th>
                          <th className="px-4 py-3 font-semibold">Status</th>
                          <th className="px-4 py-3 font-semibold">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#123B60]/10">
                        {filteredAppointments.map((a) => (
                          <tr key={a.id} className="hover:bg-[#F7FAFC]/60">
                            <td className="px-4 py-3 font-mono font-medium text-[#1769AA] tabular-nums">
                              {a.referenceCode}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-[#123B60]">{a.patientName}</p>
                              <p className="text-[#123B60]/65">
                                {a.phone} · {a.email}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-medium">{a.departmentName}</p>
                              <p className="text-[#123B60]/65">{a.doctorName}</p>
                            </td>
                            <td className="px-4 py-3 font-mono tabular-nums">
                              <p>{a.date}</p>
                              <p className="text-[#123B60]/65">{a.timeSlot}</p>
                            </td>
                            <td className="px-4 py-3 text-[#123B60]/70">{a.source}</td>
                            <td className="px-4 py-3 font-medium capitalize">{a.status}</td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-1.5">
                                {a.status !== 'confirmed' && (
                                  <button
                                    type="button"
                                    onClick={() => updateAppointmentStatus(a.id, 'confirmed')}
                                    className="cursor-pointer rounded-md bg-[#1769AA] px-2.5 py-1 font-medium text-white hover:bg-[#123B60]"
                                  >
                                    Confirm
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRescheduleTarget({
                                      id: a.id,
                                      date: a.date,
                                      timeSlot: a.timeSlot,
                                    })
                                  }
                                  className="cursor-pointer rounded-md border border-[#123B60]/20 px-2.5 py-1 font-medium text-[#123B60] hover:bg-[#EAF4FB]"
                                >
                                  Reschedule
                                </button>
                                {a.status !== 'cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() => updateAppointmentStatus(a.id, 'cancelled')}
                                    className="cursor-pointer rounded-md border border-red-200 px-2.5 py-1 font-medium text-red-700 hover:bg-red-50"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {rescheduleTarget && (
                    <div className="rounded-2xl border border-[#1769AA]/30 bg-white p-5">
                      <h4 className="font-display text-sm font-semibold text-[#123B60]">
                        Reschedule Appointment
                      </h4>
                      <div className="mt-3 flex flex-wrap items-end gap-3">
                        <label className="text-xs">
                          <span className="mb-1 block text-[#123B60]/70">New Date</span>
                          <input
                            type="date"
                            value={rescheduleTarget.date}
                            onChange={(e) =>
                              setRescheduleTarget({ ...rescheduleTarget, date: e.target.value })
                            }
                            className="rounded-lg border border-[#123B60]/20 px-3 py-2 font-mono text-xs"
                          />
                        </label>
                        <label className="text-xs">
                          <span className="mb-1 block text-[#123B60]/70">New Time Slot</span>
                          <input
                            type="text"
                            value={rescheduleTarget.timeSlot}
                            onChange={(e) =>
                              setRescheduleTarget({ ...rescheduleTarget, timeSlot: e.target.value })
                            }
                            className="rounded-lg border border-[#123B60]/20 px-3 py-2 font-mono text-xs"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            updateAppointmentStatus(
                              rescheduleTarget.id,
                              'rescheduled',
                              rescheduleTarget.date,
                              rescheduleTarget.timeSlot,
                            )
                          }
                          className="cursor-pointer rounded-lg bg-[#1769AA] px-4 py-2 text-xs font-semibold text-white"
                        >
                          Save New Time
                        </button>
                        <button
                          type="button"
                          onClick={() => setRescheduleTarget(null)}
                          className="cursor-pointer rounded-lg border border-[#123B60]/15 px-3 py-2 text-xs"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: DOCTORS */}
              {activeTab === 'doctors' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleAddDoctor}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-[#123B60]/10 bg-white p-5 sm:grid-cols-5 sm:items-end"
                  >
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Doctor Name</span>
                      <input
                        type="text"
                        required
                        value={newDocName}
                        onChange={(e) => setNewDocName(e.target.value)}
                        placeholder="Dr. Julian Vance"
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Department</span>
                      <select
                        value={newDocDept}
                        onChange={(e) => setNewDocDept(e.target.value)}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2"
                      >
                        {overview.departments.map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Qualification</span>
                      <input
                        type="text"
                        value={newDocQual}
                        onChange={(e) => setNewDocQual(e.target.value)}
                        placeholder="MD (Configured)"
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Specialization</span>
                      <input
                        type="text"
                        value={newDocSpec}
                        onChange={(e) => setNewDocSpec(e.target.value)}
                        placeholder="Clinical focus"
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2"
                      />
                    </label>
                    <button
                      type="submit"
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-[#1769AA] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#123B60]"
                    >
                      <Plus className="h-4 w-4" />
                      Add Specialist
                    </button>
                  </form>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {overview.doctors.map((doc) => {
                      const deptName =
                        overview.departments.find((d) => d.id === doc.departmentId)?.name || '';
                      return (
                        <div
                          key={doc.id}
                          className="flex items-start justify-between gap-4 rounded-2xl border border-[#123B60]/10 bg-white p-5"
                        >
                          <div>
                            <p className="text-xs font-medium text-[#1769AA]">
                              {deptName} · {doc.consultationRoom}
                            </p>
                            <h3 className="mt-0.5 font-display text-base font-bold text-[#123B60]">
                              {doc.name}
                            </h3>
                            <p className="text-xs text-[#123B60]/70">
                              {doc.qualification} · {doc.specialization}
                            </p>
                            <p className="mt-2 font-mono text-[11px] text-[#123B60]/65">
                              Days: {doc.workingDays.join(', ')} · {doc.dailySlots.length} slots/day
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleDoctorBookings(doc)}
                            className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                              doc.acceptingBookings
                                ? 'bg-[#EAF4FB] text-[#1769AA]'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {doc.acceptingBookings ? 'Accepting Bookings' : 'Paused'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB 4: DEPARTMENTS */}
              {activeTab === 'departments' && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {overview.departments.map((dept) => (
                    <DepartmentEditorCard
                      key={dept.id}
                      department={dept}
                      onSave={updateDepartmentDetails}
                    />
                  ))}
                </div>
              )}

              {/* TAB 5: PATIENT ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="space-y-3 lg:col-span-7">
                    {overview.enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-2xl border border-[#123B60]/10 bg-white p-5"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-medium text-[#1769AA]">
                              {enq.enquiryType} · {enq.departmentInterest}
                            </p>
                            <h3 className="mt-0.5 font-display text-base font-bold text-[#123B60]">
                              {enq.patientName}
                            </h3>
                            <p className="text-xs text-[#123B60]/70">
                              {enq.phone} · {enq.email}
                            </p>
                          </div>
                          <select
                            value={enq.followUpStatus}
                            onChange={(e) =>
                              updateEnquiryStatus(enq.id, e.target.value as EnquiryFollowUpStatus)
                            }
                            className="rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-2.5 py-1.5 text-xs font-medium"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="scheduled">Scheduled</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                        <p className="mt-3 text-sm text-[#123B60]/85">{enq.summary}</p>
                        {enq.conversationHistory.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(enq)}
                            className="mt-3 cursor-pointer text-xs font-semibold text-[#1769AA] hover:underline"
                          >
                            Inspect Enquiry Transcript ({enq.conversationHistory.length} messages)
                          </button>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6 lg:col-span-5">
                    <h3 className="font-display text-base font-semibold text-[#123B60]">
                      Conversation Log
                    </h3>
                    {selectedEnquiry ? (
                      <div className="mt-4 space-y-3">
                        <p className="text-xs text-[#123B60]/65">
                          Patient: {selectedEnquiry.patientName}
                        </p>
                        {selectedEnquiry.conversationHistory.map((m, idx) => (
                          <div
                            key={idx}
                            className={`rounded-xl p-3 text-xs ${
                              m.role === 'user'
                                ? 'bg-[#EAF4FB] text-[#123B60]'
                                : 'border border-[#123B60]/10 bg-[#F7FAFC] text-[#123B60]'
                            }`}
                          >
                            <p className="font-semibold capitalize">{m.role}</p>
                            <p className="mt-1 leading-relaxed">{m.text}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-4 text-xs text-[#123B60]/65">
                        Select a patient enquiry with a message log to inspect the transcript.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: WEBSITE CMS */}
              {activeTab === 'cms' && cmsDraft && (
                <form onSubmit={saveCms} className="space-y-6 rounded-2xl border border-[#123B60]/10 bg-white p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Hospital Name</span>
                      <input
                        type="text"
                        value={cmsDraft.name}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, name: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Hero Headline</span>
                      <input
                        type="text"
                        value={cmsDraft.heroHeadline}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, heroHeadline: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>

                  <label className="block text-xs">
                    <span className="mb-1 block font-medium text-[#123B60]/80">Hero Supporting Text</span>
                    <textarea
                      rows={2}
                      value={cmsDraft.heroSubheadline}
                      onChange={(e) => setCmsDraft({ ...cmsDraft, heroSubheadline: e.target.value })}
                      className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Main Phone</span>
                      <input
                        type="text"
                        value={cmsDraft.phone}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, phone: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Visiting Hours</span>
                      <input
                        type="text"
                        value={cmsDraft.visitingHours}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, visitingHours: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Address</span>
                      <input
                        type="text"
                        value={cmsDraft.address}
                        onChange={(e) => setCmsDraft({ ...cmsDraft, address: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>

                  <div className="border-t border-[#123B60]/10 pt-5">
                    <h3 className="font-display text-sm font-semibold text-[#123B60]">FAQs</h3>
                    <div className="mt-3 space-y-3">
                      {faqsDraft.map((faq, idx) => (
                        <div key={faq.id} className="grid grid-cols-1 gap-2 rounded-xl bg-[#F7FAFC] p-3 sm:grid-cols-2">
                          <input
                            type="text"
                            value={faq.question}
                            onChange={(e) => {
                              const next = [...faqsDraft];
                              next[idx] = { ...faq, question: e.target.value };
                              setFaqsDraft(next);
                            }}
                            className="rounded-lg border border-[#123B60]/15 bg-white px-3 py-2 text-xs font-medium"
                          />
                          <input
                            type="text"
                            value={faq.answer}
                            onChange={(e) => {
                              const next = [...faqsDraft];
                              next[idx] = { ...faq, answer: e.target.value };
                              setFaqsDraft(next);
                            }}
                            className="rounded-lg border border-[#123B60]/15 bg-white px-3 py-2 text-xs"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-[#1769AA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#123B60]"
                  >
                    Publish CMS Changes
                  </button>
                </form>
              )}

              {/* TAB 7: SEO / GEO / AEO */}
              {activeTab === 'seo' && seoDraft && (
                <form onSubmit={saveSeoSettings} className="space-y-4 rounded-2xl border border-[#123B60]/10 bg-white p-6">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Meta Title</span>
                      <input
                        type="text"
                        value={seoDraft.metaTitle}
                        onChange={(e) => setSeoDraft({ ...seoDraft, metaTitle: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Canonical URL</span>
                      <input
                        type="text"
                        value={seoDraft.canonicalUrl}
                        onChange={(e) => setSeoDraft({ ...seoDraft, canonicalUrl: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                      />
                    </label>
                  </div>

                  <label className="block text-xs">
                    <span className="mb-1 block font-medium text-[#123B60]/80">Meta Description</span>
                    <textarea
                      rows={2}
                      value={seoDraft.metaDescription}
                      onChange={(e) => setSeoDraft({ ...seoDraft, metaDescription: e.target.value })}
                      className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm"
                    />
                  </label>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">GEO Latitude</span>
                      <input
                        type="text"
                        value={seoDraft.geoLatitude}
                        onChange={(e) => setSeoDraft({ ...seoDraft, geoLatitude: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">GEO Longitude</span>
                      <input
                        type="text"
                        value={seoDraft.geoLongitude}
                        onChange={(e) => setSeoDraft({ ...seoDraft, geoLongitude: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-sm"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">Local Phone</span>
                      <input
                        type="text"
                        value={seoDraft.localPhone}
                        onChange={(e) => setSeoDraft({ ...seoDraft, localPhone: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-sm"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">
                        robots.txt Rules (/robots.txt)
                      </span>
                      <textarea
                        rows={4}
                        value={seoDraft.robotsRules}
                        onChange={(e) => setSeoDraft({ ...seoDraft, robotsRules: e.target.value })}
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-xs"
                      />
                    </label>
                    <label className="block text-xs">
                      <span className="mb-1 block font-medium text-[#123B60]/80">
                        Sitemap Paths (/sitemap.xml, one per line)
                      </span>
                      <textarea
                        rows={4}
                        value={seoDraft.sitemapPaths.join('\n')}
                        onChange={(e) =>
                          setSeoDraft({
                            ...seoDraft,
                            sitemapPaths: e.target.value.split('\n').map((s) => s.trim()),
                          })
                        }
                        className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-xs"
                      />
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="cursor-pointer rounded-lg bg-[#1769AA] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#123B60]"
                  >
                    Save SEO &amp; Sitemap Settings
                  </button>
                </form>
              )}

              {/* TAB 9: REPORTS */}
              {activeTab === 'reports' && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6">
                    <h3 className="font-display text-base font-semibold text-[#123B60]">
                      Booking Channel Attribution
                    </h3>
                    <div className="mt-4 space-y-3 text-xs">
                      {(['3d-desk', 'doctor-card', 'footer-cta'] as const).map(
                        (src) => {
                          const count = overview.appointments.filter((a) => a.source === src).length;
                          const pct =
                            overview.appointments.length > 0
                              ? Math.round((count / overview.appointments.length) * 100)
                              : 0;
                          return (
                            <div key={src}>
                              <div className="flex justify-between font-medium">
                                <span>{src}</span>
                                <span className="font-mono tabular-nums">
                                  {count} ({pct}%)
                                </span>
                              </div>
                              <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#EAF4FB]">
                                <div className="h-full bg-[#1769AA]" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#123B60]/10 bg-white p-6">
                    <h3 className="font-display text-base font-semibold text-[#123B60]">
                      Clinical Operations Summary
                    </h3>
                    <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
                      <div className="rounded-xl bg-[#F7FAFC] p-4">
                        <Users className="h-4 w-4 text-[#1769AA]" />
                        <p className="mt-2 text-[#123B60]/65">Active Specialists</p>
                        <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                          {overview.metrics.activeDoctors}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F7FAFC] p-4">
                        <Building2 className="h-4 w-4 text-[#1769AA]" />
                        <p className="mt-2 text-[#123B60]/65">Hospital Wings</p>
                        <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                          {overview.departments.length}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F7FAFC] p-4">
                        <CalendarCheck2 className="h-4 w-4 text-[#1769AA]" />
                        <p className="mt-2 text-[#123B60]/65">Confirmed Rate</p>
                        <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                          {overview.metrics.totalAppointments > 0
                            ? `${Math.round(
                                (overview.metrics.confirmedBookings /
                                  overview.metrics.totalAppointments) *
                                  100,
                              )}%`
                            : '0%'}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#F7FAFC] p-4">
                        <MessageSquareText className="h-4 w-4 text-[#1769AA]" />
                        <p className="mt-2 text-[#123B60]/65">Open Enquiries</p>
                        <p className="mt-1 font-mono text-2xl font-semibold tabular-nums">
                          {overview.metrics.newEnquiries}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function DepartmentEditorCard({
  department,
  onSave,
}: {
  department: Department;
  onSave: (dept: Department, ext: string, summary: string) => void;
}) {
  const [ext, setExt] = useState(department.contactExtension);
  const [summary, setSummary] = useState(department.shortSummary);

  return (
    <div className="rounded-2xl border border-[#123B60]/10 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-[#1769AA]">{department.corridorWing}</p>
          <h3 className="font-display text-base font-bold text-[#123B60]">{department.name}</h3>
        </div>
        <button
          type="button"
          onClick={() => onSave(department, ext, summary)}
          className="cursor-pointer rounded-lg bg-[#1769AA] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123B60]"
        >
          Save
        </button>
      </div>
      <div className="mt-3 space-y-2.5 text-xs">
        <label className="block">
          <span className="mb-1 block text-[#123B60]/70">Contact Extension</span>
          <input
            type="text"
            value={ext}
            onChange={(e) => setExt(e.target.value)}
            className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-1.5 font-mono"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-[#123B60]/70">Summary</span>
          <textarea
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-1.5"
          />
        </label>
      </div>
    </div>
  );
}
