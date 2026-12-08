// Expo Config Plugin:
// 1. Menyalin aset lokal Soluna (`assets/soluna-bundle/`) ke native bundle Android & iOS saat prebuild/EAS Build.
// 2. Mengaktifkan cleartext HTTP khusus loopback `127.0.0.1` / `localhost` lewat Android networkSecurityConfig
//    (sambil tetap memblokir HTTP cleartext untuk seluruh domain internet eksternal).
const fs = require('node:fs');
const path = require('node:path');
const {
  withAndroidManifest,
  withDangerousMod,
  withXcodeProject,
} = require('expo/config-plugins');

const BUNDLE_FOLDER_NAME = 'soluna-bundle';

const NETWORK_SECURITY_CONFIG_XML = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
  <base-config cleartextTrafficPermitted="false">
    <trust-anchors>
      <certificates src="system" />
    </trust-anchors>
  </base-config>
  <domain-config cleartextTrafficPermitted="true">
    <domain includeSubdomains="false">127.0.0.1</domain>
    <domain includeSubdomains="false">localhost</domain>
  </domain-config>
</network-security-config>
`;

const REQUIRED_BUNDLE_REL_FILES = [
  'soluna.html',
  'soluna-manifest.json',
  'assets/soluna/soluna.js',
  'assets/soluna/soluna.css',
  'models/Luna_Uniform.vrm',
  'models/Luna_Dress.vrm',
  'models/Ren_Uniform.vrm',
  'models/Ren_Tuxedo.vrm',
];

function assertSolunaBundleComplete(bundleDir) {
  for (const rel of REQUIRED_BUNDLE_REL_FILES) {
    const abs = path.join(bundleDir, ...rel.split('/'));
    if (!fs.existsSync(abs) || fs.statSync(abs).size === 0) {
      throw new Error(
        `[with-soluna-assets] Aset wajib Soluna tidak ditemukan atau kosong: ${rel}. Jalankan "npm run sync:soluna" sebelum prebuild/EAS Build.`
      );
    }
  }
}

function copyDirSync(src, dest) {
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirSync(srcPath, destPath);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function withSolunaAndroidAssetsAndNetworkConfig(config) {
  let next = withAndroidManifest(config, (modConfig) => {
    const manifest = modConfig.modResults;
    const app = manifest?.manifest?.application?.[0];
    if (app && app.$) {
      app.$['android:networkSecurityConfig'] = '@xml/soluna_network_security_config';
    }
    return modConfig;
  });

  next = withDangerousMod(next, [
    'android',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;

      // 1. Tulis res/xml/soluna_network_security_config.xml
      const xmlDir = path.join(platformRoot, 'app', 'src', 'main', 'res', 'xml');
      fs.mkdirSync(xmlDir, { recursive: true });
      fs.writeFileSync(
        path.join(xmlDir, 'soluna_network_security_config.xml'),
        NETWORK_SECURITY_CONFIG_XML,
        'utf8'
      );

      // 2. Salin assets/soluna-bundle -> android/app/src/main/assets/soluna-bundle
      const srcBundle = path.join(projectRoot, 'assets', BUNDLE_FOLDER_NAME);
      const destBundle = path.join(platformRoot, 'app', 'src', 'main', 'assets', BUNDLE_FOLDER_NAME);
      if (fs.existsSync(srcBundle)) {
        assertSolunaBundleComplete(srcBundle);
        copyDirSync(srcBundle, destBundle);
      } else {
        throw new Error(
          '[with-soluna-assets] Folder assets/soluna-bundle belum ada. Jalankan "npm run sync:soluna" sebelum prebuild/EAS Build.'
        );
      }

      return modConfig;
    },
  ]);

  return next;
}

function withSolunaIosAssets(config) {
  let next = withDangerousMod(config, [
    'ios',
    async (modConfig) => {
      const projectRoot = modConfig.modRequest.projectRoot;
      const platformRoot = modConfig.modRequest.platformProjectRoot;
      const appName = modConfig.modRequest.projectName || 'EkoPuncak';
      const srcBundle = path.join(projectRoot, 'assets', BUNDLE_FOLDER_NAME);
      const destBundle = path.join(platformRoot, appName, BUNDLE_FOLDER_NAME);

      if (fs.existsSync(srcBundle)) {
        assertSolunaBundleComplete(srcBundle);
        copyDirSync(srcBundle, destBundle);
      } else {
        throw new Error(
          '[with-soluna-assets] Folder assets/soluna-bundle belum ada. Jalankan "npm run sync:soluna" sebelum prebuild/EAS Build.'
        );
      }
      return modConfig;
    },
  ]);

  next = withXcodeProject(next, (modConfig) => {
    const project = modConfig.modResults;
    const appName = modConfig.modRequest.projectName || 'EkoPuncak';
    const relFolderPath = `${appName}/${BUNDLE_FOLDER_NAME}`;

    const fileRefs = project.pbxFileReferenceSection() || {};
    const alreadyAdded = Object.values(fileRefs).some(
      (ref) =>
        ref &&
        typeof ref === 'object' &&
        (String(ref.path || '').replace(/"/g, '') === relFolderPath ||
          String(ref.path || '').replace(/"/g, '') === BUNDLE_FOLDER_NAME)
    );

    if (!alreadyAdded) {
      const targetUuid = project.getFirstTarget()?.uuid;
      const mainGroupKey = project.findPBXGroupKey({ name: appName }) || project.getFirstProject()?.firstProject?.mainGroup;
      if (targetUuid && mainGroupKey) {
        project.addResourceFile(
          relFolderPath,
          { target: targetUuid, lastKnownFileType: 'folder' },
          mainGroupKey
        );
      }
    }

    return modConfig;
  });

  return next;
}

module.exports = function withSolunaAssets(config) {
  let next = withSolunaAndroidAssetsAndNetworkConfig(config);
  next = withSolunaIosAssets(next);
  return next;
};
