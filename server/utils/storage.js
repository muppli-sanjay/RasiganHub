// Where movie posters live.
//  - A private Backblaze B2 bucket when the B2_* variables are set (use this in production:
//    the disk of hosts like Render is wiped on every restart/redeploy).
//  - The local public/uploads folder otherwise (fine for local development).
//
// What the database stores in Movie.image:
//  - local file:  "1743171729369-inception.jpg"          (the file name, as before)
//  - B2 file:     "/media/uploads/1743171729369-inception.jpg"
// The bucket is private. Pages point at "/media/..." on this server, and the route in
// movieController.media redirects to a temporary signed B2 URL, so the keys never leave the server.
const fs = require('fs');
const path = require('path');

const FOLDER = 'uploads';
const MEDIA_PREFIX = '/media/';

const { B2_KEY_ID, B2_APPLICATION_KEY, B2_BUCKET, B2_ENDPOINT } = process.env;

const enabled = Boolean(B2_KEY_ID && B2_APPLICATION_KEY && B2_BUCKET && B2_ENDPOINT);
// accept the endpoint with or without "https://" (the Backblaze page shows it without)
const endpoint = enabled ? `https://${B2_ENDPOINT.trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '')}` : '';
const region = enabled ? (endpoint.match(/s3\.([^.]+)\.backblazeb2\.com/) || [])[1] || 'us-west-004' : '';

const localDir = path.join(__dirname, '..', '..', 'public', FOLDER);

// The AWS SDK is only loaded when B2 is used.
let client;
let sdk;
const getSdk = () => { sdk = sdk || require('@aws-sdk/client-s3'); return sdk; };
const getClient = () => {
  if (!client) {
    client = new (getSdk().S3Client)({
      region,
      endpoint,
      credentials: { accessKeyId: B2_KEY_ID, secretAccessKey: B2_APPLICATION_KEY },
      // B2 doesn't support the extra checksums newer SDK versions add by default
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
    });
  }
  return client;
};
const send = (Command, input) => getClient().send(new (getSdk()[Command])({ Bucket: B2_BUCKET, ...input }));

// A bucket key is only accepted if it is inside our folder and has no path tricks.
const validKey = (key) => enabled && typeof key === 'string'
  && key.startsWith(`${FOLDER}/`) && !key.includes('..') && !key.endsWith('/');

// Turns a stored database value ("/media/uploads/x.jpg") into a bucket key, or null.
const keyFor = (value) => {
  if (typeof value !== 'string' || !value.startsWith(MEDIA_PREFIX)) return null;
  let key;
  try { key = decodeURIComponent(value.slice(MEDIA_PREFIX.length).split('?')[0]); } catch { return null; }
  return validKey(key) ? key : null;
};

// Saves an express-fileupload file and returns the value to store in the database.
const saveUpload = async (file) => {
  if (!file || !file.mimetype || !file.mimetype.startsWith('image/')) {
    throw new Error('Please upload an image file (JPG, PNG, WebP or similar).');
  }
  // timestamp keeps names unique; odd characters are replaced so URLs stay clean
  const name = `${Date.now()}-${path.basename(file.name).replace(/[^\w.-]/g, '-')}`;

  if (!enabled) {
    await fs.promises.mkdir(localDir, { recursive: true });
    await file.mv(path.join(localDir, name));
    return name;
  }

  const key = `${FOLDER}/${name}`;
  await send('PutObjectCommand', {
    Key: key,
    Body: file.data,
    ContentType: file.mimetype,
    CacheControl: 'public, max-age=31536000, immutable',
  });
  return `${MEDIA_PREFIX}${key}`;
};

// B2 keeps old versions: a plain delete only hides the file and it still uses storage.
// So delete every version (and hide marker) of the key to really free the space.
const purgeKey = async (key) => {
  let found = false;
  let keyMarker;
  let versionMarker;
  do {
    const page = await send('ListObjectVersionsCommand', { Prefix: key, KeyMarker: keyMarker, VersionIdMarker: versionMarker });
    const items = [...(page.Versions || []), ...(page.DeleteMarkers || [])].filter((v) => v.Key === key);
    for (const v of items) {
      found = true;
      await send('DeleteObjectCommand', { Key: key, VersionId: v.VersionId });
    }
    keyMarker = page.IsTruncated ? page.NextKeyMarker : undefined;
    versionMarker = page.IsTruncated ? page.NextVersionIdMarker : undefined;
  } while (keyMarker);
  if (!found) await send('DeleteObjectCommand', { Key: key });
};

// Deletes a poster given the value saved in Movie.image. Never throws.
const removeUpload = async (value) => {
  if (!value || typeof value !== 'string') return;
  try {
    if (value.startsWith(MEDIA_PREFIX)) {
      const key = keyFor(value);
      if (key) await purgeKey(key);
      return;
    }
    // a plain file name: a local poster
    await fs.promises.unlink(path.join(localDir, path.basename(value))).catch(() => {});
  } catch (err) {
    console.error('Storage: could not delete', value, err.message);
  }
};

// Temporary signed download URL for a bucket key, or null if the key is not one of ours.
// The signing time is rounded down to the start of the day, so a file gets the same URL all day
// (browsers can cache it) and every URL stays valid for at least 2 more days.
const DAY = 24 * 60 * 60 * 1000;
const urlCache = new Map();
const signedUrlForKey = async (key) => {
  if (!validKey(key)) return null;
  const day = Math.floor(Date.now() / DAY);
  const hit = urlCache.get(key);
  if (hit && hit.day === day) return hit.url;
  const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
  const url = await getSignedUrl(getClient(), new (getSdk().GetObjectCommand)({ Bucket: B2_BUCKET, Key: key }), {
    expiresIn: 3 * 24 * 60 * 60,
    signingDate: new Date(day * DAY),
  });
  if (urlCache.size > 5000) urlCache.clear();
  urlCache.set(key, { day, url });
  return url;
};

// Used by the views: the address a browser should load a poster from.
const posterSrc = (image) => {
  if (!image) return '';
  if (image.startsWith(MEDIA_PREFIX)) return encodeURI(image);
  return `/${FOLDER}/${encodeURIComponent(image)}`;
};

module.exports = { b2Enabled: enabled, saveUpload, removeUpload, signedUrlForKey, posterSrc };