import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import App from './App';

const score = (label: string) =>
  screen.getByRole('button', { name: label }).querySelector('[aria-live]');

describe('App', () => {
  it('zählt Punkte über die Panels und macht sie rückgängig', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Punkt für Spieler 1' }));
    await user.click(screen.getByRole('button', { name: 'Punkt für Spieler 1' }));
    expect(score('Punkt für Spieler 1')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: 'Punkt abziehen für Spieler 1' }));
    expect(score('Punkt für Spieler 1')).toHaveTextContent('1');

    await user.click(screen.getByRole('button', { name: /rückgängig/i }));
    expect(score('Punkt für Spieler 1')).toHaveTextContent('2');
  });

  it('reagiert auf die Presenter-Standardtasten', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.keyboard('{PageUp}');
    expect(score('Punkt für Spieler 1')).toHaveTextContent('1');

    await user.keyboard('{PageDown}');
    expect(score('Punkt für Spieler 2')).toHaveTextContent('1');
  });
});
