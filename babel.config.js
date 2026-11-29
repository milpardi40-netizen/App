module.exports = function (api) {
  api.cache.using(() => require('./scripts/build-scope.cjs').policy().signature);
  return {
    presets: ['babel-preset-expo'],
    plugins: ['./plugins/babel-build-scope.cjs', 'react-native-reanimated/plugin'],
  };
};
