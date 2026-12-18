import { Calendar, CheckCircle2, Clock, Loader2, Stethoscope, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type {
  Appointment,
  AppointmentType,
  Department,
  Doctor,
} from '../types/hospital';

interface AppointmentBookingPanelProps {
  departments: Department[];
  doctors: Doctor[];
  initialDepartmentId?: string;
  initialDoctorId?: string;
  source: Appointment['source'];
  compact?: boolean;
  onClose?: () => void;
  onBooked?: (appointment: Appointment) => void;
}

const APPOINTMENT_TYPES: AppointmentType[] = [
  'In-Person Consultation',
  'Follow-Up Review',
  'Diagnostic Screening',
  'Tele-Consultation',
];

function getDefaultDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function AppointmentBookingPanel({
  departments,
  doctors,
  initialDepartmentId,
  initialDoctorId,
  source,
  compact = false,
  onClose,
  onBooked,
}: AppointmentBookingPanelProps) {
  const initialDoc = doctors.find((d) => d.id === initialDoctorId);
  const firstDeptId =
    initialDoc?.departmentId || initialDepartmentId || departments[0]?.id || '';

  const [departmentId, setDepartmentId] = useState(firstDeptId);
  const [doctorId, setDoctorId] = useState(initialDoctorId || '');
  const [appointmentType, setAppointmentType] = useState<AppointmentType>('In-Person Consultation');
  const [date, setDate] = useState(getDefaultDate);
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [workingDays, setWorkingDays] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [timeSlot, setTimeSlot] = useState('');

  const [patientName, setPatientName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedAppointment, setConfirmedAppointment] = useState<Appointment | null>(null);

  const filteredDoctors = useMemo(
    () => doctors.filter((d) => d.departmentId === departmentId && d.acceptingBookings),
    [doctors, departmentId],
  );

  // Sync external initialDoctorId / initialDepartmentId props if changed
  useEffect(() => {
    if (initialDoctorId) {
      const targetDoc = doctors.find((d) => d.id === initialDoctorId);
      if (targetDoc) {
        setDepartmentId(targetDoc.departmentId);
        setDoctorId(targetDoc.id);
      }
    } else if (initialDepartmentId) {
      setDepartmentId(initialDepartmentId);
    }
  }, [initialDepartmentId, initialDoctorId, doctors]);

  // Ensure selected doctor belongs to selected department
  useEffect(() => {
    if (!filteredDoctors.some((d) => d.id === doctorId)) {
      setDoctorId(filteredDoctors[0]?.id || '');
    }
  }, [filteredDoctors, doctorId]);

  // Fetch real availability from backend
  useEffect(() => {
    if (!doctorId || !date) {
      setAvailableSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    setError('');
    fetch(`/api/appointments/availability?doctorId=${encodeURIComponent(doctorId)}&date=${encodeURIComponent(date)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not load slots.');
        return data as { slots: string[]; workingDays: string[] };
      })
      .then((data) => {
        if (cancelled) return;
        setAvailableSlots(data.slots || []);
        setWorkingDays(data.workingDays || []);
        setTimeSlot((prev) => (data.slots?.includes(prev) ? prev : data.slots?.[0] || ''));
      })
      .catch((err) => {
        if (!cancelled) {
          setAvailableSlots([]);
          setError(err instanceof Error ? err.message : 'Unable to check availability.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => {
      cancelled = true;
    };
  }, [doctorId, date]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentId,
          doctorId,
          appointmentType,
          date,
          timeSlot,
          patientName,
          phone,
          email,
          message,
          source,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.appointment) {
        throw new Error(data.error || 'Booking could not be confirmed.');
      }
      setConfirmedAppointment(data.appointment as Appointment);
      onBooked?.(data.appointment as Appointment);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmedAppointment(null);
    setPatientName('');
    setPhone('');
    setEmail('');
    setMessage('');
    setError('');
  };

  if (confirmedAppointment) {
    return (
      <div className="rounded-2xl border border-[#123B60]/12 bg-white p-6 shadow-xl lg:p-7">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EAF4FB] text-[#1769AA]">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-[#1769AA]">Appointment Request Saved</p>
              <h3 className="font-display text-xl font-semibold text-[#123B60]">
                Booking Confirmed
              </h3>
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close booking confirmation"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#123B60]/12 text-[#123B60]/70 hover:bg-[#F7FAFC]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-5 rounded-xl border border-[#123B60]/10 bg-[#F7FAFC] p-4 text-sm">
          <div className="flex items-center justify-between border-b border-[#123B60]/10 pb-3">
            <span className="text-[#123B60]/70">Reference Code</span>
            <span className="font-mono font-medium text-[#123B60] tabular-nums">
              {confirmedAppointment.referenceCode}
            </span>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:text-sm">
            <div>
              <p className="text-[#123B60]/60">Department</p>
              <p className="font-medium text-[#123B60]">{confirmedAppointment.departmentName}</p>
            </div>
            <div>
              <p className="text-[#123B60]/60">Specialist</p>
              <p className="font-medium text-[#123B60]">{confirmedAppointment.doctorName}</p>
            </div>
            <div>
              <p className="text-[#123B60]/60">Date &amp; Time</p>
              <p className="font-mono font-medium text-[#123B60] tabular-nums">
                {confirmedAppointment.date} · {confirmedAppointment.timeSlot}
              </p>
            </div>
            <div>
              <p className="text-[#123B60]/60">Visit Type</p>
              <p className="font-medium text-[#123B60]">{confirmedAppointment.appointmentType}</p>
            </div>
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[#123B60]/70">
          Your booking is synced with the Medora reception desk. Please arrive 15 minutes early at
          the Main Atrium Reception with photo identification.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="cursor-pointer rounded-lg bg-[#1769AA] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#123B60]"
          >
            Book Another Visit
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#123B60]/15 px-4 py-2.5 text-sm font-medium text-[#123B60] hover:bg-[#F7FAFC]"
            >
              Return to Tour
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`rounded-2xl border border-[#123B60]/12 bg-white shadow-xl ${
        compact ? 'p-5' : 'p-6 lg:p-7'
      }`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#123B60]/10 pb-4">
        <div>
          <p className="text-xs font-medium text-[#1769AA]">Reception Desk Scheduling</p>
          <h3 className="mt-0.5 font-display text-lg font-semibold text-[#123B60] sm:text-xl">
            Schedule Your Consultation
          </h3>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close appointment booking panel"
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#123B60]/12 text-[#123B60]/70 hover:bg-[#F7FAFC]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="mt-4 space-y-3.5">
        {/* Department & Doctor */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Department</span>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              required
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Specialist</span>
            <select
              value={doctorId}
              onChange={(e) => setDoctorId(e.target.value)}
              required
              disabled={filteredDoctors.length === 0}
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none disabled:opacity-60"
            >
              {filteredDoctors.length === 0 ? (
                <option value="">Walk-in / Emergency Triage</option>
              ) : (
                filteredDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name}
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        {/* Appointment Type & Date */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#123B60]/80">
              Appointment Type
            </span>
            <select
              value={appointmentType}
              onChange={(e) => setAppointmentType(e.target.value as AppointmentType)}
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] focus:border-[#1769AA] focus:bg-white focus:outline-none"
            >
              {APPOINTMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#123B60]/80">
              <Calendar className="h-3.5 w-3.5 text-[#1769AA]" />
              Preferred Date
            </span>
            <input
              type="date"
              value={date}
              min={new Date().toISOString().slice(0, 10)}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 font-mono text-sm text-[#123B60] tabular-nums focus:border-[#1769AA] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {/* Available Slots */}
        <div>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 font-medium text-[#123B60]/80">
              <Clock className="h-3.5 w-3.5 text-[#1769AA]" />
              Available Slots
            </span>
            {workingDays.length > 0 && (
              <span className="text-[#123B60]/55">Clinic days: {workingDays.join(', ')}</span>
            )}
          </div>

          {loadingSlots ? (
            <div className="flex items-center gap-2 rounded-lg border border-[#123B60]/10 bg-[#F7FAFC] px-3 py-2.5 text-xs text-[#123B60]/70">
              <Loader2 className="h-4 w-4 animate-spin text-[#1769AA]" />
              Checking live specialist availability...
            </div>
          ) : availableSlots.length > 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`cursor-pointer rounded-lg border px-2 py-2 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap ${
                    timeSlot === slot
                      ? 'border-[#1769AA] bg-[#1769AA] text-white'
                      : 'border-[#123B60]/15 bg-[#F7FAFC] text-[#123B60] hover:border-[#1769AA]/50 hover:bg-[#EAF4FB]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-[#123B60]/10 bg-[#EAF4FB]/60 px-3 py-2.5 text-xs text-[#123B60]/80">
              {filteredDoctors.length === 0
                ? 'Emergency Medicine operates 24/7 for immediate walk-in and ambulance care.'
                : 'No open slots on this date. Try another clinic day shown above.'}
            </div>
          )}
        </div>

        {/* Patient Details */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Patient Name</span>
            <input
              type="text"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              placeholder="Full name"
              required
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] placeholder:text-[#123B60]/40 focus:border-[#1769AA] focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Phone Number</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 000-0000"
              required
              className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] placeholder:text-[#123B60]/40 focus:border-[#1769AA] focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-[#123B60]/80">Email Address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="patient@example.com"
            required
            className="w-full rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] placeholder:text-[#123B60]/40 focus:border-[#1769AA] focus:bg-white focus:outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1 block text-xs font-medium text-[#123B60]/80">
            Additional Message (Optional)
          </span>
          <textarea
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Reason for visit or accessibility requests"
            className="w-full resize-none rounded-lg border border-[#123B60]/15 bg-[#F7FAFC] px-3 py-2 text-sm text-[#123B60] placeholder:text-[#123B60]/40 focus:border-[#1769AA] focus:bg-white focus:outline-none"
          />
        </label>

        {error && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !timeSlot || !doctorId}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#1769AA] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#123B60] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Confirming Booking...
            </>
          ) : (
            <>
              <Stethoscope className="h-4 w-4" />
              Confirm Appointment
            </>
          )}
        </button>
      </div>
    </form>
  );
}
