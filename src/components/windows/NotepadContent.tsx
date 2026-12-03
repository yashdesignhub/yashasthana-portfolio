import { READ_ME_PARAGRAPHS } from '../../data/portfolioData';

export function NotepadContent() {
  return (
    <div className="win-notepad">
      <div className="win-notepad__paper">
        {READ_ME_PARAGRAPHS.map((paragraph, idx) => (
          <p key={idx} className="win-notepad__paragraph">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}
