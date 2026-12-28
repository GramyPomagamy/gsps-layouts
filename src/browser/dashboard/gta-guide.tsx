import { useReplicant } from '@nodecg/react-hooks';
import { DashboardThemeProvider } from './components/DashboardThemeProvider';
import { FormControl, FormControlLabel, FormLabel, Radio, RadioGroup } from '@mui/material';
import { render } from '../render';

const App = () => {
  const [currentGuide = 'hoXyy', setCurrentGuide] = useReplicant<string, string>(
    'gtaCurrentGuide',
    { defaultValue: 'hoXyy' },
  );
  const guides = nodecg.bundleConfig.gtaTrilogy?.players;

  const handlePlayerChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setCurrentGuide((event.target as HTMLInputElement).value);
  };

  return (
    <DashboardThemeProvider>
      <FormControl>
        <FormLabel>
          Obecny Hołowczyc: <b>{currentGuide}</b>
        </FormLabel>
        <RadioGroup value={currentGuide} onChange={handlePlayerChange}>
          {guides?.map((guide) => {
            return <FormControlLabel value={guide} control={<Radio />} label={guide} />;
          })}
        </RadioGroup>
      </FormControl>
    </DashboardThemeProvider>
  );
};

render(<App />);
