import { File, Paths } from "expo-file-system";

// MP3s kept in the app's cache folder, so a voice preview is generated once per phone, not on every tap.
// The OS may clear the cache when storage is low; the preview is then generated again.
export function cachedAudio(name: string) {
  const file = new File(Paths.cache, `${name}.mp3`);
  return file.exists ? file.uri : null;
}

export async function saveAudio(name: string, audio: ArrayBuffer) {
  const file = new File(Paths.cache, `${name}.mp3`);
  file.create({ overwrite: true });
  await file.write(new Uint8Array(audio));
  return file.uri;
}

// Downloads a stored MP3 into the cache (for playing or sharing a clip made on another phone)
export async function downloadAudio(name: string, url: string) {
  const file = new File(Paths.cache, `${name}.mp3`);
  if (!file.exists) await File.downloadFileAsync(url, file);
  return file.uri;
}

export function deleteCachedAudio(name: string) {
  const file = new File(Paths.cache, `${name}.mp3`);
  if (file.exists) file.delete();
}
