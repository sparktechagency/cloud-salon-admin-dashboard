interface ApiErrorShape {
  status?: number | string;
  data?: {
    message?: string;
    errorMessages?: Array<{ path?: string | number; message?: string }>;
  };
}

/** Turns an RTK Query error into the text the backend sent, or the fallback. */
export function getApiErrorMessage(err: unknown, fallback: string): string {
  const error = err as ApiErrorShape | undefined;
  if (error?.status === "FETCH_ERROR") {
    return "Could not reach the server. Please check your connection and try again.";
  }

  const message = error?.data?.message?.trim();
  const details = [
    ...new Set(
      (error?.data?.errorMessages || [])
        .map((item) => item?.message?.trim())
        .filter((text): text is string => Boolean(text))
    ),
  ].join(", ");

  if (message && details && !message.includes(details)) return `${message}: ${details}`;
  return message || details || fallback;
}
