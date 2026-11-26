import { File, Paths } from "expo-file-system";

// Audio kept in the app's cache folder, so a voice preview is generated once per phone, not on every tap.
// The OS may clear the cache when storage is low; the file is then generated or downloaded again.
// Most files are MP3s; a cloned voice's recorded sample keeps its own extension (usually m4a).
export function cachedAudio(name: string, extension = "mp3") {
  const file = new File(Paths.cache, `${name}.${extension}`);
  return file.exists ? file.uri : null;
}

export async function saveAudio(name: string, audio: ArrayBuffer, extension = "mp3") {
  const file = new File(Paths.cache, `${name}.${extension}`);
  file.create({ overwrite: true });
  await file.write(new Uint8Array(audio));
  return file.uri;
}

// Downloads a stored file into the cache (for playing or sharing a clip made on another phone)
export async function downloadAudio(name: string, url: string, extension = "mp3") {
  const file = new File(Paths.cache, `${name}.${extension}`);
  if (!file.exists) await File.downloadFileAsync(url, file);
  return file.uri;
}

export function deleteCachedAudio(name: string, extension = "mp3") {
  const file = new File(Paths.cache, `${name}.${extension}`);
  if (file.exists) file.delete();
}
