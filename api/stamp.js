export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(200).send('HMA Vercel OpenTimestamps Gateway Active');
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const hash = (body.hash || '').trim();

    if (!/^[a-fA-F0-9]{64}$/.test(hash)) {
      return res.status(400).json({ error: 'Invalid SHA-256 hash' });
    }

    const hashBytes = Buffer.from(hash, 'hex');
    const calendars = [
      'https://opentimestamps.org',
      'https://opentimestamps.org',
    ];

    let calBuffer = null;
    for (const url of calendars) {
      try {
        const resp = await fetch(url, {
          method: 'POST',
          headers: {
            'Accept': 'application/vnd.opentimestamps.v1',
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: hashBytes,
        });
        if (resp.ok) {
          calBuffer = Buffer.from(await resp.arrayBuffer());
          break;
        }
      } catch (e) {}
    }

    if (!calBuffer) {
      return res.status(502).json({ error: 'OpenTimestamps calendars unavailable' });
    }

    const header = Buffer.from([
      0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73,
      0x00, 0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
      0x01,
      0x08,
    ]);

    const otsFile = Buffer.concat([header, hashBytes, calBuffer]);

    res.setHeader('Content-Type', 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${hash.slice(0, 12)}.ots"`);
    return res.status(200).send(otsFile);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}

