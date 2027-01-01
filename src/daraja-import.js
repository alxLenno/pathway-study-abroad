export function parseDarajaImport(text, origin) {
  if (typeof text !== 'string' || text.length > 12000) throw Error('Choose a Daraja settings file smaller than 12 KB.');
  let file;
  try { file = JSON.parse(text); } catch { throw Error('Choose a valid Daraja JSON settings file.'); }
  if (file?.format !== 'gg-consult-daraja-v1' || !file.daraja || typeof file.daraja !== 'object') throw Error('This is not a GG Consult Daraja settings file.');
  const values = {};
  for (const key of ['consumerKey', 'consumerSecret', 'passkey', 'shortcode', 'partyB', 'mode', 'transactionType']) {
    const value = file.daraja[key];
    if (typeof value !== 'string' || value.length > 2000 || /[\r\n]/.test(value)) throw Error('The Daraja settings file contains an invalid field.');
    values[key] = value.trim();
  }
  if (!['sandbox', 'live'].includes(values.mode) || !['CustomerPayBillOnline', 'CustomerBuyGoodsOnline'].includes(values.transactionType) || !/^\d{5,10}$/.test(values.shortcode) || values.partyB && !/^\d{5,10}$/.test(values.partyB) || !values.consumerKey || !values.consumerSecret || !values.passkey) throw Error('The Daraja settings file is incomplete or invalid.');
  // Never enable a method or trust a callback destination supplied by a file.
  return { ...values, enabled: false, callbackBase: new URL(origin).origin };
}
