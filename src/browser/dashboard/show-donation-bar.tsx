import { useReplicant } from '@nodecg/react-hooks';
import { DashboardThemeProvider } from './components/DashboardThemeProvider';
import { Checkbox, FormControlLabel, FormGroup } from '@mui/material';
import { render } from '../render';

const App = () => {
  const [showDonationBar = true, setShowDonationBar] = useReplicant<boolean, boolean>(
    'showDonationBar',
    { defaultValue: true },
  );

  return (
    <DashboardThemeProvider>
      <FormGroup>
        <FormControlLabel
          control={
            <Checkbox
              checked={showDonationBar}
              onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
                setShowDonationBar(event.target.checked);
              }}
            />
          }
          label="Pokaż pasek donacji"
        />
      </FormGroup>
    </DashboardThemeProvider>
  );
};

render(<App />);
