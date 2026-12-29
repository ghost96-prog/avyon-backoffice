import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import '../grv/GrvItemModal.css';

// Same popup as GRV's item modal, with the fields supplied by each page.
// The first field is the quantity. All fields are kept as typed until saved.
export default function LineItemModal({ name, sku, fields, summary, isEditing, onSave, onRemove, onClose }) {
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.key, String(f.value ?? '')])));
  const dialogRef = useRef(null);
  const qtyRef = useRef(null);

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    qtyRef.current.select();
  }, []);

  const [qtyField, ...rest] = fields;
  const inRange = (f) => {
    const n = Number(values[f.key]);
    return n >= 0 && (f.max === undefined || n <= f.max);
  };
  const tooMany = qtyField.max !== undefined && Number(values[qtyField.key]) > qtyField.max;
  const valid = Number(values[qtyField.key]) > 0 && fields.every(inRange);

  const submit = (e) => {
    e.preventDefault();
    if (valid) onSave(values);
  };

  const input = (f, ref) => (
    <label key={f.key} className={ref ? 'grv-item-qty' : undefined}>
      {f.label}
      <input ref={ref} type="number" min="0" max={f.max} step="any" inputMode="decimal" value={values[f.key]}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setValues((prev) => ({ ...prev, [f.key]: e.target.value }))} />
    </label>
  );

  return (
    <dialog ref={dialogRef} className="grv-item" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form onSubmit={submit} noValidate>
        <header>
          <div>
            <h2>{name}</h2>
            <p>{sku}</p>
          </div>
          <button type="button" className="grv-item-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </header>
        <div className="grv-item-body">
          {input(qtyField, qtyRef)}
          {rest.length > 0 && <div className="grv-item-prices">{rest.map((f) => input(f))}</div>}
          {tooMany && <p className="grv-item-warn">Only {qtyField.max} available.</p>}
          <dl>
            {summary(values).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <footer>
            {isEditing && <button type="button" className="grv-item-remove" onClick={onRemove}><Trash2 size={14} /> Remove</button>}
            <button type="button" onClick={onClose}>Cancel</button>
            <button type="submit" className="grv-item-save" disabled={!valid}>{isEditing ? 'Update item' : 'Add to list'}</button>
          </footer>
        </div>
      </form>
    </dialog>
  );
}
