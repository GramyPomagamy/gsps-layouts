import styled from 'styled-components';
import { useReplicant } from '@nodecg/react-hooks';
import { Fragment, useEffect, useState } from 'react';
import {
  type RunDataArray,
  type RunDataActiveRun,
  type RunData,
} from 'speedcontrol/src/types/schemas';
import { formatPlayers } from '../../../format-players';
import moment from 'moment';

const NextRunsContainer = styled.div`
  position: fixed;
  left: 65px;
  top: 120px;
  display: flex;
  flex-direction: column;
  gap: 0px;
`;

const Label = styled.p`
  font-size: 24px;
  font-weight: 700;
  margin: 20px 0 8px 0;
`;

const CurrentRun = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const UpcomingRuns = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
  font-size: 24px;
`;

export const NextRuns = () => {
  const [currentRun] = useReplicant<RunDataActiveRun | undefined, RunDataActiveRun | undefined>(
    'runDataActiveRun',
    { defaultValue: undefined, bundle: 'nodecg-speedcontrol' },
  );
  const [runs = []] = useReplicant<RunDataArray, RunDataArray>('runDataArray', {
    defaultValue: [],
    bundle: 'nodecg-speedcontrol',
  });
  const [upcomingRuns, setUpcomingRuns] = useState<RunData[]>([]);

  useEffect(() => {
    if (typeof currentRun === 'undefined') return;

    const currentRunIndex = runs.findIndex((run) => run.id === currentRun.id);
    if (currentRunIndex > -1) {
      const upcomingRuns = runs.slice(currentRunIndex + 1, currentRunIndex + 4);
      setUpcomingRuns(upcomingRuns);
    }
  }, [currentRun]);

  if (!currentRun || !runs) {
    return null;
  }

  // if difference between current run start time and next run start time is over 6 hours, don't do dynamic time calculation
  const isBehindSchedule = () => {
    if (
      upcomingRuns[0] &&
      upcomingRuns[0].scheduledS &&
      upcomingRuns[0].scheduledS - currentRun.scheduledS! > 21600
    ) {
      return false;
    } else {
      return Date.now() > currentRun.scheduledS! * 1000;
    }
  };

  const now = moment();
  now.add(currentRun.setupTime);
  now.add(currentRun.estimate);
  const calcStartTime = (run: RunData) => {
    const startTime = now.format('HH:mm');
    now.add(run.setupTime);
    now.add(run.estimate);
    return startTime;
  };

  return (
    <NextRunsContainer>
      {currentRun && (
        <>
          <Label>ZA CHWILĘ</Label>
          <CurrentRun style={{ maxWidth: '1170px' }}>
            <div
              className="shadow"
              style={{
                fontSize: '40px',
                fontWeight: 700,
              }}>
              {currentRun.game}
            </div>
            <div className="shadow" style={{ fontSize: '26px', fontWeight: 500, marginTop: '2px' }}>
              {currentRun.category}
            </div>
            <div className="shadow" style={{ fontSize: '26px', fontWeight: 500, marginTop: '2px' }}>
              {formatPlayers(currentRun)}
            </div>
          </CurrentRun>
        </>
      )}
      {upcomingRuns && upcomingRuns.length > 0 && (
        <Fragment>
          <Label>NASTĘPNIE</Label>
          <UpcomingRuns>
            {upcomingRuns.map((run) => {
              if (!run.customData['hideOnStream']) {
                return (
                  <div
                    key={run.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      gap: '15px',
                    }}>
                    <div style={{ fontSize: '1.1em', fontVariantNumeric: 'tabular-nums' }}>
                      {(() => {
                        if (isBehindSchedule()) {
                          return <>{calcStartTime(run)}</>;
                        } else {
                          // need to do this for runs without a start time on oengus to show their time properly
                          calcStartTime(run);
                          return <>{moment(run.scheduled).format('HH:mm')}</>;
                        }
                      })()}
                    </div>
                    <div
                      className="shadow"
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        maxWidth: '1090px',
                      }}>
                      <div style={{ fontSize: '1.1em' }}>{run.game}</div>
                      <p style={{ marginTop: '5px', fontWeight: 500, fontSize: '0.9em' }}>
                        {run.category}
                      </p>
                    </div>
                  </div>
                );
              } else {
                // needs to be done to have the time calculations be correct even with the run hidden
                calcStartTime(run);
                return <></>;
              }
            })}
          </UpcomingRuns>
        </Fragment>
      )}
    </NextRunsContainer>
  );
};

export default NextRuns;
