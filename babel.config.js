module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
          alias: {
            '@api': './src/api',
            '@assets': './src/assets',
            '@components': './src/components',
            '@scenes': './src/scenes',
            '@theme': './src/theme',
            '@utils': './src/utils',
            '@app-types': './src/types',
            '@data': './src/data',
            '@screens': './src/screens',
            '@navigation': './src/navigation',
            '@store': './src/store',
          },
        },
      ],
    ],
  };
};
