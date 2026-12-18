import { ArrowRight, Building2, Check, Phone, Stethoscope, X } from 'lucide-react';
import type { Department, Doctor } from '../types/hospital';
import { DoctorPortrait } from './DoctorPortrait';

interface DepartmentDetailModalProps {
  department: Department | null;
  doctors: Doctor[];
  onClose: () => void;
  onBookDepartment: (departmentId: string, doctorId?: string) => void;
}

export function DepartmentDetailModal({
  department,
  doctors,
  onClose,
  onBookDepartment,
}: DepartmentDetailModalProps) {
  if (!department) return null;

  const deptDoctors = doctors.filter((d) => d.departmentId === department.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dept-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#123B60]/55 p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#123B60]/12 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-56 w-full overflow-hidden bg-[#EAF4FB] sm:h-64">
          <img
            src={department.imageUrl}
            alt={department.name}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#123B60]/85 via-[#123B60]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close department details"
            className="absolute top-4 right-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-white/95 text-[#123B60] shadow-md hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="absolute right-6 bottom-5 left-6 text-white">
            <p className="text-xs font-medium text-[#EAF4FB]/90">
              {department.floor} · {department.corridorWing} · {department.contactExtension}
            </p>
            <h2 id="dept-modal-title" className="mt-1 font-display text-2xl font-bold sm:text-3xl">
              {department.name}
            </h2>
          </div>
        </div>

        <div className="space-y-6 p-6 sm:p-8">
          <p className="text-base leading-relaxed text-[#123B60]/85">{department.description}</p>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-display text-sm font-semibold text-[#123B60]">
                Clinical Services
              </h3>
              <ul className="mt-3 space-y-2">
                {department.services.map((service) => (
                  <li key={service} className="flex items-start gap-2.5 text-sm text-[#123B60]/80">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA]" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold text-[#123B60]">
                Clinical Infrastructure
              </h3>
              <ul className="mt-3 space-y-2">
                {department.equipmentHighlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-[#123B60]/80">
                    <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#1769AA]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 rounded-xl border border-[#123B60]/10 bg-[#F7FAFC] p-4 text-xs text-[#123B60]/80">
                <p className="flex items-center gap-2 font-semibold text-[#123B60]">
                  <Phone className="h-3.5 w-3.5 text-[#1769AA]" />
                  Department Desk: {department.contactExtension}
                </p>
                <p className="mt-1">Located at {department.corridorWing}.</p>
              </div>
            </div>
          </div>

          {deptDoctors.length > 0 && (
            <div className="border-t border-[#123B60]/10 pt-5">
              <h3 className="font-display text-sm font-semibold text-[#123B60]">
                Specialists in {department.name}
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {deptDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#123B60]/12 bg-[#F7FAFC] p-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <DoctorPortrait
                        doctor={doc}
                        departmentName={department.name}
                        className="h-12 w-12 shrink-0 rounded-lg"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#123B60]">{doc.name}</p>
                        <p className="truncate text-xs text-[#123B60]/65">
                          {doc.qualification} · {doc.consultationRoom}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onBookDepartment(department.id, doc.id)}
                      className="cursor-pointer rounded-lg bg-[#1769AA] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#123B60] whitespace-nowrap shrink-0"
                    >
                      Book
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#123B60]/10 pt-5">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-lg border border-[#123B60]/15 px-4 py-2.5 text-sm font-medium text-[#123B60] hover:bg-[#F7FAFC]"
            >
              Back to Corridor
            </button>
            <button
              type="button"
              onClick={() => onBookDepartment(department.id)}
              className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#1769AA] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123B60]"
            >
              <Stethoscope className="h-4 w-4" />
              Schedule in {department.name}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
