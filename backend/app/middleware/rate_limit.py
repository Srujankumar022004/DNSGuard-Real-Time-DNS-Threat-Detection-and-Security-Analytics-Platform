from collections import deque
from threading import Lock
from time import monotonic

from fastapi import Request
from fastapi.responses import JSONResponse


WINDOW_SECONDS = 60
MAX_REQUESTS = 30
MAX_TRACKED_CLIENTS = 2000
MAX_BODY_BYTES = 4096

request_history = {}
history_lock = Lock()


async def simulation_rate_limit(request: Request, call_next):

    if (
        request.method != "POST"
        or request.url.path.rstrip("/") != "/api/simulation/run"
    ):
        return await call_next(request)

    now = monotonic()

    client_ip = (
        request.client.host
        if request.client
        else "unknown"
    )

    with history_lock:

        expired_clients = []

        for key, timestamps in request_history.items():

            while (
                timestamps
                and now - timestamps[0] >= WINDOW_SECONDS
            ):
                timestamps.popleft()

            if not timestamps:
                expired_clients.append(key)

        for key in expired_clients:
            del request_history[key]

        if (
            client_ip not in request_history
            and len(request_history) >= MAX_TRACKED_CLIENTS
        ):
            return JSONResponse(
                status_code=429,
                content={"detail": "Demo capacity reached."},
                headers={"Retry-After": "60"}
            )

        timestamps = request_history.setdefault(
            client_ip,
            deque()
        )

        if len(timestamps) >= MAX_REQUESTS:

            return JSONResponse(
                status_code=429,
                content={
                    "detail": (
                        "Simulation request limit exceeded. "
                        "Please try again shortly."
                    )
                },
                headers={"Retry-After": "60"}
            )

        timestamps.append(now)

    content_length = request.headers.get("content-length")

    if content_length is None:
        return JSONResponse(
            status_code=411,
            content={"detail": "Content-Length required."}
        )

    try:
        size = int(content_length)
    except ValueError:
        return JSONResponse(
            status_code=400,
            content={"detail": "Invalid Content-Length."}
        )

    if size < 0 or size > MAX_BODY_BYTES:
        return JSONResponse(
            status_code=413,
            content={"detail": "Request body too large."}
        )

    return await call_next(request)