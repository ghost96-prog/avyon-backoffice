import React, { useEffect, useRef, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { formatMoney } from '../../utils/exportUtils';
import './GrvItemModal.css';

export default function GrvItemModal({ name, sku, stock, line, isEditing, baseCurrency, updateSellingPrice, onSave, onRemove, onClose }) {
  const [qty, setQty] = useState(String(line.quantityReceived));
  const [cost, setCost] = useState(String(line.unitCost ?? ''));
  const [sell, setSell] = useState(String(line.sellingPrice ?? ''));
  const dialogRef = useRef(null);
  const qtyRef = useRef(null);

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal();
    qtyRef.current.select();
  }, []);

  const quantity = Number(qty) || 0;
  const valid = quantity > 0 && Number(cost) >= 0 && Number(sell) >= 0;
  const belowCost = sell !== '' && Number(sell) > 0 && Number(sell) < Number(cost);

  const submit = (e) => {
    e.preventDefault();
    if (valid) onSave({ quantityReceived: quantity, unitCost: cost || '0', sellingPrice: sell });
  };

  const priceField = (label, value, setValue) => (
    <label>
      {label} ({baseCurrency?.symbol || '$'})
      <input type="number" min="0" step="any" inputMode="decimal" value={value}
        onFocus={(e) => e.target.select()} onChange={(e) => setValue(e.target.value)} />
    </label>
  );

  return (
    <dialog ref={dialogRef} className="grv-item" onCancel={(e) => { e.preventDefault(); onClose(); }}>
      <form onSubmit={submit}>
        <header>
          <div>
            <h2>{name}</h2>
            <p>{sku}</p>
          </div>
          <button type="button" className="grv-item-close" onClick={onClose} aria-label="Close"><X size={16} /></button>
        </header>
        <div className="grv-item-body">
          <label className="grv-item-qty">
            Quantity received
            <input ref={qtyRef} type="number" min="0" step="any" inputMode="decimal" value={qty}
              onChange={(e) => setQty(e.target.value)} />
          </label>
          <div className="grv-item-prices">
            {priceField('Cost price', cost, setCost)}
            {priceField('Selling price', sell, setSell)}
          </div>
          {belowCost && <p className="grv-item-warn">Selling price is below cost price.</p>}
          {!updateSellingPrice && <p className="grv-item-note">To change the product’s selling price, tick “Update product selling price” in Details.</p>}
          <dl>
            <div><dt>New stock</dt><dd>{stock} + {quantity} = {stock + quantity}</dd></div>
            <div><dt>Line total</dt><dd>{formatMoney(quantity * (Number(cost) || 0), baseCurrency)}</dd></div>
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
