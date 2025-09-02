/**
 * Adds query parameters to a given URL.
 * @param url - The base URL
 * @param params - An object where keys are param names and values are param values
 * @returns The URL with query parameters appended
 */
export const appendQueryParams = (url: string, params: Record<string, string | number | boolean>) => {
  const urlObj = new URL(url);

  Object.entries(params).forEach(([key, value]) => {
    urlObj.searchParams.append(key, String(value));
  });

  return urlObj.toString();
}

export const getRobohashPictureUrl = (id: string) => {
  return `https://robohash.org/${id}?set=set2`;
}