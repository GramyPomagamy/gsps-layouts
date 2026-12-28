import { useReplicant } from '@nodecg/react-hooks';
import { DashboardThemeProvider } from './components/DashboardThemeProvider';
import { render } from '../render';
import type { SongProgress } from 'src/types/generated';

function formatSeconds(inputSeconds: number): string {
  const minutes = Math.floor(inputSeconds / 60);
  const seconds = Math.floor(inputSeconds - minutes * 60);
  const secondsPadded = seconds.toString().padStart(2, '0');
  return `${minutes}:${secondsPadded}`;
}

const App = () => {
  const [songProgress = { duration: 0, position: 0 }] = useReplicant<SongProgress, SongProgress>(
    'songProgress',
    { defaultValue: { duration: 0, position: 0 } },
  );

  return (
    <DashboardThemeProvider>
      <p>
        {formatSeconds(songProgress.position)} / {formatSeconds(songProgress.duration)} (-
        {formatSeconds(Math.floor(songProgress.duration) - Math.floor(songProgress.position))})
      </p>
    </DashboardThemeProvider>
  );
};

render(<App />);
