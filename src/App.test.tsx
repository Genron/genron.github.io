import React from 'react';
import {fireEvent, render, screen, waitFor} from '@testing-library/react';
import App from './App';
import {downloadDossier} from './services/dossier';
import {downloadCV} from './services/utis';

jest.mock('./services/dossier', () => ({
  downloadDossier: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('./services/utis', () => ({
  downloadCV: jest.fn().mockResolvedValue(undefined),
}));

test.each([
  ['', 'en', 'Application dossier (ZIP)', 'CV English (PDF)', 'Career History', 'Selected Training'],
  ['?l=de', 'de', 'Bewerbungsdossier (ZIP)', 'CV Deutsch (PDF)', 'Beruflicher Werdegang', 'Ausgewählte Weiterbildungen'],
])('offers the active-language CV and bilingual dossier downloads at /%s', async (
  query, language, dossierLabel, cvLabel, careerTitle, trainingTitle,
) => {
  window.history.replaceState(null, '', `/${query}`);
  render(<App />);

  expect(document.documentElement).toHaveAttribute('lang', language);
  expect(screen.getByRole('heading', {level: 1})).toHaveTextContent('Marco Sanfratello');
  expect(screen.getByRole('heading', {name: careerTitle})).toBeInTheDocument();
  expect(screen.getByRole('heading', {name: trainingTitle})).toBeInTheDocument();
  expect(screen.getByRole('link', {name: language === 'de' ? 'English' : 'Deutsch'}))
    .toHaveAttribute('href', language === 'de' ? '?l=en' : '?l=de');

  const [dossier, cv] = screen.getAllByRole('button');
  expect(screen.getAllByRole('button')).toHaveLength(2);
  expect(dossier).toHaveAccessibleName(dossierLabel);
  expect(dossier).toHaveClass('portfolio-download-primary');
  expect(dossier).toBeEnabled();
  expect(cv).toHaveAccessibleName(cvLabel);
  expect(cv).toBeEnabled();
  fireEvent.click(cv);
  expect(downloadCV).toHaveBeenLastCalledWith(
    expect.objectContaining({
      categories: expect.arrayContaining([expect.objectContaining({title: careerTitle})]),
    }),
    expect.any(String),
    language,
  );
  await waitFor(() => expect(cv).toBeEnabled());
  fireEvent.click(dossier);
  expect(downloadDossier).toHaveBeenLastCalledWith();
  await waitFor(() => expect(dossier).toBeEnabled());
});
