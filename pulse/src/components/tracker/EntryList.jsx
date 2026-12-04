import { Inbox, Trash2 } from 'lucide-react'

export default function EntryList({ title, caption, entries, onDelete, renderEntry, emptyText }) {
  return (
    <section className="tracker-card tracker-card--list" aria-label={title}>
      <div className="tracker-card__head">
        <div>
          <span className="eyebrow">Recent entries</span>
          <h2>{title}</h2>
          <p>{caption}</p>
        </div>
        <span className="tracker-count">{entries.length}</span>
      </div>

      {entries.length === 0 ? (
        <div className="tracker-empty">
          <Inbox size={24} aria-hidden="true" />
          <strong>Nothing logged yet</strong>
          <span>{emptyText}</span>
        </div>
      ) : (
        <ul className="tracker-entries">
          {entries.map((entry) => (
            <li className="tracker-entry" key={entry.id}>
              <div className="tracker-entry__body">{renderEntry(entry)}</div>
              <button
                type="button"
                className="tracker-entry__delete"
                onClick={() => onDelete(entry.id)}
                aria-label={`Delete entry from ${entry.dateLabel || 'your history'}`}
              >
                <Trash2 size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
