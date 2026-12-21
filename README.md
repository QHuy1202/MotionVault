<div align="center">

# MotionVault

**A personal collection of interactive live wallpapers for Windows.**

From peaceful mountain landscapes to cinematic city skylines.

Built with code, inspired by imagination.

![Platform](https://img.shields.io/badge/Windows-11-0078D4?style=for-the-badge)
![Wallpapers](https://img.shields.io/badge/Wallpapers-02-8B5CF6?style=for-the-badge)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Python](https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white)

[Explore Wallpapers](#wallpaper-collection) ·
[Compare Features](#feature-comparison) ·
[Getting Started](#getting-started) ·
[Roadmap](#roadmap) ·
[Releases](https://github.com/QHuy1202/MotionVault/releases)

</div>

---

## Wallpaper Collection

| [SkyShift](./wallpapers/SkyShift/README.md) | [WebVerse](./wallpapers/WebVerse/README.md) |
|:---:|:---:|
| [![SkyShift](./previews/SkyShift/sunset.png)](./wallpapers/SkyShift/README.md) | [![WebVerse](./previews/WebVerse/night.png)](./wallpapers/WebVerse/README.md) |
| ![Nature](https://img.shields.io/badge/Nature-8B5CF6?style=flat-square) ![Landscape](https://img.shields.io/badge/Landscape-38BDF8?style=flat-square) | ![City](https://img.shields.io/badge/City-DC2626?style=flat-square) ![Interactive](https://img.shields.io/badge/Interactive-2563EB?style=flat-square) |
| A peaceful mountain landscape with drifting clouds, reflective water and shooting stars. | A cinematic city skyline with an interactive spider web, thunderstorms and atmospheric lighting. |
| **[Explore SkyShift →](./wallpapers/SkyShift/README.md)** | **[Explore WebVerse →](./wallpapers/WebVerse/README.md)** |

<details>
<summary><b>View all wallpaper previews</b></summary>

### SkyShift

| Day | Sunset | Night |
|:---:|:---:|:---:|
| ![Day](./previews/SkyShift/day.png) | ![Sunset](./previews/SkyShift/sunset.png) | ![Night](./previews/SkyShift/night.png) |

### WebVerse

| Day | Sunset | Night |
|:---:|:---:|:---:|
| ![Day](./previews/WebVerse/day.png) | ![Sunset](./previews/WebVerse/sunset.png) | ![Night](./previews/WebVerse/night.png) |

</details>

---

## About

MotionVault is a growing collection of interactive live
wallpapers designed and developed for Windows.

Each wallpaper explores a different visual environment
through real-time rendering, procedural animation,
environmental effects and desktop interaction.

The project combines web technologies with native
Windows capabilities through a shared Python Bridge.

Every wallpaper is designed to provide its own visual
identity while maintaining a consistent user experience.

---

## Feature Comparison

| Feature | SkyShift | WebVerse |
|---|:---:|:---:|
| Day, sunset and night scenes | ✅ | ✅ |
| Smooth scene transitions | ✅ | ✅ |
| Automatic scene selection | ✅ | ✅ |
| Local weather integration | ✅ | ✅ |
| Windows location services | ✅ | ✅ |
| Dynamic rainfall | ✅ | ✅ |
| Spotify Desktop integration | ✅ | ✅ |
| Interactive music widget | ✅ | ✅ |
| Glass-style controls | ✅ | ✅ |
| Scene-adaptive interface | ✅ | ✅ |
| Local clock and date | ✅ | ✅ |
| Auto-hiding control panel | ✅ | ✅ |
| Animated lake reflections | ✅ | — |
| Drifting clouds | ✅ | — |
| Shooting stars | ✅ | — |
| Interactive spider web | — | ✅ |
| Randomized lightning | — | ✅ |
| Rain and thunder audio | — | ✅ |
| Mouse parallax | — | ✅ |
| Minimal interface mode | — | ✅ |

---

## Shared Features

### Automatic Environment

Both wallpapers start with Auto Mode enabled.

The environment dynamically adjusts using local time,
sunrise, sunset and weather conditions.

- Location-based astronomical data
- Automatic scene transitions
- Weather-based rainfall intensity
- Periodic weather updates
- Local time fallback when offline

Users can disable Auto Mode to customize the environment
manually until the wallpaper is reloaded.

### Spotify Integration

Control Spotify Desktop directly from your wallpaper.

- Current track and artist information
- Album artwork
- Play and pause
- Previous and next tracks
- Playback progress
- Repeat mode
- Application volume control

Available controls depend on the active Windows media session.

No Spotify developer API key is required.

### Shared Python Bridge

MotionVault uses a shared local Python server to provide
desktop integration across supported wallpapers.

- Local wallpaper hosting
- Windows location services
- Spotify media session detection
- WebSocket communication
- Application volume management

Only one instance of the bridge is required.

---

## Getting Started

### Requirements

| Requirement | Details |
|---|---|
| Operating System | Windows 11 |
| Python | Python 3.14 recommended |
| Wallpaper Player | Lively Wallpaper |
| Spotify Desktop | Optional |
| Internet Connection | Required for weather updates |
| Location Services | Required for local weather |

### 1. Download MotionVault

Clone the repository.

```powershell
git clone https://github.com/QHuy1202/MotionVault.git
Set-Location MotionVault
```

Alternatively, download and extract the source code from
[GitHub Releases](https://github.com/QHuy1202/MotionVault/releases).

Run the following commands from the repository root.

### 2. Create a virtual environment

```powershell
py -m venv "$env:LOCALAPPDATA\SkyShiftMusic"
```

### 3. Install dependencies

```powershell
$python = "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe"

& $python -m pip install -r ".\wallpapers\SkyShift\spotify\requirements.txt"
```

### 4. Start the MotionVault server

```powershell
& "$env:LOCALAPPDATA\SkyShiftMusic\Scripts\python.exe" -X utf8 -u ".\wallpapers\SkyShift\spotify\bridge.py"
```

Keep the server running while using MotionVault.

> [!IMPORTANT]
> Start the Python Bridge only once.
> Both wallpapers share the same local server on port 47831.

### 5. Choose a wallpaper

Open the desired address in your browser to preview it.

| Wallpaper | Local Address |
|---|---|
| SkyShift | `http://127.0.0.1:47831/` |
| WebVerse | `http://127.0.0.1:47831/webverse/` |

### 6. Set as desktop wallpaper

Install [Lively Wallpaper](https://github.com/lively-community/lively).

1. Open Lively Wallpaper.
2. Select Add Wallpaper.
3. Choose the URL input option.
4. Enter the desired local wallpaper address.
5. Save the wallpaper to your library.
6. Select it as your desktop wallpaper.

Repeat these steps to add additional wallpapers.

> [!TIP]
> Both wallpapers can remain in your Lively library.
> Switch between them without restarting the Python Bridge.

### Detailed Installation Guides

- [SkyShift Installation Guide](./wallpapers/SkyShift/README.md#installation)
- [WebVerse Installation Guide](./wallpapers/WebVerse/README.md#installation)

---

## Controls

| Shortcut | Action | Availability |
|:---:|---|---|
| `1` | Switch to Day | All wallpapers |
| `2` | Switch to Sunset | All wallpapers |
| `3` | Switch to Night | All wallpapers |
| `R` | Toggle rainfall | All wallpapers |
| `A` | Toggle Auto Mode | All wallpapers |
| `H` | Toggle interface visibility | WebVerse |
| Mouse movement | Parallax interaction | WebVerse |
| Mouse click | Interactive web effect | WebVerse |

Manual scene and rainfall controls are locked while
Auto Mode is enabled.

Keyboard shortcuts require keyboard input support
from the wallpaper player.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Wallpaper structure |
| CSS3 | Interface styling and glass effects |
| JavaScript | Animation and interaction |
| Canvas API | Real-time environment rendering |
| Web Audio API | Rain ambience and thunder effects |
| Python | Local server and desktop integration |
| WebSocket | Real-time communication |
| Windows Runtime | Location and media session access |
| PyCAW | Application volume control |
| Open-Meteo | Weather and astronomical data |
| Lively Wallpaper | Desktop wallpaper rendering |

---

## Project Structure

```text
MotionVault/
├── previews/
│   ├── SkyShift/
│   │   ├── day.png
│   │   ├── sunset.png
│   │   └── night.png
│   └── WebVerse/
│       ├── day.png
│       ├── sunset.png
│       └── night.png
│
├── wallpapers/
│   ├── SkyShift/
│   │   ├── assets/
│   │   ├── css/
│   │   ├── js/
│   │   ├── spotify/
│   │   ├── index.html
│   │   └── README.md
│   │
│   └── WebVerse/
│       ├── css/
│       ├── js/
│       ├── index.html
│       └── README.md
│
├── .gitignore
├── LICENSE
└── README.md
```

---

## Version History

| Wallpaper | Version | Highlights |
|---|---|---|
| WebVerse | v1.0.0 | Interactive cityscape, spider web, lightning and ambient audio |
| SkyShift | v1.1.0 | Shared wallpaper server and automatic environment initialization |
| SkyShift | v1.0.0 | Initial landscape, weather and Spotify integration |

[View published releases →](https://github.com/QHuy1202/MotionVault/releases)

---

## Roadmap

### Completed

- [x] Create the MotionVault repository
- [x] Develop SkyShift
- [x] Develop WebVerse
- [x] Implement dynamic weather
- [x] Integrate Spotify Desktop
- [x] Support Lively Wallpaper
- [x] Implement location-based scene selection
- [x] Create a shared Python Bridge
- [x] Enable Auto Mode by default
- [x] Implement interactive audio effects

### Future Development

- [ ] Improve rendering performance
- [ ] Reduce resource consumption
- [ ] Develop additional interactive wallpapers
- [ ] Organize shared wallpaper utilities
- [ ] Introduce customizable wallpaper settings
- [ ] Simplify installation and startup configuration

---

## Privacy

- Spotify integration uses Windows media sessions.
- No Spotify account password is required.
- The Python server listens on the local loopback interface.
- Location coordinates are rounded before weather requests.
- Weather requests are sent to Open-Meteo.
- Users can disable automatic weather by turning off Auto Mode.

---

## Credits

- [Lively Wallpaper](https://github.com/lively-community/lively)
- [Open-Meteo](https://open-meteo.com/)
- [Python](https://www.python.org/)
- [PyWinRT](https://github.com/pywinrt/pywinrt)
- [PyCAW](https://github.com/AndreMiras/pycaw)
- [Shields.io](https://shields.io/)

Weather data provided by Open-Meteo under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

MotionVault is an independent project and is not
affiliated with Spotify.

---

## License

See the [LICENSE](./LICENSE) file for details.

## Author

**Trần Nguyễn Quốc Huy**

[GitHub](https://github.com/QHuy1202)

---

<div align="center">

**MotionVault**

Made with curiosity and code.

[Back to top ↑](#motionvault)

</div>