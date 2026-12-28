import { get } from './util/nodecg';
import { TaggedLogger } from './util/tagged-logger';
import { USER_AGENT } from './util/user-agent';
import io from 'socket.io-client';

const nodecg = get();
const config = nodecg.bundleConfig.highlighter;

const log = new TaggedLogger('highlighter');

function makeHighlight(source: 'manual' | 'remote') {
  if (!config.enabled) {
    log.error('Robienie highlightów jest obecnie wyłączone w konfiguracji');
    return;
  }

  nodecg.sendMessage('highlightMarked', { source });
}

nodecg.listenFor('makeHighlight', () => makeHighlight('manual'));

if (config.remote && config.remote.enabled) {
  const socket = io(config.remote.url!, {
    extraHeaders: { 'User-Agent': USER_AGENT },
  });
  let loggedXhrPollError = false;

  socket.on('connect', () => {
    log.info(`Podłączono do socketa highlightera na ${config.remote!.url!}`);
    loggedXhrPollError = false;
  });

  socket.on('connect_error', (err: { message: string }) => {
    if (err.message === 'xhr poll error') {
      if (loggedXhrPollError) {
        return;
      }

      loggedXhrPollError = true;
    }

    log.error('Highlighter socket connect_error:', err);
  });

  socket.on('highlight', () => {
    makeHighlight('remote');
  });
}
