import React from 'react';

export default function GlassInput({
  label,
  icon: Icon,
  type = 'text',
  value,
  onChange,
  placeholder,
  required = false,
  error,
  disabled = false,
  autoComplete,
}) {
  return (
    <div className="flex flex-col gap-1.5 text-left w-full">
      {label && (
        <label className="text-xs font-semibold tracking-wide text-slate-300 font-sans flex items-center justify-between">
          <span>{label}</span>
          {required && <span className="text-sky-400 font-normal">*required</span>}
        </label>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <div className="absolute left-3.5 pointer-events-none text-slate-400">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          autoComplete={autoComplete}
          className={`w-full py-2.5 px-3.5 ${
            Icon ? 'pl-10' : ''
          } glass-input text-sm font-sans placeholder:text-slate-500 disabled:opacity-50 transition-all duration-200 ${
            error ? 'border-red-400/80 focus:border-red-400 focus:ring-1 focus:ring-red-400/30' : ''
          }`}
        />
      </div>
      {error && <span className="text-[11px] text-red-400 pl-1">{error}</span>}
    </div>
  );
}
