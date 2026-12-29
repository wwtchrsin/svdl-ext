# Simple Video Downloader Extension

A browser extension that provides a user interface for yt-dlp. It works in conjunction with the Simple Video Downloader backend.


## Installation

The extension can be installed in Chrome-based and Firefox-based browsers. The unpacked extension, compatible with both types of browsers, is located in the `extension` directory. Refer to your browser's documentation for instructions on how to install an unpacked extension.


## Configuration

To link the extension to the server, set the following variables in `extension/config.js` to the proper values:

* `API_URL`: URL address of the server the extension will send requests to. (Default value: `http://localhost:3000`)

* `FILES_URL`: URL address of the server hosting the files that have been downloaded. (Default value: `http://localhost:3000`)
