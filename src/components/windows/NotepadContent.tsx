import { READ_ME_PARAGRAPHS } from '../../data/portfolioData';

interface NotepadContentProps {
  wordWrap?: boolean;
  monospace?: boolean;
}

export function NotepadContent({
  wordWrap = true,
  monospace = false,
}: NotepadContentProps) {
  return (
    <div className="win-notepad">
      <div
        className={`win-notepad__paper ${
          monospace ? 'win-notepad__paper--mono' : ''
        } ${wordWrap ? '' : 'win-notepad__paper--nowrap'}`}
      >
        {READ_ME_PARAGRAPHS.map((paragraph, idx) => (
          <p key={idx} className="win-notepad__paragraph">
            {paragraph}
          </p>
        ))}
      </div>
    </div>
  );
}
