<div align="center">

# SkyShift

**An interactive landscape that follows the rhythm of your day.**

![Version](https://img.shields.io/badge/Version-1.1.0-8B5CF6?style=for-the-badge)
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

### Automatic Environment

- Auto Mode enabled by default on startup
- Automatic scene selection based on local time
- Location-based sunrise and sunset detection
- Dynamic transitions between day, sunset, and night
- Weather-based rainfall intensity
- Current temperature and weather conditions
- Periodic weather updates
- Offline fallback using the local system clock
- Automatic locking of manual scene and rain controls

### Shared Wallpaper System

- Shared Python Bridge with WebVerse
- Unified Spotify Desktop integration
- Shared weather and location services
- Multiple wallpapers served through a single local server
- A single background process for supported wallpapers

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
### 4. Start the shared MotionVault server

SkyShift and WebVerse share a single Python Bridge
for wallpaper hosting, Windows location services,
and Spotify Desktop integration.

```powershell
& "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe" -X utf8 -u ".\wallpapers\SkyShift\spotify\bridge.py"
```

Keep the server running while using either wallpaper.

If the updated MotionVault server is already running,
you can skip this step.

> [!IMPORTANT]
> Only one instance of the Python Bridge should run
> on port 47831 at a time.

### 5. Preview the wallpaper

Open the desired wallpaper address in your browser.

| Wallpaper | Local Address |
|---|---|
| SkyShift | http://127.0.0.1:47831/ |
| WebVerse | http://127.0.0.1:47831/webverse/ |

Both wallpapers use the same local server and can
be added individually to Lively Wallpaper.

[Explore WebVerse →](../WebVerse/README.md)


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

Auto Mode is enabled by default whenever SkyShift loads.

The wallpaper automatically adjusts its environment
according to local time, astronomical data, and
weather conditions.

| Event | Auto Mode |
|---|---|
| Windows startup with SkyShift loaded | Enabled |
| Switching to SkyShift | Enabled on load |
| Reloading the wallpaper | Enabled |
| Manually disabling Auto Mode | Disabled until reload or reactivation |

While Auto Mode is active, manual scene selection
and rainfall controls are locked.

Users can disable Auto Mode at any time to customize
the environment manually.

### Scene Schedule

When astronomical data is available, SkyShift uses
local sunrise and sunset times to determine the scene.

| Scene | Time |
|---|---|
| Day | Sunrise until 45 minutes before sunset |
| Sunset | 45 minutes before sunset until 20 minutes after sunset |
| Night | 20 minutes after sunset until sunrise |

### Offline Fallback

If astronomical data is unavailable, SkyShift uses
the following local time schedule.

| Scene | Time |
|---|---|
| Day | 06:00 – 16:59 |
| Sunset | 17:00 – 18:59 |
| Night | 19:00 – 05:59 |

Automatic rainfall requires available weather data.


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

## Changelog

### v1.1.0

#### Added

- Shared wallpaper server supporting SkyShift and WebVerse.
- Unified Python Bridge for multiple wallpapers.
- Automatic environment initialization on startup.

#### Changed

- Auto Mode is now enabled whenever the wallpaper loads.
- Previous manual scene and rainfall settings are no longer
  restored on startup.
- Updated installation instructions for the shared server.

### v1.0.0

Initial release of SkyShift.

- Dynamic landscape rendering.
- Day, sunset, and night environments.
- Animated clouds and shooting stars.
- Dynamic rainfall and lake reflections.
- Location-based weather integration.
- Spotify Desktop integration.
- Translucent interactive controls.
- Lively Wallpaper support.

---

## Related Wallpapers

| Wallpaper | Description |
|---|---|
| [WebVerse](../WebVerse/README.md) | An interactive city skyline with animated spider webs, dynamic weather, and cinematic lighting. |

[Explore the MotionVault collection →](../../README.md)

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