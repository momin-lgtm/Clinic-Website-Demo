import { Stethoscope } from 'lucide-react';
import { useState } from 'react';
import type { Doctor } from '../types/hospital';

interface DoctorPortraitProps {
  doctor: Doctor;
  departmentName?: string;
  className?: string;
}

export function DoctorPortrait({
  doctor,
  departmentName,
  className = 'h-48 w-full',
}: DoctorPortraitProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const initials = doctor.name
    .replace(/^Dr\.\s*/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (doctor.photoUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#EAF4FB] ${className}`}>
        <img
          src={doctor.photoUrl}
          alt={`${doctor.name}, ${doctor.specialization}`}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover object-top"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#EAF4FB] via-[#F7FAFC] to-[#DCECF8] text-[#123B60] ${className}`}
    >
      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#1769AA]/20 bg-white font-display text-xl font-semibold text-[#1769AA]">
        {initials || <Stethoscope className="h-6 w-6" />}
      </div>
      <span className="mt-3 text-xs font-medium text-[#123B60]/70">
        {departmentName || 'Clinical Specialist'}
      </span>
      <span className="mt-0.5 font-mono text-[11px] text-[#123B60]/50">
        {doctor.consultationRoom}
      </span>
    </div>
  );
}
