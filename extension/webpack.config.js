const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
  mode: 'production',
  entry: {
    popup: './extension/popup.ts',
    background: './extension/background.ts'
  },
  output: {
    path: path.resolve(__dirname, '../dist-extension'),
    filename: '[name].js',
    clean: true
  },
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: {
          loader: 'ts-loader',
          options: {
            configFile: path.resolve(__dirname, 'tsconfig.json')
          }
        },
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: ['.tsx', '.ts', '.js']
  },
  plugins: [
    new CopyPlugin({
      patterns: [
        { 
          from: 'extension/manifest.json', 
          to: 'manifest.json' 
        },
        { 
          from: 'extension/popup.html', 
          to: 'popup.html' 
        },
        { 
          from: 'extension/icons', 
          to: 'icons',
          noErrorOnMissing: true
        }
      ]
    })
  ]
};
