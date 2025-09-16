const { getDefaultConfig } = require("expo/metro-config");
const config = getDefaultConfig(__dirname);

// Fix Firebase compatibility issues
config.resolver.sourceExts = [...config.resolver.sourceExts, "cjs"];
config.resolver.unstable_enablePackageExports = false;

// Always import the ESM version of all `@firebase/*` packages
config.resolver.resolveRequest = (context, moduleImport, platform) => {
  if (moduleImport.startsWith('@firebase/')) {
    return context.resolveRequest(
      {
        ...context,
        isESMImport: true,
      },
      moduleImport,
      platform
    );
  }
  return context.resolveRequest(context, moduleImport, platform);
};

module.exports = config; 