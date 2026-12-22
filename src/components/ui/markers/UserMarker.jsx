function UserMarker({ heading = 0, isManual = false, variant = "default" }) {
  if (variant === "desktop") {
    return (
      <div className="relative flex flex-col items-center justify-center select-none pointer-events-none">
        {/* User Heading Radial Arc if available */}
        {heading !== undefined && heading !== 0 && (
          <div
            className="absolute -top-6 size-20 pointer-events-none bg-[radial-gradient(circle,color-mix(in_srgb,var(--color-secondary)_40%,transparent)_0%,transparent_70%)]"
          />
        )}
        {/* Orange center dot with soft orange ring */}
        <div className="relative size-6 rounded-circle bg-secondary border-[6px] border-secondary-100 shadow-card flex items-center justify-center" />
        {/* Tooltip 'شما اینجا هستید' */}
        <div className="mt-1 bg-surface border border-secondary text-secondary px-2.5 py-1 rounded-md shadow-card whitespace-nowrap">
          <span className="text-small font-semibold">شما اینجا هستید</span>
        </div>
      </div>
    );
  }

  // Default (Mobile) Behavior - Frozen and Unchanged
  if (isManual) {
    return (
      <div className="flex flex-col-reverse items-center justify-end">
        <div className="z-0 -mt-1 h-2.5 w-1 bg-primary" />
        <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-[14px] border-3 border-primary bg-white shadow-md">
          <span className="text-center text-[10px] font-medium leading-tight text-primary">
            موقعیت شما
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-5 h-5 flex items-center justify-center">
      <div
        className="user-marker-shadow absolute inset-0 z-9 pointer-events-none"
        style={{ transform: `rotate(${heading}deg)` }}
      />
      <div
        className="relative z-10 h-5 w-5 rounded-full border-[3px] border-white bg-primary [box-shadow:0_4px_6px_rgba(0,0,0,0.3)]"
      />
    </div>
  );
}

export default UserMarker;
