import { serverURL } from "../App";

export const getMediaUrl = (source, version) => {
  if (!source) {
    return "";
  }

  const normalizedSource =
    source.startsWith("http://") ||
    source.startsWith("https://") ||
    source.startsWith("blob:") ||
    source.startsWith("data:")
      ? source
      : source.startsWith("/")
        ? `${serverURL}${source}`
        : `${serverURL}/${source}`;

  if (!version || normalizedSource.startsWith("blob:") || normalizedSource.startsWith("data:")) {
    return normalizedSource;
  }

  const separator = normalizedSource.includes("?") ? "&" : "?";
  return `${normalizedSource}${separator}v=${encodeURIComponent(version)}`;
};
