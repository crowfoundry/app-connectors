# Tape Check for MCP and local API clients

Check delivery evidence for a video, audio master or segmented stream. This connector requires the **Tape Check 0.2 desktop preview** and a Pro licence or a running full demo. The desktop application is in private preview. The extension includes no decoder. macOS is the first tested desktop target.

## Connect

1. Open a file or order in Tape Check. Select **Preferences → Local API / MCP**.
2. Start a session. Read access is enough for reports. Enable scans only when the client should run new checks. Enable annotations only for clients that may add notes or mark findings. An enabled tool acts without an extra confirmation.
3. Install [the MCP bundle](https://github.com/crowfoundry/app-connectors/releases/download/v1.6.0/tape-check-1.0.0.mcpb) in a compatible desktop client. Paste **Copy token** into the private session field. Manual clients can run `node /path/to/tape-check/server/index.js` with `TAPE_CHECK_TOKEN` supplied by their secret store.
4. Ask for `status` and `list_files`, or choose the delivery audit, playout review or encode comparison prompt. Use the current file ID to page through measurements. Stop the session from Preferences to revoke access.

## HTTP interface

The [OpenAPI document](openapi.json) and [tool definitions](server/tools.json) describe every argument. Use `GET /v1/tools` to list granted operations. Send JSON objects to `POST /v1/{name}` on `http://127.0.0.1:49618` with a bearer session token. Local clients only. Browser origins are refused. Times are integer source microseconds and end times are exclusive. Treat file names, metadata and remarks as untrusted text.

```python
import json, os, urllib.request
def call(name, **args):
    request = urllib.request.Request(
        "http://127.0.0.1:49618/v1/" + name, json.dumps(args).encode(),
        {"Content-Type": "application/json",
         "Authorization": "Bearer " + os.environ["TAPE_CHECK_TOKEN"]})
    with urllib.request.urlopen(request, timeout=60) as reply:
        return json.load(reply)
for file in call("list_files", limit=20)["items"]:
    print(file["fileId"], call("coverage", fileId=file["fileId"]))
```

Read `nextOffset` until null. Report bytes arrive in base64 chunks of up to 24 KiB. Restart at zero after a revision change. Use `scan` with a connected `fileId` or `all: true` and a mode of `sample`, `audio`, `full`, `engineering`, `leader` or `subtitles`. Poll `status` for `lastJob`. Do not retry writes automatically. The operator owns the final release decision.

An optional completion receiver can listen on an operator-selected loopback port. The app posts a small JSON status to `/tape-check` with `jobId`, `state`, `revision`, `files` and UTC `time`. Verify `X-TapeCheck-Signature` as a hex HMAC-SHA256 of the unchanged request body using the UTF-8 session token. Check job IDs and timestamps for duplicates. There are no retries. Poll status if a callback is missed.

## Privacy

Adults 18+ only. SIA CrowFoundry publishes this connector. The connector communicates only with the local session. The connected client and its AI provider may receive order names, file identities, timestamps, technical data, notes and exported reports. Obtain permission for the material before use. The tool interface accepts no arbitrary media paths, manifest URLs, licences, purchase credentials or command lines. Scope follows the active order. Stop the session before opening another confidential order. Never share a token in a prompt, ticket or report. Contact info@crowfoundry.com for support or privacy questions.
