import packageJson from '../package.json' with { type: 'json' };

const singleton = (requiredVersion: string) => ({
  singleton: true,
  strictVersion: true,
  requiredVersion,
});

const { react, 'react-dom': reactDom } = packageJson.dependencies;

export const moduleFederation = {
  options: {
    name: 'minimal',
    filename: 'remoteEntry.js',
    library: { type: 'var', name: 'minimal' },
    exposes: {
      './MinimalUp': './src/exposes/MinimalUp.ts',
    },
    shared: {
      react: singleton(react),
      'react-dom': singleton(reactDom),
    },
  },
};
