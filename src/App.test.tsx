import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test.each([
  ['', 'en', 'Application dossier (ZIP)', 'CV English (PDF)', 'Career History', 'Selected Training'],
  ['?l=de', 'de', 'Bewerbungsdossier (ZIP)', 'CV Deutsch (PDF)', 'Beruflicher Werdegang', 'Ausgewählte Weiterbildungen'],
])('shows only the dossier and active-language CV at /%s', (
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
  expect(dossier).toBeDisabled();
  expect(cv).toHaveAccessibleName(cvLabel);
  expect(cv).toBeDisabled();
});
