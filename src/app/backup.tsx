/** Save all readings to a file, bring them back, or delete them all. */
import { useState } from "react";
import { FlaskConical, Save, Trash2, Undo2, Upload } from "@/components/icons";
import { Button, Card, confirm, Problem, Screen, Txt } from "@/components/ui";
import { formatDate, localISO } from "@/core/dates";
import { backupSaved, canUndoRestore, exportBackup, lastBackup, parseBackup, restoreBackup, undoRestore } from "@/data/backup";
import { testReadings } from "@/data/testReadings";
import { getDb } from "@/data/phoneDb";
import { listReadings } from "@/data/readings";
import { pickText, shareText } from "@/files";
import { change, errorText, useData } from "@/store";

const count = (n: number) => `${n} ${n === 1 ? "reading" : "readings"}`;

export default function BackupScreen() {
  const readings = useData(listReadings);
  const saved = useData(lastBackup);
  const undo = useData(canUndoRestore);
  const [said, setSaid] = useState<{ at: "save" | "restore"; problem?: string; done?: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (at: "save" | "restore", work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setSaid(null);
    try {
      await work();
    } catch (e) {
      setSaid({ at, problem: errorText(e) });
    } finally {
      setBusy(false);
    }
  };
  const finish = (problem: string, done: string) => setSaid(problem ? { at: "restore", problem } : { at: "restore", done });

  const save = () => run("save", async () => {
    const now = new Date();
    await shareText(`electricity-backup-${localISO(now)}.json`, exportBackup(getDb(), now));
    change((db) => backupSaved(db, localISO(now)));
  });
  const restore = () => run("restore", async () => {
    const text = await pickText();
    if (text === null) return;
    const file = parseBackup(text);
    confirm(`Replace with ${count(file.length)}?`, `The ${count(readings.length)} you have now will be replaced. You can undo this.`, "Replace", () =>
      finish(change((db) => restoreBackup(db, file, new Date())), `Restored ${count(file.length)}.`));
  });

  const fill = () => confirm("Replace with test data?", `The ${count(readings.length)} you have now will be deleted and made-up ones added. You can undo this.`, "Replace", () =>
    finish(change((db) => restoreBackup(db, testReadings(localISO(new Date())), new Date())), "Filled with 3 years of test data."));

  const removeAll = () => confirm("Delete all readings?", `The ${count(readings.length)} on this phone will be deleted. You can bring them back until you replace or delete readings here again.`, "Delete", () =>
    finish(change((db) => restoreBackup(db, [], new Date())), "All readings are deleted."));

  return (
    <Screen>
      <Card title="Save a backup" note="Your readings are only on this phone. Keep the file somewhere else, such as Drive or a chat with yourself.">
        <Txt color="mutedText">{saved ? `Last backup made on ${formatDate(saved)}.` : "You have not made a backup yet."}</Txt>
        <Problem text={said?.at === "save" ? said.problem ?? "" : ""} />
        {readings.length ? <Button title="Save a backup" icon={Save} onPress={() => void save()} /> : <Txt>Add a reading first.</Txt>}
      </Card>
      <Card title="Restore a backup" note="Replaces all readings on this phone with those in the file.">
        <Problem text={said?.at === "restore" ? said.problem ?? "" : ""} />
        {said?.at === "restore" && said.done ? <Txt bold color="good">{said.done}</Txt> : null}
        <Button variant="secondary" title="Choose a file" icon={Upload} onPress={() => void restore()} />
        {undo ? (
          <Button
            variant="secondary" title="Bring back earlier readings" icon={Undo2}
            onPress={() => confirm("Bring back earlier readings?", "Your readings go back to how they were before you last replaced or deleted them. What you added since is lost.", "Bring back", () => finish(change(undoRestore), "Your readings are back as they were."))}
          />
        ) : null}
      </Card>
      {readings.length ? (
        <Card title="Delete everything" note="Deletes all readings on this phone. Backup files you saved elsewhere stay.">
          <Button variant="destructive" title="Delete all readings" icon={Trash2} onPress={removeAll} />
        </Card>
      ) : null}
      {__DEV__ ? (
        <Card title="Test data" note="Only here while the app runs from the computer. Never in the installed app.">
          <Button variant="secondary" title="Fill with 3 years of test data" icon={FlaskConical} onPress={fill} />
        </Card>
      ) : null}
    </Screen>
  );
}
