# Security

Found a way to make On Purpose do harm? Please do not write it in a public issue. Go to the **Security** tab of this repository and press **Report a vulnerability**. If the button is not there, open an issue that says only “I have a security report”, without the details, and we will find a private way.

Only the newest version is mended.

## What is worth reporting

- The connector (`/mcp` on a public address) reading a file, opening an address or answering a host it should not
- The local server answering another website open in your browser
- `init` or `fix` changing a file it should leave alone
- A part that runs what a visitor typed

## What it does and does not do

The guide is finished files: no account, no cookies, no counting of visitors. It keeps the look you chose in your own browser. Its fonts come from Google Fonts, so your browser asks Google for them. The hosted connector reads no files and stores nothing. More: [what it sends, and where](README.md#questions-people-ask).
