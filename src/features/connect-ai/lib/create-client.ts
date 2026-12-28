import { AiConnect } from "@tensorpass/aiconnect";

import { SIGN_IN_PATH } from "@/shared/config";

/**
 * TensorPass's free answers stay off: a visitor gets 3 a day, and one review
 * takes far more than that, so it would stop half way.
 */
export const createClient = (): AiConnect =>
  new AiConnect({
    siteKey: process.env.NEXT_PUBLIC_TENSORPASS_SITE_KEY || undefined,
    freeAnswers: false,
    signInCallback: SIGN_IN_PATH,
  });
