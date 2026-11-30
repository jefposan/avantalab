import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { useState } from 'react';
import CampoData from '@/app/components/CampoData';

let dateRoot: ReturnType<typeof createRoot> | undefined;
let key = 0;

function ReturnDate({ date, onChange }: { date: string; onChange: (date: string) => void }) {
  const [value, setValue] = useState(date);
  return <CampoData id="quickReturnDate" value={value} onChange={next => { setValue(next); onChange(next); }} />;
}

export function renderReturnDate(element: HTMLElement, date: string, onChange: (next: string) => void) {
  dateRoot ??= createRoot(element);
  flushSync(() => dateRoot!.render(<ReturnDate key={++key} date={date} onChange={onChange} />));
}
