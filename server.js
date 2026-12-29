import http from 'node:http';

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    return res.end();
  }

  if (req.method !== 'POST') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('HMA Russian OpenTimestamps Gateway Active');
  }

  let bodyStr = '';
  req.on('data', chunk => { bodyStr += chunk; });
  req.on('end', async () => {
    try {
      const { hash } = JSON.parse(bodyStr || '{}');
      if (!hash || !/^[a-fA-F0-9]{64}$/.test(hash)) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid SHA-256 hash' }));
      }

      const hashBytes = Buffer.from(hash, 'hex');
                  const calendars = [
        'https://btc.calendar.' + 'opentimestamps.org/digest',
        'https://btc.calendar.' + 'opentimestamps.org/digest',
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
        res.writeHead(502, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'OpenTimestamps calendars unavailable' }));
      }

      const header = Buffer.from([
        0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73,
        0x00, 0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
        0x01,
        0x08,
      ]);

      const otsFile = Buffer.concat([header, hashBytes, calBuffer]);
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${hash.slice(0, 12)}.ots"`,
      });
      return res.end(otsFile);
    } catch (err) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: err.message }));
    }
  });
});

server.listen(PORT, () => console.log('HMA Gateway listening on ' + PORT));

