import { useReplicant } from '@nodecg/react-hooks';
import { DashboardThemeProvider } from './components/DashboardThemeProvider';
import { GtaCurrentSplit, GtaSplits, GtaTimer } from '../../types/generated';
import {
  Button,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { render } from '../render';

const App = () => {
  const [splits = []] = useReplicant<GtaSplits, GtaSplits>('gtaSplits', { defaultValue: [] });
  const [timer] = useReplicant<GtaTimer | undefined, GtaTimer | undefined>('gtaTimer', {
    defaultValue: undefined,
  });
  const [currentSplit = 'GTA III'] = useReplicant<GtaCurrentSplit, GtaCurrentSplit>(
    'gtaCurrentSplit',
    { defaultValue: 'GTA III' },
  );

  return (
    <DashboardThemeProvider>
      <Typography variant="h4" sx={{ textAlign: 'center' }} gutterBottom>
        Obecna gra: <b>{currentSplit}</b>
      </Typography>
      <TableContainer style={{ marginBottom: '15px' }} component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <b>Gra</b>
              </TableCell>
              <TableCell>
                <b>+/-</b>
              </TableCell>
              <TableCell>
                <b>Czas splita</b>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {splits.map((split) => (
              <TableRow key={split.name} sx={{ '&:last-child td, &:last-child th': { border: 0 } }}>
                <TableCell component="th" scope="row">
                  {split.name}
                </TableCell>
                <TableCell>{split.formattedDelta}</TableCell>
                <TableCell>{split.formattedOriginalTime}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {timer && (
        <Grid container spacing={3}>
          <Grid size={6}>
            <Button
              variant="contained"
              onClick={() => {
                nodecg.sendMessage('split');
              }}
              disabled={timer.phase != 'running'}>
              {currentSplit === 'GTA: San Andreas' ? 'Zakończ timer' : 'Następna gra'}
            </Button>
          </Grid>
          <Grid size={6}>
            <Button
              variant="contained"
              onClick={() => {
                nodecg.sendMessage('resetSplits');
              }}>
              Zresetuj splity
            </Button>
          </Grid>
        </Grid>
      )}
    </DashboardThemeProvider>
  );
};

render(<App />);
