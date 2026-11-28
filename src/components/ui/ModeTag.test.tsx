import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ModeTag } from './index';

describe('ModeTag', () => {
  it.each(['HYBRID', 'BLENDED'])('%s shows "Hybrid" with its own look', (mode) => {
    render(<ModeTag mode={mode} />);
    const tag = screen.getByText('Hybrid');
    expect(tag).toHaveClass('mode-tag', 'b-violet');
    expect(tag).not.toHaveClass('mode-off');
    expect(screen.queryByText('OFFLINE')).not.toBeInTheDocument();
  });

  it('ONLINE and OFFLINE keep their tags', () => {
    render(
      <>
        <ModeTag mode="ONLINE" />
        <ModeTag mode="OFFLINE" />
      </>,
    );
    expect(screen.getByText('ONLINE')).toHaveClass('mode-tag', 'mode-on');
    expect(screen.getByText('OFFLINE')).toHaveClass('mode-tag', 'mode-off');
  });
});
