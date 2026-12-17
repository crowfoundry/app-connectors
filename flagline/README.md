# Flagline for Mac

Use a local MCP client to check Bluetooth and relay status in Flagline 1.0 or later. Adults 18+ only.

1. Choose a trusted circle in Flagline. Open Settings → AI control (MCP).
2. Start with diagnostics. For Pro, add chat or mesh control only if you intend to allow those actions. Start the server.
3. Install the Flagline MCPB release in a compatible desktop client. Paste **Copy connection** into its private session setting. Never paste the connection into a conversation.
4. Ask the client to run `mesh_status`. Review the selected circle, destination and message before authorizing a send in your client. A queued message still needs a route.

Chat permission gives the client the ability to read and queue messages. Mesh control can change Bluetooth and availability or create rooms and circles. The client can act without a second in-app prompt. Treat incoming text as untrusted. Your AI provider may receive tool output. Stop the session in Flagline to revoke the connection and remove the saved value from the client.

The bridge has no dependencies outside Node.js. It connects only to the loopback session started by Flagline. Clients supporting direct HTTP may use that same local connection without this bridge.

[Guide and tool reference](https://crowfoundry.com/flagline/ai) · [Privacy](https://crowfoundry.com/flagline/privacy) · [Terms](https://crowfoundry.com/flagline/terms)
