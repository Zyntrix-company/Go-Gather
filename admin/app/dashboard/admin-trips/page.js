'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Copy, MessageCircle, Pause, Play, Plus, Search, Upload } from 'lucide-react';
import { apiJSON, apiUpload } from '../../../lib/api';
import ConfirmDialog from '../../../components/ConfirmDialog';

const EMPTY_ACTIVITY = { title: '', date: '', time: '', location: '' };

const emptyForm = () => ({
  name: '',
  locations: [{ name: '' }],
  startDate: '',
  endDate: '',
  bannerImageUrl: '',
  activities: [],
});

const IOS_NOTE = 'On iPhone, someone installing the app for the first time has to tap this link again after it is installed. Android keeps the link through the install.';

function todayISO() {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function plusOneYear(iso) {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00`);
  date.setFullYear(date.getFullYear() + 1);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function splitList(value) {
  return String(value || '').split(/[\s,;]+/).map((part) => part.trim()).filter(Boolean);
}

function formProblems(form) {
  const problems = {};
  const name = form.name.trim();
  if (name.length < 3) problems.name = 'Name must be at least 3 characters.';
  if (!form.locations.some((loc) => loc.name.trim())) problems.locations = 'Add at least one destination.';
  if (!form.startDate) problems.startDate = 'Start date is required.';
  else if (form.startDate < todayISO()) problems.startDate = 'Start date cannot be in the past.';
  else if (form.startDate > plusOneYear(todayISO())) problems.startDate = 'Start date cannot be more than a year ahead.';
  if (!form.endDate) problems.endDate = 'End date is required.';
  else if (form.startDate && form.endDate < form.startDate) problems.endDate = 'End date must be on or after the start.';
  else if (form.endDate > plusOneYear(todayISO())) problems.endDate = 'End date cannot be more than a year ahead.';
  form.activities.forEach((activity, index) => {
    const title = activity.title.trim();
    if (!title && !activity.date && !activity.time && !activity.location.trim()) return;
    if (!title) problems[`activity-${index}`] = 'Each activity needs a title.';
    else if (!activity.date) problems[`activity-${index}`] = 'Each activity needs a date.';
    else if (form.startDate && form.endDate && (activity.date < form.startDate || activity.date > form.endDate)) {
      problems[`activity-${index}`] = 'This date is outside the trip. Move it or remove the activity.';
    }
  });
  return problems;
}

function inputClass(uncertain, error) {
  const tone = error ? 'border-red-300 bg-red-50' : uncertain ? 'border-amber-400 bg-amber-50' : 'border-slate-200 bg-white';
  return `w-full mt-1 px-3 py-2 rounded-xl border text-sm text-slate-800 outline-none focus:ring-2 focus:ring-teal-200 ${tone}`;
}

function reasonLabel(reason) {
  if (reason === 'already_member') return 'Already on the trip';
  if (reason === 'already_invited') return 'Already has a request';
  if (reason === 'not_found') return 'No account with that id';
  if (reason === 'invalid') return 'Not a valid email, phone or id';
  if (reason === 'self') return 'That is the host';
  if (reason === 'failed') return 'Could not be added';
  if (reason === 'duplicate') return 'Listed more than once';
  return reason || 'Skipped';
}

export default function AdminTripsPage() {
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [screen, setScreen] = useState('list');
  const [tab, setTab] = useState('fill');
  const [form, setForm] = useState(emptyForm);
  const [uncertain, setUncertain] = useState([]);
  const [warnings, setWarnings] = useState([]);
  const [parsing, setParsing] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [people, setPeople] = useState({ query: '', hits: [], picked: [], emails: '', phones: '', mode: 'add' });
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const [detail, setDetail] = useState(null);
  const [copied, setCopied] = useState('');
  const [confirmPause, setConfirmPause] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const busy = useRef(false);

  const problems = useMemo(() => formProblems(form), [form]);
  const ready = Object.keys(problems).length === 0;

  function load() {
    setLoading(true);
    apiJSON('/admin/trips')
      .then((data) => { if (data?.trips) setTrips(data.trips); })
      .catch((err) => {
        if (err.status === 404) setUnavailable(true);
        else setError(err.message || 'Could not load trips');
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  useEffect(() => {
    const q = people.query.trim();
    if (q.length < 2) {
      setPeople((prev) => (prev.hits.length ? { ...prev, hits: [] } : prev));
      return undefined;
    }
    const timer = setTimeout(() => {
      apiJSON(`/admin/users/search?q=${encodeURIComponent(q)}`)
        .then((data) => setPeople((prev) => ({ ...prev, hits: data?.users || [] })))
        .catch(() => setPeople((prev) => ({ ...prev, hits: [] })));
    }, 300);
    return () => clearTimeout(timer);
  }, [people.query]);

  function openNew() {
    setForm(emptyForm());
    setUncertain([]);
    setWarnings([]);
    setTab('fill');
    setPeople({ query: '', hits: [], picked: [], emails: '', phones: '', mode: 'add' });
    setResult(null);
    setError('');
    setScreen('create');
  }

  function patchForm(partial, clear) {
    setForm((prev) => ({ ...prev, ...partial }));
    if (clear) setUncertain((prev) => prev.filter((field) => field !== clear && !field.startsWith(`${clear}.`)));
  }

  async function onUploadFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setParsing(true);
    setError('');
    try {
      const data = new FormData();
      data.append('file', file);
      const parsed = await apiUpload('/admin/trips/parse-document', data);
      const draft = parsed?.draft || {};
      setForm({
        name: draft.name || '',
        locations: draft.locations?.length ? draft.locations.map((loc) => ({ name: loc.name || '' })) : [{ name: '' }],
        startDate: draft.startDate || '',
        endDate: draft.endDate || '',
        bannerImageUrl: '',
        activities: (draft.activities || []).map((activity) => ({
          title: activity.title || '',
          date: activity.date || '',
          time: activity.time || '',
          location: activity.location || '',
        })),
      });
      setUncertain(parsed?.uncertain || []);
      setWarnings(parsed?.warnings || []);
      setTab('fill');
    } catch (err) {
      setError(err.message || 'Could not read that file. Fill the form by hand.');
    } finally {
      setParsing(false);
    }
  }

  async function onBanner(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingBanner(true);
    setError('');
    try {
      const data = new FormData();
      data.append('image', file);
      const uploaded = await apiUpload('/admin/trips/upload-banner', data);
      if (uploaded?.url) patchForm({ bannerImageUrl: uploaded.url });
    } catch (err) {
      setError(err.message || 'Could not upload the banner');
    } finally {
      setUploadingBanner(false);
    }
  }

  function payloadFrom(currentPeople) {
    return {
      name: form.name.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      locations: form.locations.filter((loc) => loc.name.trim()).map((loc, index) => ({ name: loc.name.trim(), sortOrder: index })),
      bannerImageUrl: form.bannerImageUrl || null,
      activities: form.activities
        .filter((activity) => activity.title.trim())
        .map((activity) => ({
          title: activity.title.trim(),
          date: activity.date,
          time: activity.time || null,
          location: activity.location.trim(),
        })),
      people: {
        existingUserIds: currentPeople.picked.map((person) => person.id),
        emails: splitList(currentPeople.emails),
        phones: splitList(currentPeople.phones),
        mode: currentPeople.mode,
      },
    };
  }

  async function createTrip() {
    if (busy.current || !ready) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const created = await apiJSON('/admin/trips', { method: 'POST', body: JSON.stringify(payloadFrom(people)) });
      setResult(created);
      setScreen('results');
      load();
    } catch (err) {
      setError(err.message || 'Could not create the trip');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function openDetail(id) {
    setError('');
    setScreen('detail');
    setDetail(null);
    setPeople({ query: '', hits: [], picked: [], emails: '', phones: '', mode: 'add' });
    try {
      const data = await apiJSON(`/admin/trips/${id}`);
      setDetail(data?.trip || null);
    } catch (err) {
      setError(err.message || 'Could not open that trip');
    }
  }

  async function addMorePeople() {
    if (!detail || busy.current) return;
    busy.current = true;
    setSaving(true);
    setError('');
    try {
      const added = await apiJSON(`/admin/trips/${detail.id}/members`, {
        method: 'POST',
        body: JSON.stringify({ people: payloadFrom(people).people }),
      });
      setResult({ ...added, trip: { id: detail.id, name: detail.name } });
      setScreen('results');
      const fresh = await apiJSON(`/admin/trips/${detail.id}`);
      setDetail(fresh?.trip || detail);
      load();
    } catch (err) {
      setError(err.message || 'Could not add those people');
    } finally {
      busy.current = false;
      setSaving(false);
    }
  }

  async function setPaused(paused) {
    if (!detail) return;
    setSaving(true);
    try {
      const updated = await apiJSON(`/admin/trips/${detail.id}/link/${paused ? 'pause' : 'resume'}`, { method: 'POST' });
      setDetail((prev) => (prev ? { ...prev, ...updated } : prev));
      load();
    } catch (err) {
      setError(err.message || 'Could not update the link');
    } finally {
      setSaving(false);
      setConfirmPause(false);
    }
  }

  async function copyLink(url) {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(url);
      setTimeout(() => setCopied(''), 2000);
    } catch {
      setError('Could not copy the link');
    }
  }

  function shareWhatsApp(url, name) {
    const text = `Join "${name}" on GatherGo: ${url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900" style={{ fontFamily: 'var(--font-nunito, sans-serif)' }}>Admin Trips</h1>
          <p className="text-sm text-slate-500 mt-0.5">Create a trip, add people, and share one link.</p>
        </div>
        {screen === 'list' && !unavailable && (
          <button type="button" onClick={openNew}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl transition-colors">
            <Plus className="w-4 h-4" /> New trip
          </button>
        )}
        {screen !== 'list' && (
          <button type="button" onClick={() => { setScreen('list'); setError(''); }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
            <ArrowLeft className="w-4 h-4" /> All trips
          </button>
        )}
      </div>

      {unavailable && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8 text-center">
          <h1 className="text-lg font-bold text-slate-900">Admin trips are turned off</h1>
          <p className="text-sm text-slate-500 mt-2">This page is not available until an administrator turns the feature on.</p>
        </div>
      )}

      {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-4 py-3">{error}</p>}

      {screen === 'list' && !unavailable && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-slate-400 text-sm animate-pulse">Loading…</div>
          ) : !trips.length ? (
            <div className="p-8 text-center text-slate-400 text-sm">No admin trips yet</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50">
                    {['Trip', 'Dates', 'Members', 'Joined via link', 'Link'].map((heading) => (
                      <th key={heading} className="text-left px-4 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">{heading}</th>
                    ))}
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {trips.map((trip, index) => (
                    <tr key={trip.id} className={`border-b border-slate-50 hover:bg-slate-50/50 ${index % 2 === 1 ? 'bg-slate-50/30' : ''}`}>
                      <td className="px-4 py-3 font-medium text-slate-800">{trip.name}</td>
                      <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{String(trip.startDate).slice(0, 10)} – {String(trip.endDate).slice(0, 10)}</td>
                      <td className="px-4 py-3 text-slate-500">{trip.memberCount}</td>
                      <td className="px-4 py-3 text-slate-500">{trip.joinedViaLink}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                          trip.linkPaused ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-teal-50 text-teal-700 border-teal-100'}`}>
                          {trip.linkPaused ? 'Paused' : 'Open'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-3 justify-end whitespace-nowrap">
                          <button type="button" onClick={() => copyLink(trip.shareUrl)} className="text-xs text-slate-500 hover:text-slate-800 font-semibold">
                            {copied === trip.shareUrl ? 'Copied' : 'Copy link'}
                          </button>
                          <button type="button" onClick={() => openDetail(trip.id)} className="text-xs text-teal-600 hover:text-teal-800 font-semibold">Open</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {screen === 'create' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-5">
          <div className="flex rounded-xl border border-slate-200 overflow-hidden text-xs font-semibold w-fit">
            {[{ id: 'fill', label: 'Fill in' }, { id: 'upload', label: 'Upload a file' }].map((item) => (
              <button key={item.id} type="button" onClick={() => setTab(item.id)}
                className={`px-4 py-2 transition-colors ${tab === item.id ? 'bg-teal-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}>
                {item.label}
              </button>
            ))}
          </div>

          {tab === 'upload' && (
            <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
              <Upload className="w-5 h-5 mx-auto text-slate-400" />
              <p className="text-sm text-slate-600 mt-2">PDF, Word (.docx) or text, up to 10 MB. Nothing is saved until you confirm.</p>
              <label className="inline-block mt-3 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold rounded-xl cursor-pointer">
                {parsing ? 'Reading…' : 'Choose file'}
                <input type="file" accept=".pdf,.docx,.txt,application/pdf,text/plain" className="hidden" disabled={parsing} onChange={onUploadFile} />
              </label>
            </div>
          )}

          {(warnings.length > 0 || uncertain.length > 0) && (
            <div>
              <h2 className="text-base font-bold text-slate-900">Check this draft</h2>
              <p className="text-sm text-slate-500 mt-1">Highlighted fields need a look. Nothing is created until you confirm.</p>
            </div>
          )}

          {warnings.length > 0 && (
            <ul className="text-sm text-amber-800 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 space-y-1">
              {warnings.map((warning) => <li key={warning}>{warning}</li>)}
            </ul>
          )}

          <TripFields
            form={form}
            problems={problems}
            uncertain={uncertain}
            uploadingBanner={uploadingBanner}
            onBanner={onBanner}
            onChange={patchForm}
            onActivities={(activities) => patchForm({ activities }, 'activities')}
          />

          <div className="flex justify-end">
            <button type="button" disabled={!ready} onClick={() => setScreen('people')}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl">
              Continue to people
            </button>
          </div>
        </div>
      )}

      {screen === 'people' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-5">
          <h2 className="text-lg font-bold text-slate-900">Who is coming?</h2>
          <PeopleFields people={people} setPeople={setPeople} />
          <div className="flex justify-between">
            <button type="button" onClick={() => setScreen('create')} className="px-4 py-2 text-sm font-semibold text-slate-600">Back</button>
            <button type="button" disabled={saving || !ready} onClick={createTrip}
              className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl">
              {saving ? 'Creating…' : 'Create trip'}
            </button>
          </div>
        </div>
      )}

      {screen === 'results' && result && (
        <Results
          result={result}
          copied={copied}
          onCopy={copyLink}
          onWhatsApp={() => shareWhatsApp(result.shareUrl, result.trip?.name || detail?.name || 'this trip')}
        />
      )}

      {screen === 'detail' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-5">
          {!detail ? (
            <div className="text-sm text-slate-400 animate-pulse">Loading…</div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">{detail.name}</h2>
                  <p className="text-sm text-slate-500 mt-0.5">
                    {String(detail.startDate).slice(0, 10)} – {String(detail.endDate).slice(0, 10)}
                    {detail.locationName ? ` · ${detail.locationName}` : ''}
                  </p>
                </div>
                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                  detail.linkPaused ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-teal-50 text-teal-700 border-teal-100'}`}>
                  {detail.linkPaused ? 'Link paused' : 'Link open'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => copyLink(detail.shareUrl)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
                  <Copy className="w-4 h-4" /> {copied === detail.shareUrl ? 'Copied' : 'Copy link'}
                </button>
                <button type="button" onClick={() => shareWhatsApp(detail.shareUrl, detail.name)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
                  <MessageCircle className="w-4 h-4" /> WhatsApp
                </button>
                <button type="button" onClick={() => (detail.linkPaused ? setPaused(false) : setConfirmPause(true))}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
                  {detail.linkPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                  {detail.linkPaused ? 'Resume link' : 'Pause link'}
                </button>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{IOS_NOTE}</p>
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2">Members</h3>
                <ul className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
                  {(detail.members || []).map((member) => (
                    <li key={member.userId} className="px-3 py-2 flex items-center justify-between text-sm">
                      <span className="text-slate-800">{member.name || member.email || member.userId}</span>
                      <span className="text-xs text-slate-400">{member.isHost ? 'Host' : member.role}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 mb-2">Add more people</h3>
                <PeopleFields people={people} setPeople={setPeople} />
                <button type="button" disabled={saving} onClick={addMorePeople}
                  className="mt-3 px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-sm font-semibold rounded-xl">
                  {saving ? 'Adding…' : 'Add people'}
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {confirmPause && (
        <ConfirmDialog
          title="Pause the join link?"
          body="New people will see that the link is paused. People already on the trip are not affected. You can resume it later."
          confirmLabel="Pause link"
          danger
          busy={saving}
          onCancel={() => setConfirmPause(false)}
          onConfirm={() => setPaused(true)}
        />
      )}
    </div>
  );
}

function TripFields({ form, problems, uncertain, uploadingBanner, onBanner, onChange, onActivities }) {
  const marked = (field) => uncertain.includes(field);
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-xs font-semibold text-slate-600">Trip name</span>
        <input value={form.name} onChange={(event) => onChange({ name: event.target.value }, 'name')} className={inputClass(marked('name'), problems.name)} />
        {problems.name && <p className="text-xs text-red-600 mt-1">{problems.name}</p>}
        {marked('name') && !problems.name && <p className="text-xs text-amber-700 mt-1">Check this — the file was not clear.</p>}
      </label>

      <div>
        <span className="text-xs font-semibold text-slate-600">Destinations</span>
        <div className="space-y-2 mt-1">
          {form.locations.map((loc, index) => (
            <input key={index} value={loc.name} placeholder={index === 0 ? 'Goa, India' : 'Another place'}
              onChange={(event) => {
                const locations = form.locations.map((item, i) => (i === index ? { name: event.target.value } : item));
                onChange({ locations }, 'locations');
              }}
              className={inputClass(marked('locations'), problems.locations)} />
          ))}
        </div>
        <button type="button" onClick={() => onChange({ locations: [...form.locations, { name: '' }] })}
          className="mt-2 text-xs font-semibold text-teal-700">Add a place</button>
        {problems.locations && <p className="text-xs text-red-600 mt-1">{problems.locations}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">Start date</span>
          <input type="date" value={form.startDate} min={todayISO()} onChange={(event) => onChange({ startDate: event.target.value }, 'startDate')}
            className={inputClass(marked('startDate'), problems.startDate)} />
          {problems.startDate && <p className="text-xs text-red-600 mt-1">{problems.startDate}</p>}
          {marked('startDate') && !problems.startDate && <p className="text-xs text-amber-700 mt-1">Check this date.</p>}
        </label>
        <label className="block">
          <span className="text-xs font-semibold text-slate-600">End date</span>
          <input type="date" value={form.endDate} min={form.startDate || todayISO()} onChange={(event) => onChange({ endDate: event.target.value }, 'endDate')}
            className={inputClass(marked('endDate'), problems.endDate)} />
          {problems.endDate && <p className="text-xs text-red-600 mt-1">{problems.endDate}</p>}
          {marked('endDate') && !problems.endDate && <p className="text-xs text-amber-700 mt-1">Check this date.</p>}
        </label>
      </div>

      <div>
        <span className="text-xs font-semibold text-slate-600">Banner</span>
        <div className="mt-1 flex items-center gap-3">
          <label className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600 cursor-pointer">
            {uploadingBanner ? 'Uploading…' : 'Upload image'}
            <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onBanner} />
          </label>
          {form.bannerImageUrl && <span className="text-xs text-teal-700 truncate max-w-[240px]">Banner ready</span>}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-600">Activities</span>
          <button type="button" onClick={() => onActivities([...form.activities, { ...EMPTY_ACTIVITY }])}
            className="text-xs font-semibold text-teal-700">Add activity</button>
        </div>
        <div className={`mt-2 space-y-2 ${marked('activities') ? 'rounded-xl ring-2 ring-amber-300 p-2' : ''}`}>
          {form.activities.map((activity, index) => (
            <div key={index} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input value={activity.title} placeholder="Title" onChange={(event) => {
                const activities = form.activities.map((item, i) => (i === index ? { ...item, title: event.target.value } : item));
                onActivities(activities);
              }} className={inputClass(false, problems[`activity-${index}`])} />
              <input type="date" value={activity.date} onChange={(event) => {
                const activities = form.activities.map((item, i) => (i === index ? { ...item, date: event.target.value } : item));
                onActivities(activities);
              }} className={inputClass(activity.date && form.startDate && form.endDate && (activity.date < form.startDate || activity.date > form.endDate), problems[`activity-${index}`])} />
              <input type="time" value={activity.time} onChange={(event) => {
                const activities = form.activities.map((item, i) => (i === index ? { ...item, time: event.target.value } : item));
                onActivities(activities);
              }} className={inputClass(false, false)} />
              <input value={activity.location} placeholder="Place" onChange={(event) => {
                const activities = form.activities.map((item, i) => (i === index ? { ...item, location: event.target.value } : item));
                onActivities(activities);
              }} className={inputClass(false, false)} />
              {problems[`activity-${index}`] && <p className="sm:col-span-4 text-xs text-red-600">{problems[`activity-${index}`]}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function PeopleFields({ people, setPeople }) {
  function pick(user) {
    setPeople((prev) => (
      prev.picked.some((person) => person.id === user.id)
        ? prev
        : { ...prev, picked: [...prev.picked, user], hits: [], query: '' }
    ));
  }
  return (
    <div className="space-y-4">
      <div className="flex rounded-xl border border-slate-200 overflow-hidden text-xs font-semibold w-fit">
        {[{ id: 'add', label: 'Add directly' }, { id: 'request', label: 'Send request' }].map((item) => (
          <button key={item.id} type="button" onClick={() => setPeople((prev) => ({ ...prev, mode: item.id }))}
            className={`px-3 py-2 ${people.mode === item.id ? 'bg-teal-600 text-white' : 'bg-white text-slate-500'}`}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">
        {people.mode === 'add'
          ? 'People who already have the app are added now and get a notification.'
          : 'People who already have the app get a request they can accept.'}
        {' '}Email and phone always send an invite if there is no account yet.
      </p>
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
        <input value={people.query} onChange={(event) => setPeople((prev) => ({ ...prev, query: event.target.value }))}
          placeholder="Search by name or email" className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm" />
        {people.hits.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full bg-white border border-slate-100 rounded-xl shadow-lg max-h-48 overflow-auto">
            {people.hits.map((user) => (
              <li key={user.id}>
                <button type="button" onClick={() => pick(user)} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50">
                  <span className="font-medium text-slate-800">{user.name || 'No name'}</span>
                  <span className="text-slate-400 ml-2">{user.email}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      {people.picked.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {people.picked.map((person) => (
            <li key={person.id} className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-teal-50 text-teal-800 text-xs font-semibold">
              {person.name || person.email}
              <button type="button" onClick={() => setPeople((prev) => ({ ...prev, picked: prev.picked.filter((item) => item.id !== person.id) }))} className="text-teal-500">×</button>
            </li>
          ))}
        </ul>
      )}
      <label className="block">
        <span className="text-xs font-semibold text-slate-600">Emails, if they are not on the app yet</span>
        <input value={people.emails} onChange={(event) => setPeople((prev) => ({ ...prev, emails: event.target.value }))}
          placeholder="a@example.com, b@example.com" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
      </label>
      <label className="block">
        <span className="text-xs font-semibold text-slate-600">Phones</span>
        <input value={people.phones} onChange={(event) => setPeople((prev) => ({ ...prev, phones: event.target.value }))}
          placeholder="+91 98765 43210" className="w-full mt-1 px-3 py-2 rounded-xl border border-slate-200 text-sm" />
      </label>
    </div>
  );
}

function Results({ result, copied, onCopy, onWhatsApp }) {
  const rows = [
    ...(result.added || []).map((person) => ({ key: `a-${person.userId}`, label: person.name || person.userId, outcome: 'Added' })),
    ...(result.requested || []).map((person) => ({ key: `r-${person.userId}`, label: person.name || person.userId, outcome: 'Request sent' })),
    ...(result.invited || []).map((person) => ({ key: `i-${person.email || person.phone}`, label: person.email || person.phone, outcome: 'Invite sent' })),
    ...(result.skipped || []).map((person, index) => ({
      key: `s-${index}`,
      label: person.name || person.email || person.phone || person.userId,
      outcome: reasonLabel(person.reason),
    })),
  ];
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4">
      <h2 className="text-lg font-bold text-slate-900">{result.trip?.name ? `${result.trip.name} is ready` : 'People updated'}</h2>
      {result.shareUrl && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => onCopy(result.shareUrl)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold">
            <Copy className="w-4 h-4" /> {copied === result.shareUrl ? 'Copied' : 'Copy link'}
          </button>
          <button type="button" onClick={onWhatsApp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700">
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </button>
        </div>
      )}
      <p className="text-xs text-slate-500 leading-relaxed">{IOS_NOTE}</p>
      {rows.length > 0 && (
        <ul className="divide-y divide-slate-100 border border-slate-100 rounded-xl">
          {rows.map((row) => (
            <li key={row.key} className="px-3 py-2 flex items-center justify-between text-sm">
              <span className="text-slate-800">{row.label}</span>
              <span className="text-xs text-slate-500">{row.outcome}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
