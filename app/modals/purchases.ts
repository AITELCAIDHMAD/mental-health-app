import Purchases, { LOG_LEVEL } from "react-native-purchases";

let initialized = false;

export const initPurchases = async () => {
  if (initialized) return;
  Purchases.setLogLevel(LOG_LEVEL.VERBOSE);

  // Correctly pass the apiKey as a string (not an object) depending on platform
  let apiKey = "";

  apiKey = "appl_rddOtDpcYsUXNtUCWvcsHjeHozF";

  if (apiKey) {
    await Purchases.configure({ apiKey });
  }

  initialized = true;
};
