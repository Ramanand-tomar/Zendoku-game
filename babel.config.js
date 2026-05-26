module.exports = function (api) {
  api.cache(true);
  const isProd = process.env.NODE_ENV === 'production' || process.env.BABEL_ENV === 'production';
  const plugins = [];

  // Strip console.log / info / debug in production. We keep console.warn and
  // console.error so real issues still surface to logcat / Crashlytics.
  if (isProd) {
    plugins.push([
      'transform-remove-console',
      { exclude: ['error', 'warn'] },
    ]);
  }

  // Worklets plugin must be listed last. Required by Reanimated 4.
  plugins.push('react-native-worklets/plugin');

  return {
    presets: ['babel-preset-expo'],
    plugins,
  };
};
