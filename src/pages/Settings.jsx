import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Plus,
  RotateCcw,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  DEFAULT_ENTRIES,
  MAX_NAME_LENGTH,
  addEntry,
  loadEntries,
  saveEntries,
} from '../entries';
import { loadSoundOn, saveSoundOn } from '../feedback';

function Settings() {
  const navigate = useNavigate();
  const location = useLocation();
  const [entries, setEntries] = useState(loadEntries);
  const [newName, setNewName] = useState('');
  const [soundOn, setSoundOn] = useState(loadSoundOn);
  const listRef = useRef(null);
  const scrollToEndRef = useRef(false);
  const resetDialogRef = useRef(null);

  const trimmedName = newName.trim();
  const activeCount = entries.filter((entry) => entry.active).length;
  const allActive = activeCount === entries.length;

  useEffect(() => {
    saveEntries(entries);
    // New entries are appended, so bring them into view on long lists.
    if (scrollToEndRef.current) {
      scrollToEndRef.current = false;
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [entries]);

  function goBack() {
    // "default" marks the first page of the visit, e.g. opened from a bookmark,
    // so there is no main page in the history to go back to.
    if (location.key === 'default') {
      navigate('/', { replace: true });
    } else {
      navigate(-1);
    }
  }

  function handleAdd(event) {
    event.preventDefault();
    if (!trimmedName) return;
    scrollToEndRef.current = true;
    setEntries((previous) => addEntry(previous, trimmedName));
    setNewName('');
  }

  function toggleEntry(id) {
    setEntries((previous) =>
      previous.map((entry) =>
        entry.id === id ? { ...entry, active: !entry.active } : entry,
      ),
    );
  }

  function deleteEntry(id) {
    setEntries((previous) => previous.filter((entry) => entry.id !== id));
  }

  function setAllActive(active) {
    setEntries((previous) => previous.map((entry) => ({ ...entry, active })));
  }

  function toggleSound() {
    saveSoundOn(!soundOn);
    setSoundOn(!soundOn);
  }

  function handleReset() {
    setEntries(DEFAULT_ENTRIES);
    resetDialogRef.current.close();
  }

  return (
    <div className='page settings'>
      <div className='list-header'>
        {entries.length > 0 && (
          <label className='toggle-all'>
            <input
              type='checkbox'
              className='checkbox'
              aria-label={`All entries, ${activeCount} of ${entries.length} active`}
              checked={allActive}
              ref={(element) => {
                if (element)
                  element.indeterminate = activeCount > 0 && !allActive;
              }}
              onChange={() => setAllActive(!allActive)}
            />
            {activeCount} of {entries.length} active
          </label>
        )}
        <button
          type='button'
          className='icon-button danger'
          aria-label='Reset to defaults'
          onClick={() => resetDialogRef.current.showModal()}
        >
          <RotateCcw size={24} />
        </button>
      </div>

      <div className='page-content' ref={listRef}>
        {entries.length === 0 ? (
          <p className='empty-message'>
            No entries yet. Add one below or reset to the defaults.
          </p>
        ) : (
          <ul className='entry-list'>
            {entries.map((entry) => (
              <li key={entry.id} className='entry-row'>
                <label className='entry-toggle'>
                  <input
                    type='checkbox'
                    className='checkbox'
                    checked={entry.active}
                    onChange={() => toggleEntry(entry.id)}
                  />
                  <span
                    className={
                      entry.active ? 'entry-name' : 'entry-name inactive'
                    }
                  >
                    {entry.name}
                  </span>
                </label>
                <button
                  type='button'
                  className='icon-button danger'
                  aria-label={`Delete ${entry.name}`}
                  onClick={() => deleteEntry(entry.id)}
                >
                  <Trash2 size={20} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form className='add-entry' onSubmit={handleAdd}>
        <input
          type='text'
          aria-label='New entry'
          placeholder='New entry'
          autoComplete='off'
          enterKeyHint='done'
          maxLength={MAX_NAME_LENGTH}
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
        />
        <button
          type='submit'
          className='button primary'
          aria-label='Add'
          disabled={!trimmedName}
        >
          <Plus size={24} />
        </button>
      </form>

      <footer className='page-footer'>
        <button
          type='button'
          className='icon-button'
          aria-label='Back'
          onClick={goBack}
        >
          <ChevronLeft size={32} />
        </button>
        <h1>Settings</h1>
        <button
          type='button'
          className={soundOn ? 'icon-button' : 'icon-button muted'}
          aria-label='Sound and vibration'
          aria-pressed={soundOn}
          onClick={toggleSound}
        >
          {soundOn ? <Volume2 size={28} /> : <VolumeX size={28} />}
        </button>
      </footer>

      <dialog
        ref={resetDialogRef}
        className='dialog'
        aria-labelledby='reset-title'
      >
        <h2 id='reset-title'>Reset to defaults?</h2>
        <p>Your own entries and changes will be lost.</p>
        <div className='button-row'>
          <button
            type='button'
            className='button'
            onClick={() => resetDialogRef.current.close()}
          >
            Cancel
          </button>
          <button type='button' className='button danger' onClick={handleReset}>
            Reset
          </button>
        </div>
      </dialog>
    </div>
  );
}

export default Settings;
