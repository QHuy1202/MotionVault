<div align="center">

# 🕸️ WebVerse

### An interactive cityscape above the streets of New York.

Experience a living skyline with dynamic weather, interactive
spider webs, cinematic lighting and Spotify integration.

![Version](https://img.shields.io/badge/version-1.0.0-DC2626?style=for-the-badge)
![Platform](https://img.shields.io/badge/platform-Windows-0078D4?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

[MotionVault](../../README.md) ·
[Features](#features) ·
[Installation](#installation) ·
[Controls](#controls)

</div>

---

## Preview

![WebVerse Night](../../previews/WebVerse/night.png)

| Day | Sunset |
|:---:|:---:|
| ![Day](../../previews/WebVerse/day.png) | ![Sunset](../../previews/WebVerse/sunset.png) |

---

## Features

- Interactive spider web animations.
- Procedurally generated city skyline.
- Day, sunset and night environments.
- Smooth transitions between scenes.
- Dynamic rain and randomized lightning.
- Rain ambience and thunder sound effects.
- Location-based weather updates.
- Automatic sunrise and sunset detection.
- Spotify desktop integration.
- Glass-style controls with adaptive colors.
- Mouse-driven parallax effects.
- Minimal interface mode.

---

## Installation

### Requirements

- Windows 10 or Windows 11
- Lively Wallpaper
- Python 3 with the required dependencies
- Spotify Desktop (optional)
- Internet connection for weather updates

### 1. Clone the repository

```bash
git clone https://github.com/QHuy1202/MotionVault.git
cd MotionVault
```

### 2. Install dependencies

Run the following commands in PowerShell.

```powershell
py -m venv "$env:LOCALAPPDATA\SkyShiftMusic"

& "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe" -m pip install -r ".\wallpapers\SkyShift\spotify\requirements.txt"
```

### 3. Start the shared Python Bridge

```powershell
& "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe" -X utf8 -u ".\wallpapers\SkyShift\spotify\bridge.py"
```

Keep the bridge running while using the wallpaper.

If the SkyShift bridge is already running with WebVerse
support, skip the installation and startup steps.

### 4. Add the wallpaper

Open Lively Wallpaper, select Add Wallpaper and enter
the following URL.

```text
http://127.0.0.1:47831/webverse/
```

---

## Controls

| Key | Action |
|:---:|---|
| `1` | Day |
| `2` | Sunset |
| `3` | Night |
| `R` | Toggle rain |
| `A` | Toggle Auto Mode |
| `H` | Toggle interface visibility |
| Mouse movement | Parallax effect |
| Left click on the scene | Interactive web effect |

Keyboard shortcuts require keyboard input support
in the wallpaper player.

---

## Auto Mode

Auto Mode is enabled whenever the wallpaper loads.

The environment adjusts according to local time,
sunrise, sunset and weather conditions.

Manual scene and rain controls are locked while
Auto Mode is active.

When weather data is unavailable, the wallpaper
uses a local time schedule.

---

## Spotify Integration

WebVerse connects to Spotify Desktop through the
shared MotionVault Python Bridge.

Supported features depend on the active Spotify session.

- Album artwork
- Track title and artist
- Playback progress
- Play and pause
- Previous and next tracks
- Repeat mode
- Volume control

---

## Credits

- [Open-Meteo](https://open-meteo.com/) — Weather data
  ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/))
- [Lively Wallpaper](https://www.rocksdanister.com/lively/)
- [Spotify](https://www.spotify.com/)

---

<div align="center">

Developed by [QHuy1202](https://github.com/QHuy1202)

[← Back to MotionVault](../../README.md)

</div>