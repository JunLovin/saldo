import { Segmented } from './Segmented';

type Answer = 'yes' | 'no' | 'later';

const toAnswer = (v: boolean | null): Answer => (v === null ? 'later' : v ? 'yes' : 'no');
const fromAnswer = (a: Answer) => (a === 'later' ? null : a === 'yes');

export function YesNo({ value, onChange, laterLabel }: { value: boolean | null; onChange: (v: boolean | null) => void; laterLabel?: string }) {
  const options: { label: string; value: Answer }[] = [
    { label: 'Sí', value: 'yes' },
    { label: 'No', value: 'no' },
    ...(laterLabel ? [{ label: laterLabel, value: 'later' as const }] : []),
  ];
  return <Segmented options={options} value={toAnswer(value)} onChange={(a) => onChange(fromAnswer(a))} />;
}
