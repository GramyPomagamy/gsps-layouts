import styled from 'styled-components';
import { useReplicant } from '@nodecg/react-hooks';

const Main = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
`;

const Player = styled.div`
  background-color: #5f3ac2;
  color: white;
  font-size: 28px;
  padding: 5px 0 5px 0;
  width: 100%;
`;

const Guide = styled.div`
  background-color: #35216b;
  color: white;
  font-size: 24px;
  padding: 5px 0 5px 0;
  width: 100%;
`;

const CommentatorsLabel = styled.div`
  background-color: #5f3ac2;
  width: 30%;
  font-size: 18px;
  padding: 7px 0 5px 0;
`;

const GuideContainer = styled.div`
  display: flex;
  flex-direction: row;
  width: 100%;
`;

export const PlayerInfo = () => {
  const [currentPlayer = ''] = useReplicant<string, string>('gtaCurrentPlayer', {
    defaultValue: '',
  });
  const [currentGuide = ''] = useReplicant<string, string>('gtaCurrentGuide', { defaultValue: '' });
  return (
    <Main>
      <Player>
        <span style={{ alignSelf: 'center' }}>{currentPlayer}</span>
      </Player>
      <GuideContainer>
        <CommentatorsLabel>
          <span style={{ alignSelf: 'center' }}>Hołowczyc:</span>
        </CommentatorsLabel>
        <Guide>
          <span>{currentGuide}</span>
        </Guide>
      </GuideContainer>
    </Main>
  );
};
