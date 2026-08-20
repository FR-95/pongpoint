import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';
import { DEFAULT_SETTINGS, STORAGE_KEYS } from './constants';

const score = (name: string) => screen.getByRole('status', { name: `Punktestand ${name}` });

const openSettings = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Einstellungen' }));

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

    await user.click(screen.getByRole('button', { name: 'Punkt für Spieler 1' }));
    await user.click(screen.getByRole('button', { name: 'Punkt für Spieler 1' }));
    expect(score('Spieler 1')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Punkt abziehen für Spieler 1' }));
    expect(score('Spieler 1')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: /rückgängig/i }));
    expect(score('Spieler 1')).toHaveTextContent('2');
  });

  it('reagiert auf die Presenter-Standardtasten', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{PageUp}');
    expect(score('Spieler 1')).toHaveTextContent('1');

    await user.keyboard('{PageDown}');
    expect(score('Spieler 2')).toHaveTextContent('1');
  });

  it('bietet den Abzug-Button unabhängig vom Punkt-Button an', () => {
    render(<App />);

    const point = screen.getByRole('button', { name: 'Punkt für Spieler 1' });
    const decrement = screen.getByRole('button', { name: 'Punkt abziehen für Spieler 1' });

    expect(point.contains(decrement)).toBe(false);
  });

  it('startet mit den Defaults, wenn der gespeicherte Spielstand beschädigt ist', () => {
    localStorage.setItem(STORAGE_KEYS.match, JSON.stringify({ history: 'kaputt' }));
    render(<App />);

    expect(score('Spieler 1')).toHaveTextContent('0');
  });

  it('zählt keine Punkte, solange die Einstellungen offen sind', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    await user.keyboard('{PageUp}');

    expect(score('Spieler 1')).toHaveTextContent('0');
  });

  it('schließt die Einstellungen mit Escape', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    expect(screen.getByRole('dialog', { name: 'Einstellungen' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('bricht das Anlernen mit Escape ab, ohne den Dialog zu schließen', async () => {
    const user = userEvent.setup();
    render(<App />);

    await openSettings(user);
    await user.click(screen.getByRole('button', { name: 'ArrowLeft' }));
    expect(screen.getByRole('button', { name: 'Taste drücken …' })).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'ArrowLeft' })).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Einstellungen' })).toBeInTheDocument();
  });
});

describe('Ergebnis-Overlay', () => {
  it('sperrt die Panels und zeigt den Endstand', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole('dialog', { name: 'Endstand' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Punkt für Anna' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Punkt abziehen für Anna' })).toBeDisabled();

    await user.keyboard('{PageUp}');
    expect(score('Anna')).toHaveTextContent('0');
  });

  it('l\u00e4sst Rückgängig weiterhin zu', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /rückgängig/i }));

    expect(screen.queryByRole('dialog', { name: 'Endstand' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Punkt für Anna' })).toBeEnabled();
  });

  it('setzt bei Revanche die Sätze zurück und behält die Namen', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Revanche' }));

    expect(screen.queryByRole('dialog', { name: 'Endstand' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Punkt für Anna' })).toBeInTheDocument();
  });

  it('setzt bei Neues Spiel auch die Namen zurück', async () => {
    seedWonMatch();
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));

    expect(screen.getByRole('button', { name: 'Punkt für Spieler 1' })).toBeInTheDocument();
  });
});
