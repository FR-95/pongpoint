import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';
import { DEFAULT_SETTINGS, INITIAL_MATCH, STORAGE_KEYS } from './constants';
import { DEFAULT_LANGUAGE, TEXTS } from './texts';
const t = TEXTS[DEFAULT_LANGUAGE];
const [firstPlayer, secondPlayer] = INITIAL_MATCH.names;

const button = (name: string) => screen.getByRole('button', { name });

const score = (name: string) => screen.getByRole('status', { name: t.panel.score(name) });

const openSettings = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(button(t.controls.settings));

/** Spielt ein gewonnenes Match vor, indem der Endstand direkt im Speicher liegt. */
const seedWonMatch = () => {
  localStorage.setItem(
    STORAGE_KEYS.settings,
    JSON.stringify({ ...DEFAULT_SETTINGS, setsToWin: 2 }),
  );
  localStorage.setItem(
    STORAGE_KEYS.match,
    JSON.stringify({
      names: ['Anna', 'Bea'],
      points: [0, 0],
      sets: [2, 1],
      firstServer: 0,
      history: [{ points: [10, 5], sets: [1, 1], firstServer: 0 }],
    }),
  );
};

describe('App', () => {
  it('zählt Punkte über die Panels und macht sie rückgängig', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(button(t.panel.pointFor(firstPlayer)));
    await user.click(button(t.panel.pointFor(firstPlayer)));
    expect(score(firstPlayer)).toHaveTextContent('2');

    await user.click(button(t.panel.decrementFor(firstPlayer)));
    expect(score(firstPlayer)).toHaveTextContent('1');

    await user.click(button(t.controls.undo));
    expect(score(firstPlayer)).toHaveTextContent('2');
  });

  it('reagiert auf die Presenter-Standardtasten', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{PageUp}');
    expect(score(firstPlayer)).toHaveTextContent('1');

    await user.keyboard('{PageDown}');
    expect(score(secondPlayer)).toHaveTextContent('1');
  });

  it('bietet den Abzug-Button unabhängig vom Punkt-Button an', () => {
    render(<App />);

    const point = button(t.panel.pointFor(firstPlayer));
    const decrement = button(t.panel.decrementFor(firstPlayer));

    expect(point.contains(decrement)).toBe(false);
  });

  it('startet mit den Defaults, wenn der gespeicherte Spielstand beschädigt ist', () => {
    localStorage.setItem(STORAGE_KEYS.match, JSON.stringify({ history: 'kaputt' }));
    render(<App />);

    expect(score(firstPlayer)).toHaveTextContent('0');
  });

  it('zählt keine Punkte, solange die Einstellungen offen sind', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    await user.keyboard('{PageUp}');

    expect(score(firstPlayer)).toHaveTextContent('0');
  });

  it('schließt die Einstellungen mit Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    expect(screen.getByRole('dialog', { name: t.settings.title })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('bricht das Anlernen mit Escape ab, ohne den Dialog zu schließen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    await user.click(button('ArrowLeft'));
    expect(button(t.settings.pressKey)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(button('ArrowLeft')).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: t.settings.title })).toBeInTheDocument();
  });

  it('schaltet die Oberfläche auf eine andere Sprache um', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    await user.click(button('Deutsch'));

    expect(button(TEXTS.de.settings.close)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: TEXTS.en.settings.close })).not.toBeInTheDocument();
  });

  it('hält die Dokumentsprache am gewählten Wert', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.lang).toBe(DEFAULT_LANGUAGE);

    await openSettings(user);
    await user.click(button('Deutsch'));

    expect(document.documentElement.lang).toBe('de');
  });

  it('weist auf den Matchball hin, sobald ein Punkt zum Sieg fehlt', async () => {
    localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ ...DEFAULT_SETTINGS, setsToWin: 2 }),
    );
    localStorage.setItem(
      STORAGE_KEYS.match,
      JSON.stringify({
        names: ['Anna', 'Bea'],
        points: [9, 5],
        sets: [1, 0],
        firstServer: 0,
        history: [],
      }),
    );
    const user = userEvent.setup();
    render(<App />);

    expect(screen.queryByText(t.panel.matchPoint)).not.toBeInTheDocument();

    await user.click(button(t.panel.pointFor('Anna')));
    expect(screen.getByText(t.panel.matchPoint)).toBeInTheDocument();
  });

  it('zeigt den Satzball, solange das Match noch nicht auf der Kippe steht', () => {
    localStorage.setItem(
      STORAGE_KEYS.match,
      JSON.stringify({
        names: ['Anna', 'Bea'],
        points: [10, 5],
        sets: [0, 0],
        firstServer: 0,
        history: [],
      }),
    );
    render(<App />);

    expect(screen.getByText(t.panel.setPoint)).toBeInTheDocument();
    expect(screen.queryByText(t.panel.matchPoint)).not.toBeInTheDocument();
  });
});

describe('Ergebnis-Overlay', () => {
  it('sperrt die Panels und zeigt den Endstand', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('dialog', { name: t.result.label })).toBeInTheDocument();
    expect(button(t.panel.pointFor('Anna'))).toBeDisabled();
    expect(button(t.panel.decrementFor('Anna'))).toBeDisabled();

    await user.keyboard('{PageUp}');
    expect(score('Anna')).toHaveTextContent('0');
  });

  it('lässt Rückgängig weiterhin zu', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(button(t.controls.undo));

    expect(screen.queryByRole('dialog', { name: t.result.label })).not.toBeInTheDocument();
    expect(button(t.panel.pointFor('Anna'))).toBeEnabled();
  });

  it('setzt bei Revanche die Sätze zurück und behält die Namen', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(button(t.result.rematch));

    expect(screen.queryByRole('dialog', { name: t.result.label })).not.toBeInTheDocument();
    expect(button(t.panel.pointFor('Anna'))).toBeInTheDocument();
  });

  it('setzt bei Neues Spiel auch die Namen zurück', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(button(t.result.newMatch));

    expect(button(t.panel.pointFor(firstPlayer))).toBeInTheDocument();
  });

  it('führt aus dem Overlay in die Einstellungen', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    // Die ControlBar dahinter hat denselben Button; im Browser ist sie durch den Dialog inert.
    const overlay = screen.getByRole('dialog', { name: t.result.label });
    await user.click(within(overlay).getByRole('button', { name: t.controls.settings }));

    expect(screen.getByRole('dialog', { name: t.settings.title })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: t.result.label })).not.toBeInTheDocument();
  });
});
