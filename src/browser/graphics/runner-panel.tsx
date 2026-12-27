import { styled } from 'styled-components';
import { render } from '../render';
import ThemeProvider from './components/theme-provider';
import Timer from './components/timer';
import { useReplicant } from '@nodecg/react-hooks';
import { DonationsToRead, Reader } from 'src/types/generated';
import { klona as clone } from 'klona/json';
import type { MouseEvent } from 'react';

const Container = styled.div`
  text-align: center;
  width: 100%;
  height: 100%;
  text-shadow: black 2px 2px 8px;
  color: white;
  position: absolute;
  top: 0;
  left: 0;
`;

const DonationsContainer = styled.div`
  width: 100%;
  margin-top: 10px;
  font-size: 28px;
  line-height: 30px;
  padding-bottom: 1px;
`;

const App = () => {
  const [readerAlert = false] = useReplicant<boolean, boolean>('readerAlert', {
    defaultValue: false,
  });
  const [donationsToRead = []] = useReplicant<DonationsToRead, DonationsToRead>('donationsToRead', {
    defaultValue: [],
  });
  const [reader] = useReplicant<Reader | undefined, Reader | undefined>('reader', {
    defaultValue: undefined,
  });

  const topDonationAmount = () => {
    if (donationsToRead.length) {
      const sorted = clone(donationsToRead).sort((a, b) => {
        return b.amount - a.amount;
      });
      return `${sorted[0]!.amount.toFixed(2)} zł`;
    } else {
      return '0.00 zł';
    }
  };

  const backgroundColor = () => {
    if (readerAlert) {
      return '#357C3C';
    } else {
      return 'black';
    }
  };

  return (
    <ThemeProvider>
      <Container
        onClick={(event: MouseEvent<HTMLDivElement>) => {
          event.currentTarget.requestFullscreen();
        }}
        style={{ backgroundColor: backgroundColor() }}>
        <div id="run-container">
          <Timer fontSize={46} />
        </div>
        <DonationsContainer>
          {readerAlert && <p>Czytający chce coś powiedzieć</p>}
          <p>Donacje oczekujące na przeczytanie: {donationsToRead.length}</p>
          <p>Największa donacja: {topDonationAmount()}</p>
          <br />
          {reader && (
            <p>
              Obecny czytający: {reader.name} {reader.pronouns && <>({reader.pronouns})</>}
            </p>
          )}
        </DonationsContainer>
      </Container>
    </ThemeProvider>
  );
};

render(<App />);
