module.exports = (config) => ({
  type: 'widget',
  name: 'SaldoWidget',
  displayName: 'Saldo',
  icon: '../../assets/images/icon.png',
  deploymentTarget: '17.0',
  colors: {
    $accent: { light: '#1F9D5B', dark: '#7CE0A3' },
    background: { light: '#FFFFFF', dark: '#17171C' },
    negative: { light: '#D64545', dark: '#FF7A7A' },
  },
  entitlements: {
    'com.apple.security.application-groups': config.ios.entitlements['com.apple.security.application-groups'],
  },
});
