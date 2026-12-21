import sys
import asyncio
import json
import base64
import time
import math
from pathlib import Path

sys.coinit_flags = 0

import comtypes

from websockets.asyncio.server import serve
from websockets.exceptions import ConnectionClosed

from pycaw.pycaw import AudioUtilities

from winrt.windows.media.control import (
    GlobalSystemMediaTransportControlsSessionManager as Manager,
    GlobalSystemMediaTransportControlsSessionPlaybackStatus as Status
)

from winrt.windows.media import (
    MediaPlaybackAutoRepeatMode as Repeat
)

from winrt.windows.storage.streams import (
    Buffer,
    InputStreamOptions
)


# ================================================
# GLOBAL VARIABLES
# ================================================

manager = None

# ================================================
# WALLPAPER SERVER CONFIGURATION
# ================================================

ROOT = Path(__file__).resolve().parent.parent

MIME = {
    ".html": "text/html",
    ".css": "text/css",
    ".js": "text/javascript"
}

WEB_FILES = {
    "/index.html": ROOT / "index.html"
}

for pattern in (
    "css/*.css",
    "js/*.js",
    "spotify/player.css",
    "spotify/player.js"
):

    for file in ROOT.glob(pattern):

        WEB_FILES["/" + file.relative_to(ROOT).as_posix()] = file

# ================================================
# WEBVERSE WALLPAPER
# ================================================

WV_ROOT = ROOT.parent / "WebVerse"

for name in (

    "index.html",

    "css/style.css",

    "js/city.js",

    "js/effects.js",

    "js/main.js"

):

    WEB_FILES["/webverse/" + name] = WV_ROOT / name


WEB_FILES["/webverse/"] = WV_ROOT / "index.html"

# ================================================
# DETECT SPOTIFY SESSION
# ================================================

async def get_spotify():

    global manager

    if manager is None:
        manager = await Manager.request_async()

    paused_session = None

    for session in manager.get_sessions():

        app_id = session.source_app_user_model_id.lower()

        app_id = app_id.replace("/", "\\").split("\\")[-1]

        if not (
            app_id in ("spotify", "spotify.exe")
            or app_id.startswith("spotifyab.spotifymusic_")
        ):
            continue

        playback = session.get_playback_info()

        if playback.playback_status == Status.PLAYING:
            return session

        if playback.playback_status == Status.PAUSED:
            paused_session = session

    return paused_session


# ================================================
# TEST SPOTIFY CONNECTION
# ================================================

async def test_spotify():

    session = await get_spotify()

    if session is None:
        print("[WARNING] Spotify session not found.")
        return

    media = await session.try_get_media_properties_async()

    print("[SUCCESS] Connected to Spotify.")
    print("[INFO] Track:", media.title)
    print("[INFO] Artist:", media.artist)
    print("[INFO] Album:", media.album_title)


if __name__ == "__main__" and "--test" in sys.argv:

    asyncio.run(test_spotify())
    sys.exit()


# ================================================
# GET ALBUM COVER
# ================================================

async def get_cover(thumbnail):

    if thumbnail is None:
        return None

    stream = await thumbnail.open_read_async()

    try:

        size = int(stream.size)

        # Ignore invalid images or images larger than 3 MB
        if size <= 0 or size > 3000000:
            return None

        buffer = Buffer(size)

        data = await stream.read_async(
            buffer,
            size,
            InputStreamOptions.NONE
        )

        raw = bytes(data)[:data.length]

        # Detect image format
        if raw.startswith(b"\xff\xd8"):
            mime = "jpeg"

        elif raw.startswith(b"\x89PNG"):
            mime = "png"

        elif raw[8:12] == b"WEBP":
            mime = "webp"

        else:
            return None

        # Convert image to Base64
        encoded = base64.b64encode(raw).decode("ascii")

        return f"data:image/{mime};base64,{encoded}"

    finally:
        stream.close()


# ================================================
# SPOTIFY VOLUME CONTROL
# ================================================

def spotify_volume(value=None):

    try:

        sessions = AudioUtilities.GetAllSessions()

        result = None

        for session in sessions:

            try:

                process = session.Process

                if not process:
                    continue

                if process.name().lower() != "spotify.exe":
                    continue

                volume = session.SimpleAudioVolume

                # Update Spotify application volume
                if value is not None:

                    volume.SetMasterVolume(
                        value / 100,
                        None
                    )

                # Get current Spotify volume
                result = round(
                    volume.GetMasterVolume() * 100
                )

            except Exception:
                continue

        return result

    except Exception:
        return None


# ================================================
# GET CURRENT MUSIC DATA
# ================================================

async def get_music_data(last_song):

    session = await get_spotify()

    if session is None:
        return {"active": False}, None

    media = await session.try_get_media_properties_async()

    if not media or not media.title:
        return {"active": False}, None

    playback = session.get_playback_info()

    controls = playback.controls

    timeline = session.get_timeline_properties()

    playing = playback.playback_status == Status.PLAYING

    # Calculate track duration
    duration = max(
        0,
        (timeline.end_time - timeline.start_time).total_seconds()
    )

    # Calculate current playback position
    position = (
        timeline.position - timeline.start_time
    ).total_seconds()

    # Synchronize playback progress
    if playing:

        try:

            elapsed = (
                time.time()
                - timeline.last_updated_time.timestamp()
            )

            if 0 < elapsed < duration:

                position += elapsed * (
                    playback.playback_rate or 1
                )

        except (ValueError, OSError, OverflowError):
            pass

    position = max(0, min(position, duration))

    # Generate track identifier
    song_id = (
        media.title,
        media.artist,
        media.album_title
    )

    # Prepare music data for SkyShift
    data = {

        "active": True,

        "title": media.title,

        "artist": media.artist or media.album_artist or "",

        "playing": playing,

        "duration": duration,

        "position": position,

        "volume": spotify_volume(),

        "repeat": int(playback.auto_repeat_mode or 0),

        "canNext": controls.is_next_enabled,

        "canPrev": controls.is_previous_enabled,

        "canRepeat": controls.is_repeat_enabled,

        "canSeek": controls.is_playback_position_enabled,

        "canPlay": (
            controls.is_play_pause_toggle_enabled
            or (
                controls.is_pause_enabled
                if playing
                else controls.is_play_enabled
            )
        )
    }

    # Update album cover only when the track changes
    if song_id != last_song:

        try:

            data["cover"] = await get_cover(
                media.thumbnail
            )

        except Exception as error:

            print("[ERROR] Failed to load album cover:", error)

            data["cover"] = None

    return data, song_id


# ================================================
# SPOTIFY PLAYBACK CONTROLS
# ================================================

async def control_spotify(action, value=None):

    session = await get_spotify()

    if session is None:
        return False

    playback = session.get_playback_info()

    controls = playback.controls

    # Play / Pause
    if action == "toggle":

        if controls.is_play_pause_toggle_enabled:

            return await session.try_toggle_play_pause_async()

        if playback.playback_status == Status.PLAYING:

            return await session.try_pause_async()

        return await session.try_play_async()

    # Next track
    if action == "next" and controls.is_next_enabled:

        return await session.try_skip_next_async()

    # Previous track
    if action == "prev" and controls.is_previous_enabled:

        return await session.try_skip_previous_async()

    # Repeat mode
    if action == "repeat" and controls.is_repeat_enabled:

        current = int(playback.auto_repeat_mode or 0)

        # Off -> Repeat All -> Repeat One -> Off
        modes = {
            0: 2,
            2: 1,
            1: 0
        }

        new_mode = Repeat(modes.get(current, 0))

        return await session.try_change_auto_repeat_mode_async(
            new_mode
        )

    # Validate numeric input
    if type(value) not in (int, float):
        return False

    if not math.isfinite(value):
        return False

    # Volume control
    if action == "volume" and 0 <= value <= 100:

        return spotify_volume(value) is not None

    # Seek to playback position
    if action == "seek" and controls.is_playback_position_enabled:

        timeline = session.get_timeline_properties()

        duration = (
            timeline.end_time - timeline.start_time
        ).total_seconds()

        if 0 <= value <= duration:

            ticks = round(
                (timeline.start_time.total_seconds() + value)
                * 10000000
            )

            return await session.try_change_playback_position_async(
                ticks
            )

    return False


# ================================================
# WEBSOCKET CONNECTION HANDLER
# ================================================

async def handle_connection(websocket):

    global manager

    print("[SUCCESS] SkyShift connected.")

    last_song = None

    try:

        while True:

            try:

                # Retrieve current Spotify data
                data, last_song = await get_music_data(
                    last_song
                )

                # Send music data to SkyShift
                await websocket.send(json.dumps(data))

                try:

                    # Wait for incoming playback commands
                    message = await asyncio.wait_for(
                        websocket.recv(),
                        timeout=1
                    )

                    command = json.loads(message)

                    success = await control_spotify(
                        command.get("action"),
                        command.get("value")
                    )

                    if not success:

                        print(
                            "[WARNING] Unsupported or failed command:",
                            command.get("action")
                        )

                except asyncio.TimeoutError:
                    pass

            except ConnectionClosed:
                break

            except Exception as error:

                print("[ERROR] Spotify session error:", error)

                manager = None
                last_song = None

                await asyncio.sleep(2)

    finally:

        print("[INFO] SkyShift disconnected.")


# ================================================
# WALLPAPER HTTP SERVER
# ================================================

async def serve_wallpaper(connection, request):

    # Allow local connections only
    if request.headers.get("Host") != "127.0.0.1:47831":

        return connection.respond(
            403,
            "Forbidden"
        )

    # Allow Spotify WebSocket connections
    if request.headers.get("Upgrade", "").lower() == "websocket":

        return None

    # Remove query parameters
    path = request.path.split("?", 1)[0]

        # ================================================
    # WINDOWS LOCATION API
    # ================================================

    if path == "/api/location":

        if request.headers.get("X-SkyShift") != "1":

            return connection.respond(
                403,
                "Forbidden"
            )

        try:

            from winrt.windows.devices.geolocation import Geolocator

            locator = Geolocator()

            position = await asyncio.wait_for(
                locator.get_geoposition_async(),
                timeout=15
            )

            point = position.coordinate.point.position

            latitude = round(point.latitude, 2)

            longitude = round(point.longitude, 2)

            data = {
                "coords": {
                    "latitude": latitude,
                    "longitude": longitude
                }
            }

            response = connection.respond(
                200,
                json.dumps(data)
            )

            del response.headers["Content-Type"]

            response.headers["Content-Type"] = "application/json"

            response.headers["Cache-Control"] = "no-store"

            print("[INFO] Windows location ready.")

            return response

        except Exception as error:

            print("[LOCATION]", repr(error))

            return connection.respond(
                503,
                "Location unavailable"
            )

    # Load main wallpaper
    if path == "/":

        path = "/index.html"

    file = WEB_FILES.get(path)

    # Reject unknown files
    if file is None or not file.is_file():

        return connection.respond(
            404,
            "Not found"
        )

    # Read wallpaper resources
    response = connection.respond(
        200,
        file.read_text(encoding="utf-8-sig")
    )

    # Set content type
    del response.headers["Content-Type"]

    response.headers["Content-Type"] = (
        MIME[file.suffix] + "; charset=utf-8"
    )

    # Disable browser caching
    response.headers["Cache-Control"] = "no-store"

    response.headers["X-Frame-Options"] = "DENY"

    return response

# ================================================
# DESKTOP FOCUS SERVICE
# ================================================

async def run_desktop_focus():

    try:

        from desktop_focus import watch_focus

        print("[INFO] Starting Desktop Focus Service...")

        await watch_focus()

    except Exception as error:

        print(
            "[ERROR] Desktop Focus Service:",
            error
        )

# ================================================
# START SKYSHIFT SERVER
# ================================================

async def main():

    print("[INFO] Starting SkyShift Server...")

    async with serve(

        handle_connection,

        "127.0.0.1",

        47831,

        origins=[
            "http://127.0.0.1:5500",
            "http://localhost:5500",
            "http://127.0.0.1:47831"
        ],

        process_request=serve_wallpaper,

        open_timeout=25,

        max_size=2048

    ):

        print("[SUCCESS] SkyShift Server is running.")

        print("[INFO] Wallpaper: http://127.0.0.1:47831")

        print("[INFO] Spotify: ws://127.0.0.1:47831")

        print("[INFO] Waiting for SkyShift connection...")

        # Start Desktop Focus Service
        focus_task = asyncio.create_task(
            run_desktop_focus()
        )

        try:

            await asyncio.Future()

        finally:

            focus_task.cancel()

            await asyncio.gather(
                focus_task,
                return_exceptions=True
            )


# ================================================
# APPLICATION ENTRY POINT
# ================================================

if __name__ == "__main__":

    try:

        asyncio.run(main())

    except KeyboardInterrupt:

        print("[INFO] SkyShift Spotify Bridge stopped.")