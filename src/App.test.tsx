import React from 'react';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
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
  expect(screen.getByRole('heading', {level: 2, name: careerTitle})).toBeInTheDocument();
  expect(screen.getByRole('heading', {level: 2, name: trainingTitle})).toBeInTheDocument();
  const footer = within(screen.getByRole('contentinfo'));
  expect(footer.getByRole('link', {name: 'LinkedIn'}))
    .toHaveAttribute('href', 'https://www.linkedin.com/in/marco-sanfratello-1b7257147');
  expect(footer.getByRole('link', {name: 'GitHub'}))
    .toHaveAttribute('href', 'https://github.com/Genron');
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
  await waitFor(() => expect(dossier).toBeEnabled());
  fireEvent.click(dossier);
  expect(downloadDossier).toHaveBeenLastCalledWith();
  await waitFor(() => expect(dossier).toHaveAccessibleName(dossierLabel));
});

test.each([
  ['de', 'Vollständiger Lebenslauf', 'Kurzprofil', 'Beruflicher Werdegang', 'Ausbildung',
    'Fähigkeiten', 'Weiterbildungen und Zertifikate', 'Vorträge', 'Projekte', 'Sprachen'],
  ['en', 'Full curriculum vitae', 'Profile', 'Career History', 'Education',
    'Skills', 'Further Education and Certifications', 'Presentations', 'Projects', 'Languages'],
])('discloses the full CV in %s', (language, title, ...sections) => {
  window.history.replaceState(null, '', `/?l=${language}`);
  render(<App />);

  const summary = screen.getByText(title).closest('summary')!;
  const details = summary.closest('details')!;
  expect(details).not.toHaveAttribute('open');
  fireEvent.click(summary);
  expect(details).toHaveAttribute('open');
  expect(within(details).getAllByRole('heading', {level: 3}).map(heading => heading.textContent))
    .toEqual(sections);
  expect(within(details).getAllByRole('link', {name: 'WorkbenchFX'})[0])
    .toHaveAttribute('href', 'https://github.com/dlsc-software-consulting-gmbh/WorkbenchFX');
  fireEvent.click(summary);
  expect(details).not.toHaveAttribute('open');
});

test.each([
  ['CV English (PDF)', 'Application dossier (ZIP)', downloadCV, downloadDossier],
  ['Application dossier (ZIP)', 'CV English (PDF)', downloadDossier, downloadCV],
] as const)('blocks repeated %s downloads during preparation and cooldown', async (
  label, otherLabel, download, otherDownload,
) => {
  jest.useFakeTimers();
  try {
    window.history.replaceState(null, '', '/');
    const generate = jest.mocked(download);
    generate.mockClear();
    jest.mocked(otherDownload).mockClear();
    let finish!: () => void;
    generate.mockReturnValueOnce(new Promise<void>(resolve => { finish = resolve; }));
    render(<App />);
    const button = screen.getByRole('button', {name: label});
    const otherButton = screen.getByRole('button', {name: otherLabel});

    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(otherButton);
    });
    expect(generate).toHaveBeenCalledTimes(1);
    expect(otherDownload).not.toHaveBeenCalled();
    expect(button).toBeDisabled();
    expect(otherButton).toBeDisabled();

    await act(async () => { finish(); });
    expect(button).toHaveAccessibleName(label);
    expect(otherButton).toBeEnabled();
    act(() => { jest.advanceTimersByTime(499); });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(generate).toHaveBeenCalledTimes(1);

    act(() => { jest.advanceTimersByTime(1); });
    expect(button).toBeEnabled();
    await act(async () => { fireEvent.click(button); });
    expect(generate).toHaveBeenCalledTimes(2);
  } finally {
    jest.useRealTimers();
  }
});

test('allows an immediate retry after a failed download', async () => {
  window.history.replaceState(null, '', '/');
  const generate = jest.mocked(downloadDossier);
  generate.mockClear();
  generate.mockRejectedValueOnce(new Error('Download failed'));
  render(<App />);
  const button = screen.getByRole('button', {name: 'Application dossier (ZIP)'});

  await act(async () => { fireEvent.click(button); });
  expect(screen.getByRole('alert')).toHaveTextContent('Please try again.');
  expect(button).toBeEnabled();

  await act(async () => { fireEvent.click(button); });
  expect(generate).toHaveBeenCalledTimes(2);
  expect(screen.queryByRole('alert')).not.toBeInTheDocument();
});
