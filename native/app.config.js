// app.json holds the app's settings. This only adds Android's Firebase file
// (needed for push on Android) once it's been put next to this file, so
// builds still work before Firebase is set up.
const fs = require("fs");
const path = require("path");

module.exports = ({ config }) => {
  const firebase = path.join(__dirname, "google-services.json");
  if (!fs.existsSync(firebase)) return config;
  return { ...config, android: { ...config.android, googleServicesFile: "./google-services.json" } };
};
