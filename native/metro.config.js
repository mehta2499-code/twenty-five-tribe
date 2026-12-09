// The phone app shares the web app's logic (../src/lib): game rules, gems,
// polls, chats, live data. Metro reads those files straight from ../src.
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const app = __dirname;
const root = path.resolve(app, "..");
const shared = path.join(root, "src");

const config = getDefaultConfig(app);
config.watchFolders = [shared];

// Shared modules that need a phone version instead of the web one.
const NATIVE = {
  "@/integrations/supabase/client": path.join(app, "src/shims/supabase.ts"),
  "@/lib/utils": path.join(app, "src/shims/utils.ts"),
};

const fromApp = path.join(app, "index.ts");

config.resolver.resolveRequest = (context, name, platform) => {
  if (NATIVE[name]) return { type: "sourceFile", filePath: NATIVE[name] };
  // Icons: same names, phone package.
  if (name === "lucide-react") return context.resolveRequest({ ...context, originModulePath: fromApp }, "lucide-react-native", platform);
  // "@/..." is the shared web source.
  if (name.startsWith("@/")) return context.resolveRequest(context, path.join(shared, name.slice(2)), platform);
  // "~/..." is the phone app's own source.
  if (name.startsWith("~/")) return context.resolveRequest(context, path.join(app, "src", name.slice(2)), platform);
  // Packages imported from shared files resolve from the phone app, so there
  // is one React (the web app's node_modules is never used here).
  if (context.originModulePath.startsWith(shared + path.sep) && !name.startsWith(".")) {
    return context.resolveRequest({ ...context, originModulePath: fromApp }, name, platform);
  }
  return context.resolveRequest(context, name, platform);
};

module.exports = config;
