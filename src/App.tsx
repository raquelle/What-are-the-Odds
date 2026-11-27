import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import PlayLocal from './pages/PlayLocal';
import Room from './pages/Room';
import Join from './pages/Join';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/play/local" element={<PlayLocal />} />
        <Route path="/room/:code" element={<Room />} />
        <Route path="/join/:code" element={<Join />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
