import {
  BASE_RETRY_DELAY_MS,
  MAX_RETRY_DELAY_MS,
  RETRY_JITTER_MS,
} from "../constants/queue.constants.js";


export function calculateRetryDelay(attempts) {
  const exponentialDelay =
    BASE_RETRY_DELAY_MS * Math.pow(2, attempts - 1);

  const jitter = Math.floor(Math.random() * RETRY_JITTER_MS);

  return Math.min(exponentialDelay + jitter, MAX_RETRY_DELAY_MS);
}