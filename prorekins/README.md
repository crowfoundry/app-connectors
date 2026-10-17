# proRēķins app connector 1.0.0

This package connects an MCPB client to the MCP helper bundled with the installed proRēķins app. proRēķins prepares Latvian e-invoices (EN 16931, Peppol BIS Billing 3.0) and PDFs, validates incoming XML and keeps the invoice archive on the device. The app exposes its 28 tools, prompts and assistant guide. The package contains no invoice engine and no hosted service.

Install proRēķins for macOS, open it, accept the current terms and keep Settings → AI assistants on, then select your own company there. Leave the helper path empty for the default location, `/Applications/prorekins.app/Contents/MacOS/prorekins-mcp`. On Windows, or for another installation folder, set the path of `prorekins-mcp` (`prorekins-mcp.exe` on Windows) beside the installed app.

The first request for each scope asks for approval in the app. Issuing, edits, deletion, file delivery, backup merge and VID submission each need a fresh confirmation in the app, and issuing never sends to VID automatically. Plan allowances are the same as in the app. `prorekins_request_plans` only shows the normal plan options in proRēķins; the assistant never pays and never sees payment data or VID credentials. Invoices stay on the device.

In the browser edition (app.prorekins.lv) and on Android, proRēķins works with assistants through its in-tab integration and its Android automation action instead of this extension. app.prorekins.lv is not a remote MCP server.

Documentation: https://prorekins.lv/en/ai
