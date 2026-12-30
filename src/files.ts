/** Files in and out of the app: the phone's own file picker and share menu. */
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { UserError } from "./data/db";

const MAX_BYTES = 5 * 1024 * 1024;

/** Lets the person pick a file and gives its text. Null when they change their mind. */
export async function pickText(): Promise<string | null> {
  if (Platform.OS === "web") return pickInBrowser();
  const { result: file, canceled } = await File.pickFileAsync();
  if (canceled) return null;
  if (file.size > MAX_BYTES) throw new UserError("That file is too large to be a backup.");
  // On Android this is the person's own file, not a copy: only ever read it, never delete it.
  return file.text();
}

/** Writes a file and opens the share menu: save it to Files or Drive, or send it. */
export async function shareText(name: string, text: string) {
  if (Platform.OS === "web") return downloadInBrowser(name, text);
  if (!(await Sharing.isAvailableAsync())) throw new UserError("This device can't share files.");
  const file = new File(Paths.cache, name);
  if (file.exists) file.delete();
  file.create();
  await file.write(text);
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", dialogTitle: name });
}

// The browser preview has no phone file system.
async function pickInBrowser() {
  const input = document.createElement("input");
  input.type = "file";
  const file = await new Promise<Blob | null>((done) => {
    input.onchange = () => done(input.files?.[0] ?? null);
    input.oncancel = () => done(null);
    input.click();
  });
  return file ? file.text() : null;
}
function downloadInBrowser(name: string, text: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  link.download = name;
  link.click();
}
