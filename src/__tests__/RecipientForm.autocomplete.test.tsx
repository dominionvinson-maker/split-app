import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import AddressBookPicker from '@/components/settings/AddressBookPicker';
import { addRecipient } from '@/lib/recipients';

function AddressBookPickerHarness() {
  const [value, setValue] = useState('');
  return <AddressBookPicker value={value} onChange={(next) => setValue(next)} ariaLabel="Recipient address" />;
}

describe('AddressBookPicker autocomplete', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
  });

  it('surfaces recently used recipients as suggestions when typing', async () => {
    addRecipient({ nickname: 'Acme', address: 'GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' });
    addRecipient({ nickname: 'Example', address: 'GBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB' });

    const user = userEvent.setup();
    render(<AddressBookPickerHarness />);

    const input = screen.getByLabelText('Recipient address');
    await user.type(input, 'GAA');

    expect(await screen.findByText('Acme')).toBeInTheDocument();
    expect(screen.getByText('Recent Recipient')).toBeInTheDocument();
  });
});
