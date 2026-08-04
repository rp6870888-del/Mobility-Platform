const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Watch all files within the monorepo
config.watchFolders = [workspaceRoot];

// Helper to resolve single instance of critical packages
function resolvePackage(pkgName) {
  const localPath = path.resolve(projectRoot, 'node_modules', pkgName);
  if (fs.existsSync(localPath)) {
    return localPath;
  }
  const rootPath = path.resolve(workspaceRoot, 'node_modules', pkgName);
  if (fs.existsSync(rootPath)) {
    return rootPath;
  }
  return localPath;
}

// 2. Let Metro know where to resolve packages and in what order
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

config.resolver.extraNodeModules = new Proxy(
  {
    react: resolvePackage('react'),
    'react-dom': resolvePackage('react-dom'),
    'react-native': resolvePackage('react-native'),
    'react-native-web': resolvePackage('react-native-web'),
    '@react-navigation/native': resolvePackage('@react-navigation/native'),
    '@react-navigation/native-stack': resolvePackage('@react-navigation/native-stack'),
  },
  {
    get: (target, name) => {
      if (typeof name === 'string') {
        if (name in target) {
          return target[name];
        }
        // Do not intercept relative or absolute paths
        if (name.startsWith('.') || name.startsWith('/') || path.isAbsolute(name)) {
          return undefined;
        }
        return resolvePackage(name);
      }
      return target[name];
    },
  }
);

// Web middleware fix
config.server = {
  ...config.server,
  enhanceMiddleware: (middleware) => {
    return (req, res, next) => {
      if (
        req.url.includes('platform=web') &&
        req.url.includes('transform.engine=hermes')
      ) {
        req.url = req.url.replace('&transform.engine=hermes', '');
      }
      return middleware(req, res, next);
    };
  },
};

config.resolver.resolveRequest = (context, moduleName, platform) => {
  const localPackages = [
    'react',
    'react-dom',
    'react-native',
    'expo',
    'react-native-safe-area-context',
    'react-native-screens',
    'expo-status-bar',
    'expo-asset'
  ];

  for (const pkg of localPackages) {
    if (moduleName === pkg || moduleName.startsWith(pkg + '/')) {
      const localPath = path.resolve(projectRoot, 'node_modules', moduleName);
      return context.resolveRequest(context, localPath, platform);
    }
  }

  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;

