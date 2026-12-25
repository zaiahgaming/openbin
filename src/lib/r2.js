import crypto from 'node:crypto';

function getR2Config() {
  const accountId = (process.env.R2_ACCOUNT_ID || '').trim();
  const accessKeyId = (process.env.R2_ACCESS_KEY_ID || '').trim();
  const secretAccessKey = (process.env.R2_SECRET_ACCESS_KEY || '').trim();
  const bucket = (process.env.R2_BUCKET || '').trim();
  const publicUrl = (process.env.R2_PUBLIC_URL || '').trim().replace(/\/+$/, '');
  return { accountId, accessKeyId, secretAccessKey, bucket, publicUrl };
}

export function isR2Enabled() {
  const c = getR2Config();
  return Boolean(c.accountId && c.accessKeyId && c.secretAccessKey && c.bucket && c.publicUrl);
}

function sha256Hex(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hmac(key, data) {
  return crypto.createHmac('sha256', key).update(data).digest();
}

function encodeS3Path(key) {
  return key
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
}

function signR2Request({ method, key, payload, contentType, cacheControl }) {
  const { accountId, accessKeyId, secretAccessKey, bucket } = getR2Config();
  const host = `${accountId}.r2.cloudflarestorage.com`;
  const canonicalUri = `/${encodeURIComponent(bucket)}/${encodeS3Path(key)}`;
  const region = 'auto';
  const service = 's3';

  const now = new Date();
  const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const payloadHash = sha256Hex(payload || '');

  const headers = {
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate
  };
  if (contentType) headers['content-type'] = contentType;
  if (cacheControl) headers['cache-control'] = cacheControl;

  const sortedHeaderKeys = Object.keys(headers).sort();
  const canonicalHeaders = sortedHeaderKeys.map((k) => `${k}:${String(headers[k]).trim()}\n`).join('');
  const signedHeaders = sortedHeaderKeys.join(';');

  const canonicalRequest = [
    method,
    canonicalUri,
    '',
    canonicalHeaders,
    signedHeaders,
    payloadHash
  ].join('\n');

  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    'AWS4-HMAC-SHA256',
    amzDate,
    credentialScope,
    sha256Hex(canonicalRequest)
  ].join('\n');

  const kDate = hmac(`AWS4${secretAccessKey}`, dateStamp);
  const kRegion = hmac(kDate, region);
  const kService = hmac(kRegion, service);
  const kSigning = hmac(kService, 'aws4_request');
  const signature = crypto.createHmac('sha256', kSigning).update(stringToSign).digest('hex');

  const authorization = `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
  const url = `https://${host}${canonicalUri}`;
  return { url, headers: { ...headers, authorization } };
}

export async function r2PutObject(key, buffer, { contentType = 'application/octet-stream', cacheControl = 'public, max-age=31536000, immutable' } = {}) {
  const { publicUrl } = getR2Config();
  const { url, headers } = signR2Request({
    method: 'PUT',
    key,
    payload: buffer,
    contentType,
    cacheControl
  });
  const res = await fetch(url, {
    method: 'PUT',
    headers,
    body: buffer
  });
  if (!res.ok) {
    const msg = await res.text().catch(() => '');
    throw new Error(`R2 upload failed (${res.status}): ${msg.slice(0, 200)}`);
  }
  return {
    key,
    url: `${publicUrl}/${encodeS3Path(key)}`
  };
}

export async function r2DeleteObject(key) {
  if (!key) return;
  const { url, headers } = signR2Request({
    method: 'DELETE',
    key,
    payload: ''
  });
  const res = await fetch(url, {
    method: 'DELETE',
    headers
  });
  if (!res.ok && res.status !== 404) {
    const msg = await res.text().catch(() => '');
    throw new Error(`R2 delete failed (${res.status}): ${msg.slice(0, 200)}`);
  }
}
