import { MockNote } from '../data/mock-data';
import { NoteCard } from './NoteCard';

interface MasonryGridProps {
  notes: MockNote[];
}

export function MasonryGrid({ notes }: MasonryGridProps) {
  return (
    <div className="masonry-grid">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} />
      ))}
    </div>
  );
}
