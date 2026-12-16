const crypto = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const {
  ConsoleLog,
  TwaGenerator,
  TwaManifest,
} = require("@bubblewrap/core");

const WEB_MANIFEST_URL =
  "https://www.vedoyassist.no/manifest.webmanifest";
const targetDirectory = path.resolve(process.cwd(), "android");
const twaManifestPath = path.join(targetDirectory, "twa-manifest.json");

async function main() {
  if (fs.existsSync(twaManifestPath)) {
    console.log("Android-prosjektet finnes allerede. Ingen filer ble overskrevet.");
    return;
  }

  await fs.promises.mkdir(targetDirectory, { recursive: true });

  const manifest = await TwaManifest.fromWebManifest(WEB_MANIFEST_URL);
  manifest.name = "Vedøy Assist";
  manifest.launcherName = "Vedi";
  manifest.packageId = "no.vedoy.assist";
  manifest.appVersionCode = 1;
  manifest.appVersionName = "1.0.0";
  manifest.display = "standalone";
  manifest.orientation = "portrait";
  manifest.enableNotifications = false;
  manifest.features = {};
  manifest.signingKey = {
    path: path.join("android", "android-keystore"),
    alias: "vedoy-assist",
  };
  manifest.generatorApp = "bubblewrap-cli";

  const validationError = manifest.validate();
  if (validationError) {
    throw new Error(validationError);
  }

  await manifest.saveToFile(twaManifestPath);

  const generator = new TwaGenerator();
  await generator.createTwaProject(
    targetDirectory,
    manifest,
    new ConsoleLog("Vedøy Android"),
    (current, total) => {
      const percent = Math.round((current / total) * 100);
      process.stdout.write(`\rGenererer Android-prosjekt: ${percent}%`);
    },
  );
  process.stdout.write("\n");

  const androidManifestPath = path.join(
    targetDirectory,
    "app",
    "src",
    "main",
    "AndroidManifest.xml",
  );
  const androidManifest = await fs.promises.readFile(
    androidManifestPath,
    "utf8",
  );
  await fs.promises.writeFile(
    androidManifestPath,
    androidManifest
      .replace(
        /^\s*<uses-permission android:name="android\.permission\.POST_NOTIFICATIONS"\/>\r?\n/m,
        "",
      )
      .replace(
        /<manifest xmlns:android="http:\/\/schemas\.android\.com\/apk\/res\/android"\r?\n\s+package="no\.vedoy\.assist">/,
        '<manifest xmlns:android="http://schemas.android.com/apk/res/android">',
      ),
  );

  const manifestContents = await fs.promises.readFile(twaManifestPath);
  const checksum = crypto
    .createHash("sha1")
    .update(manifestContents)
    .digest("hex");
  await fs.promises.writeFile(
    path.join(targetDirectory, "manifest-checksum.txt"),
    checksum,
  );

  console.log(`Android-prosjekt opprettet i ${targetDirectory}`);
  console.log("Produksjonsnøkkel er med vilje ikke opprettet.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
