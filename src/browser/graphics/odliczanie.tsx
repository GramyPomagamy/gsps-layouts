import { render } from '../render';
import defaultLogo from './img/GSPS_LOGO.png';
import mainBg from './img/main-background.png';
import transparentBg from './img/gradient_transparent.png';
import styled from 'styled-components';
import Song from './components/przerwa/song';
import { useRef } from 'react';
import { useReplicant } from '@nodecg/react-hooks';
import { Countdown, CountdownRunning } from 'src/types/generated';
import ThemeProvider from './components/theme-provider';
import { Asset } from 'src/types/custom';

const LayoutContainer = styled.div<{ useTransparentBackgrounds: boolean }>`
  width: 1920px;
  height: 1030px;
  background-image: url(${(props) => (props.useTransparentBackgrounds ? transparentBg : mainBg)});
  margin: 0;
  padding: 0;
`;

const LogoFlex = styled.div`
  position: fixed;
  display: flex;
  top: 20px;
  right: 20px;
  align-content: center;
  justify-content: flex-end;
`;

const CountdownDiv = styled.div`
  font-size: 96px;
  width: 100%;
  text-align: center;
  position: fixed;
  top: 750px;
  font-variant-numeric: tabular-nums;
`;

const Logo = styled.img`
  width: 576px;
  height: auto;
`;

export const Odliczanie = () => {
  const [countdown] = useReplicant<Countdown | undefined, Countdown | undefined>('countdown', {
    defaultValue: undefined,
  });
  const [countdownRunning = false] = useReplicant<CountdownRunning, CountdownRunning>(
    'countdownRunning',
    { defaultValue: false },
  );
  const [useTransparentBackgrounds = true] = useReplicant<boolean, boolean>(
    'useTransparentBackgrounds',
    { defaultValue: true },
  );
  const [logoAssets = []] = useReplicant<Asset[], Asset[]>('assets:logo', { defaultValue: [] });
  const countdownRef = useRef(null);

  let logo = defaultLogo;

  if (logoAssets.length > 0) {
    logo = logoAssets[0]!.url;
  }

  return (
    <ThemeProvider>
      <LayoutContainer useTransparentBackgrounds={useTransparentBackgrounds}>
        <LogoFlex>
          <Logo src={logo} />
        </LogoFlex>
        <CountdownDiv ref={countdownRef}>
          {countdown && countdownRunning && <span className="shadow">{countdown.formatted}</span>}
        </CountdownDiv>
        <Song top={20} left={20} />
      </LayoutContainer>
    </ThemeProvider>
  );
};

render(<Odliczanie />);
