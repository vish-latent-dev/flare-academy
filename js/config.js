// config.js: site-wide settings that every page reads.
// Changing a value here changes it on every page, so switching the site
// between versions takes one edit instead of hunting through files.

const SITE_CONFIG = {
  siteName: "Flare Academy",
  tagline: "Learn AI. Think critically. Take responsibility.",

  // Our TSA team ID. Leave it empty until we have the real number;
  // the footer then says "Team ID pending" instead of a made-up one.
  teamId: "",

  // TSA rules allow only a team ID in an entry, so this stays false.
  // School names and logos are never stored in any published file.
  showSchoolBranding: false
};
