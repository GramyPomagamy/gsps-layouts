import type { Donation } from '../types/custom';
import needle from 'needle';
import { plnFormatter } from '../utils/format-pln';
import type { Configschema } from '../types/generated/configschema';
import io from 'socket.io-client';
import { TaggedLogger } from './util/tagged-logger';
import { USER_AGENT } from './util/user-agent';
import { get } from './util/nodecg';
import { AutoUpdateTotal, Total } from 'src/types/generated';

const nodecg = get();
const totalLog = new TaggedLogger('total');
const config = nodecg.bundleConfig.tracker;
const rootURL = config!.rootURL;
const eventID = config!.eventID;
const socketConfig = (nodecg.bundleConfig as Configschema).donationSocket;
const TOTAL_URL = `${rootURL}/${eventID}?json`;
const totalReplicant = nodecg.Replicant<Total>('total');
const autoUpdateTotalReplicant = nodecg.Replicant<AutoUpdateTotal>('autoUpdateTotal');

autoUpdateTotalReplicant.on('change', (newVal) => {
  if (newVal) {
    totalLog.info('Automatic updating of donation total enabled');
    manuallyUpdateTotal();
  } else {
    totalLog.warn('Automatic updating of donation total DISABLED');
  }
});

if (socketConfig.enabled) {
  const socket = io(socketConfig.url!, {
    extraHeaders: { 'User-Agent': USER_AGENT },
  });
  let loggedXhrPollError = false;

  socket.on('connect', () => {
    totalLog.info('Connected to donation socket', socketConfig.url!);
    loggedXhrPollError = false;
  });

  socket.on('connect_error', (err: { message: string }) => {
    if (err.message === 'xhr poll error') {
      if (loggedXhrPollError) {
        return;
      }

      loggedXhrPollError = true;
    }

    totalLog.error('Donation socket connect_error:', err);
  });

  // Get initial data, then listen for donations.
  updateTotal().then(() => {
    socket.on('donation', (data: Donation) => {
      if (!data || !data.rawAmount) {
        return;
      }

      const donation = formatDonation(data.rawAmount, data.newTotal);

      if (autoUpdateTotalReplicant.value) {
        totalReplicant.value = {
          raw: donation.rawNewTotal,
          formatted: donation.newTotal,
        };
      }
    });
  });

  socket.on('disconnect', () => {
    totalLog.error('Disconnected from donation socket, can not receive donations!');
  });

  socket.on('error', (err: unknown) => {
    totalLog.error('Donation socket error:', err);
  });
} else {
  totalLog.warn(
    `cfg/${nodecg.bundleName}.json has the donation socket disabled.` +
      '\n\tThis means that we cannot receive new incoming PayPal donations from the tracker,' +
      '\n\tand that donation notifications will not be displayed as a result. The total also will not update.',
  );
}

// Dashboard can invoke manual updates
nodecg.listenFor('updateTotal', () => manuallyUpdateTotal());

nodecg.listenFor('setTotal', ({ type, newValue }) => {
  if (type === 'cash') {
    const raw = parseFloat(newValue.toString());
    totalReplicant.value = {
      raw,
      formatted: plnFormatter.format(raw),
    };
  } else {
    totalLog.error('Unexpected "type" sent to setTotal: "%s"', type);
  }
});

/**
 * Handles manual "updateTotal" requests.
 * @returns {undefined}
 */
function manuallyUpdateTotal() {
  totalLog.info('Aktualizuje kwote');

  updateTotal()
    .then(() => {
      nodecg.sendMessage('total:manuallyUpdated', totalReplicant.value!);
    })
    .catch((error) => {
      totalLog.error('Błąd w ręczej aktualizacji zebranej kwoty: ', error);
    });
}

/**
 * Updates the "total" replicant with the latest value from the GDQ Tracker API.
 * @returns {Promise} - A promise.
 */
async function updateTotal() {
  if (!config.enabled) {
    totalLog.debug('updateTotal called but tracker is disabled');
    throw new Error('Tracker integration is disabled');
  }

  let response;
  try {
    response = await needle('get', TOTAL_URL, {
      headers: { 'User-Agent': USER_AGENT },
      parse_response: false,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    const msg = `Could not get donation total:\n${message}`;
    totalLog.error(msg);
    throw new Error(msg);
  }

  if (response.statusCode !== 200) {
    const msg = `Could not get donation total, response code ${response.statusCode}`;
    totalLog.error(msg);
    throw new Error(msg);
  }

  let stats;
  try {
    stats = JSON.parse(response.body);
  } catch (e) {
    const msg = 'Could not parse total, response not valid JSON';
    totalLog.error(`${msg}:\n\t`, response.body);
    throw new Error(msg);
  }

  const freshTotal = parseFloat(stats.agg.total_amount || 0);

  if (freshTotal === totalReplicant.value!.raw) {
    return false;
  }

  totalReplicant.value = {
    raw: freshTotal,
    formatted: plnFormatter.format(freshTotal),
  };
  return true;
}

/**
 * Formats each donation coming in from the socket repeater, which in turn is receiving them
 * from a Postback URL on the tracker.
 * @param {Number} rawAmount - The numeric amount of the donation.
 * @param {Number} rawNewTotal - The new numeric donation total, including this donation.
 * @returns {{amount: String, rawAmount: Number, newTotal: String, rawNewTotal: Number}} - A formatted donation.
 */
function formatDonation(rawAmount: number, newTotal: number) {
  rawAmount = parseFloat(rawAmount.toString());
  const rawNewTotal = parseFloat(newTotal.toString());

  return {
    amount: plnFormatter.format(rawAmount),
    rawAmount,
    newTotal: plnFormatter.format(rawNewTotal),
    rawNewTotal,
  };
}
