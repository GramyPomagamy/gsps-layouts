import { useReplicant } from '@nodecg/react-hooks';
import styled from 'styled-components';
import { AutoTextSize } from 'auto-text-size';
import { RunDataActiveRun } from 'speedcontrol/src/types/schemas';

const GameInfoContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-left: 3px;
  margin-right: 3px;
  text-align: center;
`;

const Game = styled.span`
  font-weight: 700;
  margin-bottom: 3px;
`;
const Category = styled.span`
  font-size: 0.7em;
  font-weight: 500;
`;

const RunInfo = ({
  fontSize,
  hideSecondaryGameInfo = false,
}: {
  fontSize: number;
  hideSecondaryGameInfo?: boolean;
}) => {
  const [activeRun] = useReplicant<RunDataActiveRun | undefined, RunDataActiveRun | undefined>(
    'runDataActiveRun',
    { defaultValue: undefined, bundle: 'nodecg-speedcontrol' },
  );
  let runInfo: String[] = [];
  if (activeRun?.category) runInfo.push(activeRun.category);
  if (activeRun?.system) runInfo.push(activeRun.system);
  return (
    <GameInfoContainer className="shadow">
      {activeRun && (
        <>
          <Game>
            <AutoTextSize
              style={{ marginLeft: 'auto', marginRight: 'auto' }}
              maxFontSizePx={fontSize}
              mode="box">
              {activeRun.game}
            </AutoTextSize>
          </Game>
          {!hideSecondaryGameInfo && (
            <Category>
              <AutoTextSize
                style={{ marginLeft: 'auto', marginRight: 'auto' }}
                maxFontSizePx={fontSize * 0.7}
                mode="box">
                {runInfo.join(' - ')}
              </AutoTextSize>
            </Category>
          )}
        </>
      )}
    </GameInfoContainer>
  );
};

export default RunInfo;
