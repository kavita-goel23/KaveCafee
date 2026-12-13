import { list, myLikes, toggleLike, update, useDb } from "../services/db";
import { useShareCard, useUi } from "./ui";

export default function NoteCard({ note: initial, tilt = 0 }) {
  useDb();
  const note = list("notes").find((n) => n.id === initial.id) || initial;
  const share = useShareCard();
  const { toast } = useUi();
  const liked = myLikes().includes(note.id);
  return (
    <article className="note" style={{ "--tilt": tilt + "deg" }}>
      <div className="row between"><span className="pill">{note.category}</span>{note.sample && <span className="mute">Sample note</span>}</div>
      <p className="msg">{note.text}</p>
      <div className="row">
        <button className={"btn sm " + (liked ? "" : "ghost")} onClick={() => toggleLike(note.id)}>♥ {note.likes}</button>
        {note.share && <button className="btn sm ghost" onClick={() => share({ title: "From the Little Feelings Wall", text: note.text, foot: "#TheLittleFeelingsWall" }, "kave-story")}>Share</button>}
        <button className="link" onClick={() => { update("notes", note.id, { reports: note.reports + 1 }); toast("Reported. We will take a look."); }}>Report</button>
      </div>
    </article>
  );
}
