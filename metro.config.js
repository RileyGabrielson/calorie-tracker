// Learn more https://docs.expo.dev/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// For web builds, we need to handle WASM files
// Metro doesn't handle WASM imports well, so we'll configure it to treat them as assets
config.resolver.assetExts = [...(config.resolver.assetExts || []), 'wasm'];

// Ensure WASM files are not treated as source files
if (config.resolver.sourceExts) {
  config.resolver.sourceExts = config.resolver.sourceExts.filter(ext => ext !== 'wasm');
}

module.exports = config;
