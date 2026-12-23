const spinnerSizeClasses = {
  12: "size-3",
  16: "size-4",
  18: "size-4.5",
  20: "size-5",
  28: "size-7",
};

function SpinnerLoading({ className = "", size = 16 }) {
  const sizeClassName = spinnerSizeClasses[size] || "size-4";

  return (
    <div
      className={`border-2 border-t-transparent rounded-full animate-spin ${sizeClassName} ${className}`}
    />
  );
}

export default SpinnerLoading;
