import styled from 'styled-components';
import { useState, useEffect, type JSX } from 'react';
import GenericMessage from '../omnibar/ticker/generic-message';
import Milestones from '../omnibar/ticker/milestones';
import Clock from '../clock';
import { useReplicant } from '@nodecg/react-hooks';

const OmnibarContainer = styled.div`
  width: 100%;
  height: 50px;
  background-color: #e6e6e6;
  color: rgb(60, 60, 60);
  display: flex;
  justify-content: space-between;
  align-content: space-between;
`;

export const BreakOmnibar = () => {
  return (
    <OmnibarContainer>
      <Ticker />
      <Clock />
    </OmnibarContainer>
  );
};

const TickerContainer = styled.div`
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

const Ticker = () => {
  const [currentElement, setCurrentElement] = useState<React.JSX.Element | undefined>(undefined);
  const [timestamp, setTimestamp] = useState(Date.now());
  const [omnibarTextReplicant = []] = useReplicant<string[], string[]>('omnibarTextList', {
    defaultValue: [],
  });
  const [omnibarEnableBids = false] = useReplicant<boolean, boolean>('omnibarEnableBids', {
    defaultValue: false,
  });
  const [omnibarEnableMilestones = false] = useReplicant<boolean, boolean>(
    'omnibarEnableMilestones',
    { defaultValue: false },
  );
  const [omnibarEnableNextRuns = false] = useReplicant<boolean, boolean>('omnibarEnableNextRuns', {
    defaultValue: false,
  });
  const [omnibarEnablePrizes = false] = useReplicant<boolean, boolean>('omnibarEnablePrizes', {
    defaultValue: false,
  });

  let currentComponentIndex = 0;
  let messageTypes: JSX.Element[] = [];

  function genericMsg(message: string) {
    return <GenericMessage message={message} onEnd={showNextElement} />;
  }

  function showNextElement() {
    console.log('SHOWING NEXT MESSAGE');
    currentComponentIndex += 1;
    if (currentComponentIndex >= messageTypes.length) {
      currentComponentIndex = 0;
    }
    setNewElement();
  }

  function setNewElement() {
    setTimestamp(Date.now());
    setCurrentElement(messageTypes[currentComponentIndex]);
  }

  useEffect(() => {
    messageTypes.splice(0, messageTypes.length);

    omnibarTextReplicant?.forEach((text) => messageTypes.push(genericMsg(text)));

    if (omnibarEnableMilestones) {
      messageTypes.push(<Milestones onEnd={showNextElement} />);
    } else if (messageTypes.includes(<Milestones onEnd={showNextElement} />)) {
      messageTypes.splice(messageTypes.indexOf(<Milestones onEnd={showNextElement} />), 1);
    }

    currentComponentIndex =
      currentComponentIndex > messageTypes.length ? messageTypes.length - 1 : currentComponentIndex;
    setNewElement();
  }, [
    omnibarTextReplicant,
    omnibarEnableBids,
    omnibarEnableMilestones,
    omnibarEnableNextRuns,
    omnibarEnablePrizes,
  ]);

  return (
    <TickerContainer>
      <span key={timestamp}>{currentElement}</span>
    </TickerContainer>
  );
};

export default BreakOmnibar;
