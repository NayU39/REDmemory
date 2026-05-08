import { MockNote } from '../data/mock-data';

interface NoteCardProps {
  note: MockNote;
}

function formatCount(value: number) {
  if (value >= 10000) {
    return `${(value / 10000).toFixed(1)}w`;
  }

  return `${value}`;
}

export function NoteCard({ note }: NoteCardProps) {
  return (
    <article className="note-card">
      <div
        className="note-card__cover"
        style={{ background: note.coverGradient, aspectRatio: `${note.aspectRatio}` }}
      >
        <div className="note-card__cover-badge">{note.tags[0]}</div>
      </div>

      <div className="note-card__body">
        <h3>{note.title}</h3>
        <div className="note-card__author-row">
          <div className="note-card__author">
            <span
              className="note-card__avatar"
              style={{ backgroundColor: note.authorAvatarColor }}
              aria-hidden="true"
            />
            <span>{note.author}</span>
          </div>
          <div className="note-card__stats">
            <span>赞 {formatCount(note.likedCount)}</span>
            <span>藏 {formatCount(note.commentCount)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}
