import {ReactNode, useState} from 'react';
import {CategoryEntry} from './types/types';

export function PortfolioCategory({id, title, preview, labels, children}: {
  id: string;
  title: string;
  preview: ReactNode;
  labels: {expand: string; collapse: string};
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const headingId = `${id}-heading`;
  const contentId = `${id}-content`;
  const toggleId = `${id}-toggle`;

  return (
    <section className="portfolio-section" id={id} aria-labelledby={headingId}>
      <div className="portfolio-section-heading">
        <h2 id={headingId}>{title}</h2>
        {children && (
          <button id={toggleId} className="portfolio-section-toggle" type="button"
                  aria-labelledby={`${toggleId} ${headingId}`}
                  aria-expanded={expanded} aria-controls={contentId}
                  onClick={() => setExpanded(current => !current)}>
            {expanded ? labels.collapse : labels.expand}
          </button>
        )}
      </div>
      <div id={contentId}>{expanded ? children : preview}</div>
    </section>
  );
}

export function PortfolioCvEntries({entries}: {entries: CategoryEntry[]}) {
  return (
    <ul className="portfolio-entries">
      {entries.map(({title, content}) => (
        <li className="portfolio-entry" key={JSON.stringify([title, content.title])}>
          <h3>{content.title ?? title}</h3>
          {content.title && <span className="portfolio-entry-meta">{title.replace(' - ', ' – ')}</span>}
          <CvEntryContent lines={content.__html}/>
        </li>
      ))}
    </ul>
  );
}

function CvEntryContent({lines}: {lines: string[]}) {
  const blocks: (string | string[])[] = [];
  for (const line of lines) {
    if (!line.trim()) continue;
    if (line.startsWith('- ')) {
      const previous = blocks[blocks.length - 1];
      if (Array.isArray(previous)) {
        previous.push(line.slice(2));
      } else {
        blocks.push([line.slice(2)]);
      }
    } else {
      blocks.push(line);
    }
  }

  return (
    <div className="portfolio-entry-content">
      {blocks.map((block, index) => {
        if (Array.isArray(block)) {
          return <ul key={index}>{block.map((item, itemIndex) => <li key={itemIndex}>{item}</li>)}</ul>;
        }
        const link = block.match(/^<a href='(https?:\/\/[^']+)'>(.+)<\/a>$/);
        return <p key={index}>{link ? <a href={link[1]}>{link[2]}</a> : block}</p>;
      })}
    </div>
  );
}
