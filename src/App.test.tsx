import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';
import { STORAGE_KEYS } from './constants';

const score = (name: string) => screen.getByRole('status', { name: `Punktestand ${name}` });

const openSettings = async (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Einstellungen' }));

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
