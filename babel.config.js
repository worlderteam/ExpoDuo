module.exports = function babelConfig(api) {
  api.cache(true);
  return {
    // babel-preset-expo adds React Compiler (experiments.reactCompiler in app.config.ts).
    // Plugins run before presets, so Unistyles processes styles before the compiler, as required.
    presets: ['babel-preset-expo'],
    plugins: [['react-native-unistyles/plugin', { root: 'src' }]],
    env: {
      production: {
        plugins: ['transform-remove-console'],
      },
    },
  };
};
