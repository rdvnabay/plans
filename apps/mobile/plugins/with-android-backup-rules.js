const { withAndroidManifest, withDangerousMod, createRunOncePlugin } = require("@expo/config-plugins");
const fs = require("node:fs/promises");
const path = require("node:path");

const LEGACY_BACKUP_RULES = `<?xml version="1.0" encoding="utf-8"?>
<full-backup-content>
  <include domain="root" path=".__personalhub_backup_disabled__" />
</full-backup-content>
`;

const BACKUP_RULES = `<?xml version="1.0" encoding="utf-8"?>
<data-extraction-rules>
  <cloud-backup>
    <include domain="root" path=".__personalhub_backup_disabled__" />
  </cloud-backup>
  <device-transfer>
    <include domain="root" path=".__personalhub_backup_disabled__" />
  </device-transfer>
</data-extraction-rules>
`;

function withAndroidBackupRules(config) {
  config = withAndroidManifest(config, config => {
    const application = config.modResults.manifest.application?.[0];
    if (!application) throw new Error("Android application manifest entry was not found.");

    application.$["android:allowBackup"] = "false";
    application.$["android:fullBackupContent"] = "@xml/personalhub_backup_rules";
    application.$["android:dataExtractionRules"] = "@xml/personalhub_data_extraction_rules";
    return config;
  });

  return withDangerousMod(config, [
    "android",
    async config => {
      const xmlDirectory = path.join(config.modRequest.platformProjectRoot, "app/src/main/res/xml");
      await fs.mkdir(xmlDirectory, { recursive: true });
      await Promise.all([
        fs.writeFile(path.join(xmlDirectory, "personalhub_backup_rules.xml"), LEGACY_BACKUP_RULES),
        fs.writeFile(path.join(xmlDirectory, "personalhub_data_extraction_rules.xml"), BACKUP_RULES),
      ]);
      return config;
    },
  ]);
}

module.exports = createRunOncePlugin(withAndroidBackupRules, "with-android-backup-rules", "1.0.0");
