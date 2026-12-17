export function serializeActionError(error) {
  const candidate = error?.response?.data?.message || error?.message;
  const message =
    typeof candidate === "string" && candidate.trim() ? candidate : "درخواست ناموفق بود";
  const status = error?.response?.status;

  return Number.isInteger(status) ? { message, status } : { message };
}

export function logActionError(action, error) {
  if (process.env.NODE_ENV === "development") {
    console.error(`Error in ${action}:`, {
      status: error?.response?.status,
      code: error?.code,
    });
  }
}
