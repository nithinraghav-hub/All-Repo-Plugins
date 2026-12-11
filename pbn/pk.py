"""Minimal signed client for the PrintKK business API.

Auth: the `api-key` header is injected by the cloud environment's network
secret for *.printkk.com (a dummy value is sent from here). The signing
secret comes from the PRINTKK_SECRET_KEY environment variable.
Signing guide: https://api-docs.printkk.com/custom/signature.html

CLI:  python3 pk.py GET /api/v1/general/ping
      python3 pk.py GET /api/v1/design/page '{"size": 50}'
"""
import hashlib
import hmac
import json
import os
import sys
import time

import requests

BASE = "https://api.printkk.com"


def _secret():
    s = os.environ.get("PRINTKK_SECRET_KEY")
    if not s:
        raise SystemExit("PRINTKK_SECRET_KEY is not set in this environment")
    return s


def ser(v):
    if isinstance(v, list):
        return "[" + ", ".join(ser(i) for i in v) + "]"
    if isinstance(v, dict):
        return "{" + ", ".join(f"{k}={ser(i)}" for k, i in v.items()) + "}"
    if isinstance(v, bool):
        return str(v).lower()
    return str(v)


def sign(method, path, params):
    n = {k: ser(v) for k, v in params.items()
         if k not in ("signature", "file") and v not in (None, "", "null")}
    s = f"{method.upper()}\n{path}\n" + "&".join(f"{k}={n[k]}" for k in sorted(n))
    return hmac.new(_secret().encode(), s.encode(), hashlib.sha256).hexdigest()


def call(method, path, params=None, files=None):
    """Signed request. GET: params in query. POST/PUT: JSON body, or multipart when files given."""
    params = dict(params or {})
    params["timestamp"] = int(time.time() * 1000)
    params["recvWindow"] = 30000
    params["signature"] = sign(method, path, params)
    h = {"api-key": "dummy-replaced-by-proxy"}
    if method == "GET":
        r = requests.get(BASE + path, params=params, headers=h, timeout=60)
    elif files:
        r = requests.post(BASE + path, data={k: ser(v) for k, v in params.items()},
                          files=files, headers=h, timeout=180)
    else:
        r = requests.request(method, BASE + path, json=params, headers=h, timeout=60)
    try:
        return r.status_code, r.json()
    except ValueError:
        return r.status_code, r.text[:500]


def upload_image(local_path, file_name, tries=4):
    """Upload with retries: PrintKK sometimes answers "Buffer has already been freed"."""
    import time
    for attempt in range(tries):
        try:
            with open(local_path, "rb") as f:
                st, b = call("POST", "/api/v1/image", {"fileName": file_name},
                             files={"file": (file_name, f, "image/png")})
            if st == 200 and isinstance(b, dict) and b.get("success"):
                return b["data"]["id"]
        except requests.RequestException as e:
            st, b = "error", str(e)
        time.sleep(15 * (attempt + 1))
    raise RuntimeError(f"image upload failed after {tries} tries: {st} {b}")


def create_design(body, name, timeout_s=300):
    """POST /design, wait for the task, rename it. Returns the design code."""
    st, b = call("POST", "/api/v1/design", body)
    if st != 200 or not b.get("success"):
        raise RuntimeError(f"design create failed: {st} {b}")
    tid, t0 = b["data"], time.time()
    while True:
        time.sleep(5)
        st, t = call("GET", f"/api/v1/design/task/{tid}")
        status = t["data"]["designTaskStatus"]
        if status != "generating":
            break
        if time.time() - t0 > timeout_s:
            raise RuntimeError(f"design task {tid} still generating after {timeout_s}s")
    if status != "completed":
        raise RuntimeError(f"design task {tid} ended as {status}: {t}")
    code = t["data"]["designCode"]
    call("PUT", f"/api/v1/design/{code}", {"designName": name})
    return code


if __name__ == "__main__":
    m, p = sys.argv[1], sys.argv[2]
    prm = json.loads(sys.argv[3]) if len(sys.argv) > 3 else {}
    st, body = call(m, p, prm)
    print(st)
    print(json.dumps(body, indent=1, ensure_ascii=False)[:int(os.environ.get("MAX", 8000))])
