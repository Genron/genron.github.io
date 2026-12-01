import {ReactNode} from 'react';
import {cvLinkPattern} from './services/professionalCv';
import {CategoryEntry} from './types/types';

export function PortfolioCategory({id, title, children}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <details className="portfolio-section" id={id}>
      <summary><h2>{title}</h2></summary>
      <div className="portfolio-section-content">{children}</div>
    </details>
  );
}

export function PortfolioCvEntries({entries}: {entries: CategoryEntry[]}) {
  return (
    <ul className="portfolio-entries">
      {entries.map(({title, content}) => (
        <li className="portfolio-entry" key={JSON.stringify([title, content.title])}>
          <div className="portfolio-entry-heading">
            <h3>{content.title ?? title}</h3>
            {content.title && <span className="portfolio-entry-meta">{title.replace(' - ', ' – ')}</span>}
          </div>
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
        const link = block.match(cvLinkPattern);
        return <p key={index}>{link ? <a href={link[1]}>{link[2]}</a> : block}</p>;
      })}
    </div>
  );
}
