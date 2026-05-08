import { MockCollection, mockNotes } from '../data/mock-data';

interface CollectionCardProps {
  collection: MockCollection;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const coverNotes = collection.coverNoteIds
    .map((noteId) => mockNotes.find((note) => note.id === noteId))
    .filter(Boolean)
    .slice(0, 3);

  return (
    <article className="collection-card">
      <div className="collection-card__covers" aria-hidden="true">
        {coverNotes.map((note, index) => (
          <div
            key={note!.id}
            className={`collection-card__cover collection-card__cover--${index + 1}`}
            style={{ background: note!.coverGradient }}
          />
        ))}
      </div>
      <div className="collection-card__body">
        <div>
          <h3>{collection.name}</h3>
          <p>{collection.description}</p>
        </div>
        <div className="collection-card__meta">
          <span>{collection.count} 篇</span>
          <span>{collection.updatedAt.split('-').join('.')}</span>
        </div>
      </div>
    </article>
  );
}
