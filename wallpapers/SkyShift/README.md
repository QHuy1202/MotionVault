<div align="center">

# SkyShift

**An interactive landscape that follows the rhythm of your day.**

![Version](https://img.shields.io/badge/Version-1.0.0-8B5CF6?style=for-the-badge)
![Platform](https://img.shields.io/badge/Windows-11-0078D4?style=for-the-badge)
![Spotify](https://img.shields.io/badge/Spotify-Integrated-1DB954?style=for-the-badge&logo=spotify&logoColor=white)

[Preview](#preview) ·
[Features](#features) ·
[Installation](#installation) ·
[Controls](#controls) ·
[Troubleshooting](#troubleshooting)

</div>

---

![SkyShift](../../previews/SkyShift/sunset.png)

## Overview

SkyShift is an interactive animated wallpaper for Windows.

The landscape changes between daylight, sunset, and nighttime
using local time and astronomical data.

Weather conditions influence rainfall, while animated clouds,
shooting stars, and lake reflections bring the landscape to life.

A translucent music widget provides playback controls for
Spotify Desktop through Windows media sessions.

## Preview

### Day

Bright skies, drifting clouds, and a calm mountain lake.

![Day](../../previews/SkyShift/day.png)

### Sunset

Warm lighting and soft reflections across the water.

![Sunset](../../previews/SkyShift/sunset.png)

### Night

Moonlight, stars, atmospheric rainfall, and shooting stars.

![Night](../../previews/SkyShift/night.png)

---

## Features

### Dynamic Environment

- Day, sunset, and night scenes
- Smooth scene transitions
- Animated clouds
- Shooting stars
- Dynamic rainfall
- Animated lake reflections
- Layered mountain and forest landscapes

### Automatic Weather

- Windows location integration
- Local sunrise and sunset data
- Weather-based rainfall
- Current temperature and weather conditions
- Automatic weather updates

### Spotify Integration

- Current track information
- Album artwork
- Artist information
- Play and pause
- Previous and next track
- Playback progress
- Repeat mode
- Application volume control

Available controls depend on the media session exposed
by Spotify Desktop.

### User Interface

- Translucent glass controls
- Scene-adaptive colors
- Interactive music widget
- Local clock and date
- Auto-hiding control panel

---

## Requirements

| Requirement | Details |
|---|---|
| Operating System | Windows 11 |
| Python | Python 3.14 recommended |
| Wallpaper Engine | Lively Wallpaper |
| Spotify Desktop | Optional, required for music integration |
| Internet connection | Required for weather updates |
| Location services | Required for automatic local weather |

## Installation

### 1. Download MotionVault

Clone the repository.

```powershell
git clone https://github.com/QHuy1202/MotionVault.git

cd MotionVault
```

Alternatively, download the source code from GitHub Releases
and extract the archive.

Run the following commands from the repository root.

### 2. Create a Python virtual environment

```powershell
py -m venv "$env:LOCALAPPDATA\SkyShiftMusic"
```

```powershell
$python = "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe"
```

### 3. Install dependencies

```powershell
& $python -m pip install -r ".\wallpapers\SkyShift\spotify\requirements.txt"
```

### 4. Start the SkyShift server

```powershell
& $python ".\wallpapers\SkyShift\spotify\bridge.py"
```

Expected output:

```text
[INFO] Starting SkyShift Server...
[SUCCESS] SkyShift Server is running.
[INFO] Wallpaper: http://127.0.0.1:47831
[INFO] Spotify: ws://127.0.0.1:47831
[INFO] Waiting for SkyShift connection...
```

Keep the server running while using SkyShift.

### 5. Preview the wallpaper

Open the following address in a browser.

```text
http://127.0.0.1:47831
```

### 6. Set as desktop wallpaper

Install [Lively Wallpaper](https://github.com/lively-community/lively).

1. Open Lively Wallpaper.
2. Select Add Wallpaper.
3. Choose the URL input option.
4. Enter the local wallpaper address.

```text
http://127.0.0.1:47831
```

5. Save the wallpaper as SkyShift.
6. Select SkyShift from the wallpaper library.

### 7. Enable location services

Open Windows Settings.

Navigate to Privacy & security > Location.

Enable location services and allow desktop applications
to access your location.

---

## Controls

Move the cursor near the bottom-center control panel
to reveal the available controls.

| Control | Keyboard | Action |
|---|:---:|---|
| Day | 1 | Switch to daylight |
| Sunset | 2 | Switch to sunset |
| Night | 3 | Switch to nighttime |
| Rain | R | Toggle rainfall |
| Auto | A | Toggle automatic mode |

Keyboard shortcuts require keyboard input support
from the wallpaper player or browser.

### Automatic Mode

When Auto is enabled, SkyShift selects the scene
and rainfall based on local conditions.

Manual scene and rainfall controls are locked
until Auto is disabled.

### Spotify Controls

| Control | Action |
|---|---|
| Play / Pause | Toggle playback |
| Previous | Play previous track |
| Next | Play next track |
| Repeat | Change repeat mode when supported |
| Progress bar | Seek when supported |
| Volume slider | Adjust Spotify's Windows mixer volume |
| Music widget | Request Spotify Desktop to open |

---

## Project Structure

```text
SkyShift/
├── assets/
├── css/
│   ├── style.css
│   └── skyshift.css
├── js/
│   ├── clock.js
│   ├── clouds.js
│   ├── controls.js
│   ├── lake.js
│   ├── landscape.js
│   ├── main.js
│   ├── meteors.js
│   ├── scenes.js
│   ├── weather.js
│   └── weatherApi.js
├── spotify/
│   ├── bridge.py
│   ├── player.css
│   ├── player.js
│   └── requirements.txt
├── index.html
└── README.md
```

## Privacy

- Spotify playback information is obtained through Windows media sessions.
- No Spotify account password or developer API key is required.
- The local server listens on the loopback interface.
- Coordinates are rounded to two decimal places before weather requests.
- Weather requests are sent to Open-Meteo.
- SkyShift does not intentionally store location coordinates in its repository.

## Troubleshooting

### Wallpaper does not load

Make sure the Python server is running and port 47831
is available.

### Spotify is not detected

Open Spotify Desktop and start playing a track.

Run the connection test from the repository root.

```powershell
& "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe" ".\wallpapers\SkyShift\spotify\bridge.py" --test
```

### Weather information is unavailable

Check Windows location permissions and internet connectivity.

### Manual controls are disabled

Disable Auto mode to regain manual control.

### Wallpaper stops after closing the terminal

The Python server must remain running.

Configure it to run in the background at Windows sign-in
for persistent desktop use.

---

## Credits

- [Lively Wallpaper](https://github.com/lively-community/lively)
- [Open-Meteo](https://open-meteo.com/)
- [Python](https://www.python.org/)
- [PyWinRT](https://github.com/pywinrt/pywinrt)
- [PyCAW](https://github.com/AndreMiras/pycaw)

Weather data provided by Open-Meteo under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

SkyShift is an independent project and is not affiliated
with Spotify.

## Author

**Trần Nguyễn Quốc Huy**

[GitHub](https://github.com/QHuy1202)

---

[← Back to MotionVault](../../README.md)