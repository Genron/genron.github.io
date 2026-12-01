import {getCvLineLink, getFullCv} from './data/fullCv';
import {LanguageCode} from './services/language';
import {CV} from './types/types';
import './FullCvDisclosure.css';

interface Props {
  cv: CV;
  language: LanguageCode;
}

export function FullCvDisclosure({cv, language}: Props) {
  const {copy, categories, introduction, languages} = getFullCv(cv, language);

  return (
    <details className="portfolio-section full-cv">
      <summary><h2>{copy.title}</h2></summary>
      <div className="full-cv-content">
        <section>
          <h3>{copy.profile}</h3>
          <p>{introduction}</p>
        </section>
        {categories.filter(category => category.entries.length > 0).map(category => (
          <section key={category.title}>
            <h3>{category.title}</h3>
            {category.entries.map(({title, content}) => (
              <div className="full-cv-entry" key={JSON.stringify([title, content.title])}>
                <h4>{content.title ?? title}</h4>
                {content.title && <p className="portfolio-entry-meta">{title}</p>}
                <FullCvEntryContent lines={content.__html}/>
              </div>
            ))}
          </section>
        ))}
        {languages.length > 0 && (
          <section>
            <h3>{copy.languages}</h3>
            <ul>
              {languages.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
        )}
      </div>
    </details>
  );
}

function FullCvEntryContent({lines}: {lines: string[]}) {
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

  return <>{blocks.map((block, index) => {
    if (Array.isArray(block)) {
      return <ul key={index}>{block.map((item, position) => <li key={position}>{item}</li>)}</ul>;
    }
    const link = getCvLineLink(block);
    return <p key={index}>{link ? <a href={link.href}>{link.label}</a> : block}</p>;
  })}</>;
}
