import { render } from '../render';
import { useReplicant } from '@nodecg/react-hooks';
import { DashboardThemeProvider } from './components/DashboardThemeProvider';
import { FormGroup, FormControlLabel, Switch, Stack, Container } from '@mui/material';
export const App = () => {
  const [enableBids = false, setEnableBids] = useReplicant<boolean, boolean>('omnibarEnableBids', {
    defaultValue: false,
  });
  const [enableMilestones = false, setEnableMilestones] = useReplicant<boolean, boolean>(
    'omnibarEnableMilestones',
    { defaultValue: false },
  );
  const [enableNextRuns = false, setEnableNextRuns] = useReplicant<boolean, boolean>(
    'omnibarEnableNextRuns',
    { defaultValue: false },
  );
  const [enablePrizes = false, setEnablePrizes] = useReplicant<boolean, boolean>(
    'omnibarEnablePrizes',
    { defaultValue: false },
  );
  const [enableTotal = true, setEnableTotal] = useReplicant<boolean, boolean>(
    'omnibarEnableTotal',
    { defaultValue: true },
  );

  return (
    <DashboardThemeProvider>
      <Container>
        <Stack spacing={2}>
          <FormGroup>
            <FormControlLabel
              control={
                <Switch
                  checked={enableBids}
                  onChange={(event) => {
                    setEnableBids(event.target.checked);
                  }}
                />
              }
              label="Dodaj Informacje o Licytacjach"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={enableMilestones}
                  onChange={(event) => {
                    setEnableMilestones(event.target.checked);
                  }}
                />
              }
              label="Dodaj Informacje o Milestonach"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={enableNextRuns}
                  onChange={(event) => {
                    setEnableNextRuns(event.target.checked);
                  }}
                />
              }
              label="Dodaj Informacje o Nastepnych Runach"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={enablePrizes}
                  onChange={(event) => {
                    setEnablePrizes(event.target.checked);
                  }}
                />
              }
              label="Dodaj Informacje o Nagrodach"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={enableTotal}
                  onChange={(event) => {
                    setEnableTotal(event.target.checked);
                  }}
                />
              }
              label="Pokaż zebraną kwotę"
            />
          </FormGroup>
        </Stack>
      </Container>
    </DashboardThemeProvider>
  );
};

render(<App />);
