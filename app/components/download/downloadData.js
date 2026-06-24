// Static content for the /download page — the casino-app download catalogue,
// mirrored from 1mdownload.com (the brief: "Same as https://1mdownload.com/").
// Kept separate from the component so links/assets can be edited without touching
// layout code.
//
// MAINTENANCE: `links` point directly at the live app files hosted by each brand
// (the same targets 1mdownload's buttons use). Those URLs are version-stamped and
// rotate over time, so they need an occasional refresh — re-check the matching
// `page` URL and update the link here. A `null` link means that brand has no build
// for that platform on 1mdownload (Ace333 and Suncity are Android-only).
// The iOS links are OTA installs (itms-services://)
// that only run in iOS Safari.

export const DOWNLOAD_PRODUCTS = [
  {
    name: "Mega888",
    logo: "/assets/landing/download/mega888.png",
    page: "https://1mdownload.com/mega888/",
    links: {
      android: "https://appsetup.yidaiyiluclub.com/apk/Mega888_V1.2.apk",
      ios: "itms-services://?action=download-manifest&url=https://appsetup.yidaiyiluclub.com/ios/plist/Mega888_0.plist",
      pc: "https://appsetup.yidaiyiluclub.com/pc/Mega888.zip",
    },
  },
  {
    name: "918Kiss",
    logo: "/assets/landing/download/918kiss.png",
    page: "https://1mdownload.com/918kiss/",
    links: {
      android: "https://patch.j9dkiss.com/apk/918Ks.apk",
      ios: "itms-services://?action=download-manifest&url=https://patch.j9dkiss.com/ios/918Ks1.plist",
      pc: null,
    },
  },
  {
    name: "Pussy888",
    logo: "/assets/landing/download/pussy888.png",
    page: "https://1mdownload.com/pussy888/",
    links: {
      android: "https://patch.p8oabda.com/pussy888/appsetup/apk/pussy888.apk",
      ios: "itms-services://?action=download-manifest&url=https://patch.p8oabda.com/pussy888/appsetup/ios/pussy888.plist",
      pc: null,
    },
  },
  {
    name: "918Kiss2",
    logo: "/assets/landing/download/918kiss2.png",
    page: "https://1mdownload.com/918kiss2/",
    links: {
      android: "https://1mdownload.com/918kiss2/918Kissv5.0.apk",
      ios: "itms-services://?action=download-manifest&url=https://dl.918kiss.cards/kapp/Kiss64.plist",
      pc: null,
    },
  },
  {
    name: "918Kaya",
    logo: "/assets/landing/download/918kaya.png",
    page: "https://1mdownload.com/918kaya/",
    links: {
      android: "https://kaya.playnetwork.cc/20250520/Kaya-20250520.apk",
      ios: "itms-services:///?action=download-manifest&url=https://ab.jra5555.cc/MyApp/OO/appdownload/manifest.plist",
      pc: null,
    },
  },
  {
    name: "Ace333",
    logo: "/assets/landing/download/ace333.png",
    page: "https://1mdownload.com/ace333/",
    links: {
      android: "https://clia3.mega999.net/app/native/apk/ace333.apk",
      ios: null,
      pc: null,
    },
  },
  {
    name: "Suncity",
    logo: "/assets/landing/download/suncity.png",
    page: "https://1mdownload.com/suncity/",
    links: {
      android: "https://mcsc-dw.goseagull888.com/Installer/Download/ClubSunCity_APK_Tls12.ashx",
      ios: null,
      pc: null,
    },
  },
  {
    name: "Evo888",
    logo: "/assets/landing/download/evo888.png",
    page: "https://1mdownload.com/evo888/",
    links: {
      android: "https://s3-ap-southeast-1.amazonaws.com/download.evo888app.com/assets/file/Evo888.apk",
      ios: "itms-services://?action=download-manifest&url=https://s3-ap-southeast-1.amazonaws.com/download.evo-888.com/assets/file/manifest.plist",
      pc: "https://s3-ap-southeast-1.amazonaws.com/download.evo888app.com/assets/file/EVO888.exe",
    },
  },
];

// The three platforms, in display order. `key` maps to a product's `links`.
export const DOWNLOAD_PLATFORMS = [
  { key: "android", label: "Android", icon: "/assets/landing/icons/mdi-android.svg" },
  { key: "ios", label: "iOS", icon: "/assets/landing/icons/mdi-apple.svg" },
  { key: "pc", label: "Windows PC", icon: "/assets/landing/icons/mdi-microsoft-windows.svg" },
];
