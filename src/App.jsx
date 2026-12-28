import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Settings from './pages/Settings';
import './App.css';

function App() {
  return (
    <Routes>
      <Route path='/' element={<Landing />} />
      <Route path='/settings' element={<Settings />} />
    </Routes>
  );
}

export default App;
