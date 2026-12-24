import type { ReactNode } from 'react';
import { sfx } from '../../audio/sfx';
import { store, useSave } from '../../store';

const Switch = ({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }): ReactNode => <button className="switch" role="switch" aria-checked={on} onClick={() => { set(!on); sfx.tap(); }}><b>{label}</b><i /></button>;
export default function Settings(): ReactNode {
  const s = useSave();
  return <><h2>Settings</h2><div className="opts">
    <Switch label="Sounds" on={s.sound} set={(v) => store.sound(v)} />
    <Switch label="Free Play: everything open" on={s.free} set={(v) => store.set({ free: v })} />
  </div></>;
}
