import { useState } from 'react';
import { COUNTRY_OPTIONS } from '../lib/countries';
import { Combobox } from './Combobox';

// The customer form's Country field on its own. The story owns the
// state and writes the chosen code into a hidden input for the test.
export const Countries = ({ error }: { error?: string }) => {
  const [value, setValue] = useState('');
  return (
    <>
      <Combobox
        id="country"
        label="Country"
        value={value}
        options={COUNTRY_OPTIONS}
        required
        error={error}
        onChange={setValue}
      />
      <form hidden>
        <input data-testid="value" readOnly value={value} />
      </form>
    </>
  );
};
