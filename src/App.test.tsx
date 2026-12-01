import React from 'react';
import {act, fireEvent, render, screen, waitFor, within} from '@testing-library/react';
import App from './App';
import cvDe from './data/cv_de.json';
import cvEn from './data/cv_en.json';
import {downloadDossier} from './services/dossier';
import {downloadCV} from './services/utis';
import {CategoryEntry} from './types/types';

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
  const footer = within(screen.getByRole('contentinfo'));
  expect(footer.getByRole('link', {name: 'LinkedIn'}))
    .toHaveAttribute('href', 'https://www.linkedin.com/in/marco-sanfratello-1b7257147');
  expect(footer.getByRole('link', {name: 'GitHub'}))
    .toHaveAttribute('href', 'https://github.com/Genron');
  expect(screen.getByRole('link', {name: language === 'de' ? 'English' : 'Deutsch'}))
    .toHaveAttribute('href', language === 'de' ? '?l=en' : '?l=de');

  const downloadButtons = within(screen.getByRole('group', {name: 'Downloads'}));
  expect(downloadButtons.getAllByRole('button')).toHaveLength(2);
  const dossier = downloadButtons.getByRole('button', {name: dossierLabel});
  const cv = downloadButtons.getByRole('button', {name: cvLabel});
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
  ['de', cvDe, 'Fähigkeiten'],
  ['en', cvEn, 'Skills'],
] as const)('shows the original selection and expands each category independently in %s', (
  language, cv, skillsTitle,
) => {
  window.history.replaceState(null, '', `/?l=${language}`);
  render(<App />);

  const section = (id: string) => within(document.getElementById(id)!);
  const projects = section('projects');
  const projectsToggle = projects.getByRole('button');
  const projectEntries: CategoryEntry[] =
    cv.categories.find(category => category.portfolioSection === 'projects')!.entries;
  const projectPreviews = projectEntries.flatMap(({content}) => content.portfolio ? [content.portfolio.title] : []);
  expect(projects.getAllByRole('heading', {level: 3}).map(heading => heading.textContent)).toEqual(projectPreviews);
  expect(projectsToggle).toHaveAttribute('aria-expanded', 'false');

  fireEvent.click(projectsToggle);
  expect(projectsToggle).toHaveAttribute('aria-expanded', 'true');
  expect(projects.getAllByRole('heading', {level: 3}).map(heading => heading.textContent)).toEqual(
    projectEntries.map(entry => entry.content.title ?? entry.title),
  );
  expect(projects.getAllByRole('link', {name: 'WorkbenchFX'})[0]).toHaveAttribute('href', expect.stringContaining('https://'));

  const expertise = section('expertise');
  const skills = cv.categories.find(category => category.title === skillsTitle)!.entries;
  expect(expertise.getAllByRole('definition')).toHaveLength(2);
  const expertiseToggle = expertise.getByRole('button');
  fireEvent.click(expertiseToggle);
  expect(expertise.getAllByRole('heading', {level: 3})).toHaveLength(skills.length);

  for (const id of ['career', 'learning']) {
    const category = section(id);
    const count = cv.categories.find(entry => entry.portfolioSection === id)!.entries.length;
    fireEvent.click(category.getByRole('button'));
    expect(category.getAllByRole('heading', {level: 3})).toHaveLength(count);
  }

  fireEvent.click(projectsToggle);
  expect(projectsToggle).toHaveAttribute('aria-expanded', 'false');
  expect(projects.getAllByRole('heading', {level: 3}).map(heading => heading.textContent)).toEqual(projectPreviews);
  expect(expertiseToggle).toHaveAttribute('aria-expanded', 'true');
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
