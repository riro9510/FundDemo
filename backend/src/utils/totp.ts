import { generateSecret as createSecret, generateURI, verifySync } from 'otplib';

const ISSUER = 'FundDemo';
const WINDOW = 1;
const STEP_SECONDS = 30;

export function generateSecret() {
  return createSecret();
}

export function buildOtpAuthUrl(email: string, secret: string) {
  return generateURI({
    issuer: ISSUER,
    label: email,
    secret,
  });
}

export function verifyToken(token: string, secret: string) {
  if (!/^\d{6}$/.test(token)) return false;
  const result = verifySync({
    secret,
    token,
    epochTolerance: WINDOW * STEP_SECONDS,
  });
  return result.valid;
}
