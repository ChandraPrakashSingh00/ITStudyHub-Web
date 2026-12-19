// Direct UPI: the student pays the site's own UPI ID (QR code or UPI app), then enters the UTR number.
// No payment gateway tells us about the money, so an admin checks every payment before the plan starts.
// Needs UPI_ID (e.g. college@okhdfcbank). UPI_NAME is the name shown in the student's UPI app.

const UPI_ID_FORMAT = /^[a-z0-9._-]{2,256}@[a-z][a-z0-9.]{1,63}$/i;
const UTR_FORMAT = /^\d{12}$/;

export const upiId = () => (process.env.UPI_ID ?? '').trim();
export const upiName = () => (process.env.UPI_NAME ?? '').trim() || 'ITStudyHub';
export const upiEnabled = () => UPI_ID_FORMAT.test(upiId());

// amount in paise. The "@" of the UPI ID stays as it is: some apps do not accept %40.
export function upiLink({ amount, note }) {
  const params = { pn: upiName(), am: (amount / 100).toFixed(2), cu: 'INR', tn: note };
  const query = Object.entries(params).map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
  return `upi://pay?pa=${upiId()}&${query.join('&')}`;
}

// "4123 4567 8901" -> "412345678901", or null when it is not a 12-digit UTR
export function cleanUtr(value) {
  const utr = String(value ?? '').replace(/\s/g, '');
  return UTR_FORMAT.test(utr) ? utr : null;
}
