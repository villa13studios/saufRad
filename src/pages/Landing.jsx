import { useState } from 'react';
import { Settings as SettingsIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import Wheel from '../components/Wheel';
import { loadEntries } from '../entries';

function Landing() {
  const [activeEntries] = useState(() =>
    loadEntries().filter((entry) => entry.active),
  );
  const [message, setMessage] = useState('Tap the wheel');
  const [result, setResult] = useState(null);

  function handleSpinStart() {
    setMessage('');
    setResult(null);
  }

  return (
    <div className='page'>
      <h1>saufRad</h1>
      {activeEntries.length > 0 ? (
        <>
          <Wheel
            entries={activeEntries}
            onSpinStart={handleSpinStart}
            onResult={setResult}
          />
          <p className={result ? 'result' : 'result hint'} role='status'>
            {result ? result.name : message}
          </p>
        </>
      ) : (
        <p className='hint'>
          The wheel is empty. Activate or add entries in the settings.
        </p>
      )}
      <Link
        className='icon-button settings-gear'
        to='/settings'
        aria-label='Settings'
      >
        <SettingsIcon size={32} />
      </Link>
    </div>
  );
}

export default Landing;
