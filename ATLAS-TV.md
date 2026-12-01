# Atlas TV — Samsung edition

A standalone, experimental Samsung Tizen launcher based on Free My TV. The original project and MIT license are retained.

## What's included

- Aurora and Ocean appearances, plus the original visual style.
- Light/dark/automatic theme, movie artwork or a static background, and an animations switch.
- Existing app shelf, input shortcuts, recommendations, clocks, screensavers and weather.
- Remote-controlled settings, with new labels in English and Swedish (English fallback elsewhere).
- No new network services, dependencies or requested privileges.

The Atlas app has its own Tizen package ID (`AtlasTV001.AtlasTV`) so it is designed to install beside the original Free My TV. Home-button interception is disabled in this build. Samsung Smart Hub stays unchanged. The shared web files apply the new appearance only when the Samsung build enables it.

## Preview and build on Windows

Download the `atlas-tv` branch as a ZIP and extract it. Open a terminal in the extracted folder. With Python 3 installed, run:

```powershell
py -3 tizen/build.py --generic --preview
```

Open `out/tizen/index.html` in a browser to preview the launcher. Use the arrow keys, Enter and Escape/Backspace. The resulting `FreeMyTV-tizen.wgt` is unsigned; the internal application name is Atlas TV. The filename is retained for compatibility with the upstream build tools.

For installation, use Samsung Developer Mode on your own TV and the TizenBrew Installer's **Select file to install** option if it supports signing the package for your TV. Alternatively sign with a valid local Tizen Studio certificate using `py -3 tizen/build.py --generic --sign PROFILE`. Do not bypass certificate or security failures. Keep the existing Free My TV app installed and stop if installation fails. The original app ID is different.

## TV safety

This branch is experimental and has not been tested on physical Samsung hardware. Preview and check the package before installing. Never modify firmware, service menus, system files, or protected applications. Do not enable background Home interception. To revert, delete only Atlas TV from Samsung Apps settings. Do not factory reset the TV.

When finished with PC installations, restore the Developer Mode Host PC IP to 127.0.0.1 and restart the TV if you use TizenBrew modules. Do not change the ordinary network settings.

## Checks

Run `tools/check.sh web` in a suitable Bash environment. Existing Android, webOS and Tizen checks remain in the upstream workflow.
