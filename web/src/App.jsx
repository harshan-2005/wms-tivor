import React, { useEffect, useRef, useState } from 'react';
import { api } from './api.js';

const TYPES = ['PURCHASE', 'SALES', 'TRANSFER'];
const DIRECTIONS = ['IN', 'OUT'];
const MAX_LINES = 10; // BR-01

const fmtDate = (d) => (d ? new Date(d).toLocaleString('en-IN') : '');
const fmtKg = (n) => (n === null || n === undefined ? '-' : `${Number(n).toLocaleString('en-IN')} kg`);

/* ------------------------------------------------------------------ */
/* App shell                                                           */
/* ------------------------------------------------------------------ */
export default function App() {
  const [users, setUsers] = useState([]);
  const [bridges, setBridges] = useState([]);
  const [userId, setUserId] = useState('');
  const [view, setView] = useState('list'); // list | new | detail
  const [openId, setOpenId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.users(), api.bridges()])
      .then(([u, b]) => {
        setUsers(u);
        setBridges(b);
        if (u.length) setUserId(String(u[0].id));
      })
      .catch((e) => setError(`Cannot reach the server: ${e.message}`));
  }, []);

  const open = (id) => {
    setError('');
    setOpenId(id);
    setView('detail');
  };

  return (
    <div className="app">
      <header className="top">
        <div className="brand">Claritas WMS <span>Weighing</span></div>
        <nav>
          <button className={view === 'list' ? 'tab on' : 'tab'} onClick={() => setView('list')}>
            Entries
          </button>
          <button className={view === 'new' ? 'tab on' : 'tab'} onClick={() => setView('new')}>
            + New Entry
          </button>
        </nav>
        <label className="operator">
          Operator
          <select value={userId} onChange={(e) => setUserId(e.target.value)}>
            {users.map((u) => (
              <option key={u.id} value={u.id}>{u.fullName}</option>
            ))}
          </select>
        </label>
      </header>

      {error && (
        <div className="banner error" onClick={() => setError('')}>
          {error} <small>(click to dismiss)</small>
        </div>
      )}

      <main>
        {view === 'list' && <EntryList onOpen={open} onError={setError} />}
        {view === 'new' && (
          <NewEntry userId={userId} onCreated={open} onError={setError} />
        )}
        {view === 'detail' && openId && (
          <EntryDetail
            key={openId}
            id={openId}
            bridges={bridges}
            onBack={() => setView('list')}
            onError={setError}
          />
        )}
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Entry list (WMS-WE-007)                                             */
/* ------------------------------------------------------------------ */
function EntryList({ onOpen, onError }) {
  const [rows, setRows] = useState([]);
  const [vehicle, setVehicle] = useState('');
  const [type, setType] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .listEntries({ vehicleNumber: vehicle.trim(), transactionType: type })
      .then(setRows)
      .catch((e) => onError(e.message))
      .finally(() => setLoading(false));
  }, [vehicle, type]);

  return (
    <section className="card">
      <div className="toolbar">
        <input
          placeholder="Search vehicle number"
          value={vehicle}
          onChange={(e) => setVehicle(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <table>
        <thead>
          <tr>
            <th>Bill No</th><th>Vehicle No</th><th>Transaction</th><th>Direction</th>
            <th>Items</th><th>Operator</th><th>Date</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="click" onClick={() => onOpen(r.id)}>
              <td>{r.billNumber || <em>not assigned</em>}</td>
              <td><strong>{r.vehicleNumber}</strong></td>
              <td>{r.transactionType}</td>
              <td>{r.direction}</td>
              <td>{r._count?.weighingLines ?? 0}</td>
              <td>{r.user?.fullName}</td>
              <td>{fmtDate(r.createdAt)}</td>
            </tr>
          ))}
          {!rows.length && (
            <tr><td colSpan="7" className="empty">{loading ? 'Loading...' : 'No entries yet'}</td></tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* New entry (WMS-WE-001, WE-002, RK-001)                              */
/* ------------------------------------------------------------------ */
function NewEntry({ userId, onCreated, onError }) {
  const [f, setF] = useState({
    vehicleNumber: '',
    transactionType: 'PURCHASE',
    direction: 'IN',
    vendorOrCustomer: '',
    remarks: '',
  });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!userId) return onError('No operator selected - is the server running?');
    setBusy(true);
    try {
      const body = {
        vehicleNumber: f.vehicleNumber.trim().toUpperCase(),
        transactionType: f.transactionType,
        direction: f.direction,
        userId: Number(userId),
      };
      if (f.vendorOrCustomer.trim()) body.vendorOrCustomer = f.vendorOrCustomer.trim();
      if (f.remarks.trim()) body.remarks = f.remarks.trim();
      const entry = await api.createEntry(body);
      onCreated(entry.id);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="card narrow">
      <h2>New weighing entry</h2>
      <form onSubmit={submit} className="form">
        <label>Vehicle number *
          <input required autoFocus value={f.vehicleNumber} onChange={set('vehicleNumber')} placeholder="TN01A067" />
        </label>
        <div className="row">
          <label>Transaction type
            <select value={f.transactionType} onChange={set('transactionType')}>
              {TYPES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>
          <label>Direction
            <select value={f.direction} onChange={set('direction')}>
              {DIRECTIONS.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
        </div>
        <label>{f.transactionType === 'SALES' ? 'Customer' : 'Vendor'}
          <input value={f.vendorOrCustomer} onChange={set('vendorOrCustomer')} />
        </label>
        <label>Remarks
          <input value={f.remarks} onChange={set('remarks')} />
        </label>
        <button className="primary" disabled={busy}>{busy ? 'Saving...' : 'Create entry'}</button>
      </form>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Entry detail: lines, weights, F1 / F2 / F3                          */
/* ------------------------------------------------------------------ */
function EntryDetail({ id, bridges, onBack, onError }) {
  const [entry, setEntry] = useState(null);
  const [ewb, setEwb] = useState('');
  const [image, setImage] = useState('');
  const [add, setAdd] = useState({ materialType: '', materialName: '', bridgeId: '' });
  const [cap, setCap] = useState({ lineId: null, field: 'gross', value: '' });
  const [scaleMsg, setScaleMsg] = useState('');
  const [flash, setFlash] = useState('');

  const ewbRef = useRef(null);
  const addRef = useRef(null);
  const keysRef = useRef({}); // latest F1/F2 handlers, filled in after the loading check

  // Keyboard shortcuts F1 / F2 / F3. Registered once (before any early return);
  // they always call the latest handlers through keysRef.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'F1') { e.preventDefault(); keysRef.current.getWeight?.(); }
      if (e.key === 'F2') { e.preventDefault(); keysRef.current.addItem?.(); }
      if (e.key === 'F3') { e.preventDefault(); ewbRef.current?.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const load = () =>
    api.getEntry(id)
      .then((e) => {
        setEntry(e);
        setEwb(e.eWayBillNo || '');
        setImage(e.cameraImagePath || '');
        setCap((c) => (c.lineId ? c : { ...c, lineId: e.weighingLines[0]?.id ?? null }));
      })
      .catch((e) => onError(e.message));

  useEffect(() => { load(); }, [id]);

  useEffect(() => {
    if (bridges.length && !add.bridgeId) setAdd((a) => ({ ...a, bridgeId: String(bridges[0].id) }));
  }, [bridges]);

  const ok = (msg) => { setFlash(msg); setTimeout(() => setFlash(''), 2500); };

  if (!entry) return <section className="card">Loading...</section>;

  const lines = entry.weighingLines;
  const activeLine = lines.find((l) => l.id === cap.lineId);

  /* F1 - Get Weight (WMS-SC-005) */
  const getWeight = async () => {
    if (!activeLine) return onError('Add an item and select a line first.');
    setScaleMsg('Reading scale...');
    try {
      const r = await api.getScaleWeight(activeLine.bridge.name);
      if (r.weight === null || r.weight === undefined) {
        setScaleMsg(`No reading from ${r.bridgeName} yet - type the weight by hand.`);
      } else {
        setCap((c) => ({ ...c, value: String(r.weight) }));
        setScaleMsg(`${r.bridgeName}: ${r.weight} kg`);
      }
    } catch (e) {
      setScaleMsg('');
      onError(e.message);
    }
  };

  /* F2 - Add Item (WMS-WE-004) */
  const addItem = async () => {
    if (!add.materialType.trim() || !add.materialName.trim() || !add.bridgeId) {
      addRef.current?.focus();
      return;
    }
    try {
      const line = await api.addLine(entry.id, {
        materialType: add.materialType.trim(),
        materialName: add.materialName.trim(),
        bridgeId: Number(add.bridgeId),
      });
      setAdd({ ...add, materialType: '', materialName: '' });
      setCap({ lineId: line.id, field: 'gross', value: '' });
      await load();
      ok('Item added');
    } catch (e) {
      onError(e.message);
    }
  };

  /* F3 - E-way bill (WMS-WE-002) */
  const saveEwb = async () => {
    try {
      await api.saveEwayBill(entry.id, ewb.trim());
      await load();
      ok('E-way bill saved');
    } catch (e) {
      onError(e.message);
    }
  };

  const saveWeight = async () => {
    const n = Number(cap.value);
    if (!activeLine) return onError('Select a line first.');
    if (cap.value === '' || Number.isNaN(n) || n < 0) return onError('Enter a valid weight in kg.');
    try {
      await api.saveWeight(entry.id, activeLine.id, cap.field === 'gross' ? { grossWeight: n } : { tareWeight: n });
      setCap({ ...cap, value: '' });
      setScaleMsg('');
      await load();
      ok(`${cap.field === 'gross' ? 'Gross' : 'Tare'} weight saved`);
    } catch (e) {
      onError(e.message);
    }
  };

  const saveImage = async () => {
    try {
      await api.saveImage(entry.id, image.trim());
      await load();
      ok('Image path saved');
    } catch (e) {
      onError(e.message);
    }
  };

  keysRef.current = { getWeight, addItem };

  return (
    <>
      <section className="card">
        <div className="head">
          <button className="link" onClick={onBack}>&larr; Back to list</button>
          {flash && <span className="flash">{flash}</span>}
        </div>
        <h2>{entry.vehicleNumber}</h2>
        <dl className="facts">
          <div><dt>Bill No</dt><dd>{entry.billNumber || 'not assigned'}</dd></div>
          <div><dt>Transaction</dt><dd>{entry.transactionType}</dd></div>
          <div><dt>Direction</dt><dd>{entry.direction}</dd></div>
          <div><dt>{entry.transactionType === 'SALES' ? 'Customer' : 'Vendor'}</dt><dd>{entry.vendorOrCustomer || '-'}</dd></div>
          <div><dt>Operator</dt><dd>{entry.user?.fullName}</dd></div>
          <div><dt>Created</dt><dd>{fmtDate(entry.createdAt)}</dd></div>
          {entry.remarks && <div><dt>Remarks</dt><dd>{entry.remarks}</dd></div>}
        </dl>

        <div className="inline">
          <label>E-way bill no. <kbd>F3</kbd>
            <input ref={ewbRef} value={ewb} onChange={(e) => setEwb(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveEwb()} />
          </label>
          <button onClick={saveEwb}>Save</button>
          <label>Camera image path
            <input value={image} onChange={(e) => setImage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveImage()} placeholder="C:\images\..." />
          </label>
          <button onClick={saveImage}>Save</button>
        </div>
      </section>

      <section className="card">
        <h3>Items <small>{lines.length} / {MAX_LINES}</small></h3>
        <table>
          <thead>
            <tr>
              <th>Sno</th><th>Material type</th><th>Material</th><th>Bridge</th>
              <th className="num">Gross</th><th className="num">Tare</th><th className="num">Material weight</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.id} className={l.id === cap.lineId ? 'click picked' : 'click'}
                  onClick={() => setCap({ ...cap, lineId: l.id })}>
                <td>{l.serialNo}</td>
                <td>{l.materialType}</td>
                <td>{l.materialName}</td>
                <td>{l.bridge?.name}</td>
                <td className="num">{fmtKg(l.grossWeight)}</td>
                <td className="num">{fmtKg(l.tareWeight)}</td>
                <td className="num pending">pending</td>
              </tr>
            ))}
            {!lines.length && <tr><td colSpan="7" className="empty">No items yet - add one below</td></tr>}
          </tbody>
        </table>
        <p className="hint">
          Gross and tare are stored exactly as captured. Material weight is not calculated yet
          (formula awaiting client confirmation).
        </p>
      </section>

      <div className="two">
        <section className="card">
          <h3>Add item <kbd>F2</kbd></h3>
          <div className="form">
            <label>Material type
              <input ref={addRef} value={add.materialType}
                onChange={(e) => setAdd({ ...add, materialType: e.target.value })} placeholder="Waste Paper" />
            </label>
            <label>Material
              <input value={add.materialName}
                onChange={(e) => setAdd({ ...add, materialName: e.target.value })} placeholder="OCC Boxes" />
            </label>
            <label>Bridge
              <select value={add.bridgeId} onChange={(e) => setAdd({ ...add, bridgeId: e.target.value })}>
                {bridges.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </label>
            <button className="primary" onClick={addItem} disabled={lines.length >= MAX_LINES}>
              {lines.length >= MAX_LINES ? 'Maximum 10 items' : 'Add item'}
            </button>
          </div>
        </section>

        <section className="card">
          <h3>Capture weight</h3>
          {activeLine ? (
            <div className="form">
              <p className="sel">Line {activeLine.serialNo}: {activeLine.materialName} on {activeLine.bridge?.name}</p>
              <div className="seg">
                <button className={cap.field === 'gross' ? 'on' : ''} onClick={() => setCap({ ...cap, field: 'gross' })}>
                  Gross (loaded)
                </button>
                <button className={cap.field === 'tare' ? 'on' : ''} onClick={() => setCap({ ...cap, field: 'tare' })}>
                  Tare (empty)
                </button>
              </div>
              <label>Weight (kg)
                <input className="big" inputMode="decimal" value={cap.value}
                  onChange={(e) => setCap({ ...cap, value: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && saveWeight()} />
              </label>
              <div className="inline">
                <button onClick={getWeight}>Get weight <kbd>F1</kbd></button>
                <button className="primary" onClick={saveWeight}>Save {cap.field}</button>
              </div>
              {scaleMsg && <p className="hint">{scaleMsg}</p>}
            </div>
          ) : (
            <p className="empty">Add an item to start weighing.</p>
          )}
        </section>
      </div>
    </>
  );
}
