exports.handler = async function (event) {
  const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type"
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: cors, body: "" };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const hashHex = (body.hash || "").trim().toLowerCase();

    if (!/^[0-9a-f]{64}$/.test(hashHex)) {
      return {
        statusCode: 400,
        headers: { ...cors, "Content-Type": "application/json" },
        body: JSON.stringify({ ok: false, error: "Invalid SHA-256" })
      };
    }

    const digestBytes = Buffer.from(hashHex, "hex");
    const calUrl = "https://" + "alice.btc.calendar.opentimestamps.org/digest";

    const otsRes = await fetch(calUrl, {
      method: "POST",
      headers: {
        "Accept": "application/vnd.opentimestamps.v1",
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: digestBytes
    });

    if (!otsRes.ok) {
      throw new Error("Calendar status: " + otsRes.status);
    }

    const tsBuf = Buffer.from(await otsRes.arrayBuffer());
    const header = Buffer.from([
      0x00, 0x4f, 0x70, 0x65, 0x6e, 0x54, 0x69, 0x6d, 0x65, 0x73, 0x74, 0x61, 0x6d, 0x70, 0x73,
      0x00, 0x00, 0x50, 0x72, 0x6f, 0x6f, 0x66, 0x00, 0xbf, 0x89, 0xe2, 0xe8, 0x84, 0xe8, 0x92, 0x94,
      0x01, 0x08
    ]);

    const fullFile = Buffer.concat([header, digestBytes, tsBuf]);

    return {
      statusCode: 200,
      headers: { ...cors, "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: true,
        otsBase64: fullFile.toString("base64")
      })
    };
  } catch (err) {
    return {
      statusCode: 500,
      headers: { ...cors, "Content-Type": "application/json" },
      body: JSON.stringify({ ok: false, error: err.message })
    };
  }
};

