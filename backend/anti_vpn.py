import ipaddress
import json
import logging
import urllib.request
from typing import Optional
from fastapi import Request

from config import DEV_BYPASS_GPS, LOCAL_DEV_MODE, VPN_CHECK_API_URL, VPN_CHECK_API_KEY
from geofence import haversine_meters

logger = logging.getLogger("smartdine.anti_vpn")


def extract_client_ip(request: Request) -> str:
    cf_ip = request.headers.get("cf-connecting-ip")
    if cf_ip:
        return cf_ip.strip()
    xff = request.headers.get("x-forwarded-for")
    if xff:
        first_ip = xff.split(",")[0].strip()
        if first_ip:
            return first_ip
    if request.client and request.client.host:
        return request.client.host
    return "127.0.0.1"


def mask_ip(ip: str) -> str:
    if ":" in ip:
        parts = ip.split(":")
        return ":".join(parts[:3]) + ":****"
    parts = ip.split(".")
    if len(parts) == 4:
        return f"{parts[0]}.{parts[1]}.***.{parts[3]}"
    return "***"


def is_local_or_private_ip(ip: str) -> bool:
    try:
        addr = ipaddress.ip_address(ip)
        return addr.is_loopback or addr.is_private or addr.is_link_local
    except ValueError:
        return ip in ("127.0.0.1", "::1", "localhost")


def check_ip_vpn_or_proxy(request: Request, client_timezone: Optional[str] = None) -> dict:
    ip = extract_client_ip(request)

    # Local header override for testing or reverse proxy flags
    if request.headers.get("x-proxy-detected", "").lower() in ("1", "true", "yes"):
        return {
            "blocked": True,
            "error_code": "VPN_DETECTED",
            "reason": "Proxy/VPN header detected",
            "ip": mask_ip(ip),
        }

    cf_country = request.headers.get("cf-ipcountry", "").upper()
    if cf_country and cf_country not in ("IN", "XX", "T1"):
        return {
            "blocked": True,
            "error_code": "VPN_DETECTED",
            "reason": f"Non-India Cloudflare country ({cf_country})",
            "ip": mask_ip(ip),
        }
    if cf_country == "T1":  # Tor exit node
        return {
            "blocked": True,
            "error_code": "VPN_DETECTED",
            "reason": "Tor exit node detected",
            "ip": mask_ip(ip),
        }

    if is_local_or_private_ip(ip) and (DEV_BYPASS_GPS or LOCAL_DEV_MODE):
        return {"blocked": False, "ip": mask_ip(ip)}

    # Optional configured VPN/Proxy API lookup
    if VPN_CHECK_API_URL:
        try:
            url = VPN_CHECK_API_URL.replace("{ip}", ip)
            if VPN_CHECK_API_KEY and "{key}" in url:
                url = url.replace("{key}", VPN_CHECK_API_KEY)
            elif VPN_CHECK_API_KEY and "key=" not in url:
                sep = "&" if "?" in url else "?"
                url = f"{url}{sep}key={VPN_CHECK_API_KEY}"

            req = urllib.request.Request(url, headers={"User-Agent": "SmartDineOS/1.0"})
            with urllib.request.urlopen(req, timeout=2.5) as resp:
                data = json.loads(resp.read().decode("utf-8"))

            is_vpn = bool(
                data.get("vpn")
                or data.get("proxy")
                or data.get("tor")
                or data.get("hosting")
                or (isinstance(data.get(ip), dict) and data[ip].get("proxy") == "yes")
            )
            country = str(
                data.get("country")
                or data.get("countryCode")
                or data.get("country_code")
                or ""
            ).upper()

            if is_vpn:
                return {
                    "blocked": True,
                    "error_code": "VPN_DETECTED",
                    "reason": "VPN, proxy, or datacenter IP flagged by lookup",
                    "ip": mask_ip(ip),
                }
            if country and country not in ("IN", "INDIA"):
                return {
                    "blocked": True,
                    "error_code": "VPN_DETECTED",
                    "reason": f"IP country mismatch ({country})",
                    "ip": mask_ip(ip),
                }
        except Exception as exc:
            logger.warning("VPN lookup failed gracefully for %s: %s", mask_ip(ip), exc)

    # Soft timezone + suspicious signal check
    if client_timezone and client_timezone != "Asia/Kolkata" and cf_country and cf_country != "IN":
        return {
            "blocked": True,
            "error_code": "VPN_DETECTED",
            "reason": f"Timezone ({client_timezone}) + IP mismatch",
            "ip": mask_ip(ip),
        }

    return {"blocked": False, "ip": mask_ip(ip)}


def check_gps_telemetry_spoof(
    lat: Optional[float],
    lng: Optional[float],
    accuracy: Optional[float],
    samples: Optional[list] = None,
) -> dict:
    if lat is not None and (lat < -90 or lat > 90):
        return {"blocked": True, "error_code": "GPS_SPOOF_SUSPECTED", "reason": "Invalid latitude"}
    if lng is not None and (lng < -180 or lng > 180):
        return {"blocked": True, "error_code": "GPS_SPOOF_SUSPECTED", "reason": "Invalid longitude"}
    if accuracy is not None and accuracy <= 0:
        return {"blocked": True, "error_code": "GPS_SPOOF_SUSPECTED", "reason": "Unrealistic <= 0m accuracy"}

    if samples and len(samples) >= 2:
        exact_one_count = 0
        for s in samples:
            s_acc = s.get("accuracy")
            if s_acc is not None and s_acc <= 0:
                return {"blocked": True, "error_code": "GPS_SPOOF_SUSPECTED", "reason": "Sample accuracy <= 0"}
            if s_acc == 1:
                exact_one_count += 1

        if exact_one_count >= 2:
            return {
                "blocked": True,
                "error_code": "GPS_SPOOF_SUSPECTED",
                "reason": "Repeated exact 1m indoor accuracy (mock GPS signature)",
            }

        # Check teleportation speed between consecutive samples
        for i in range(1, len(samples)):
            prev_s = samples[i - 1]
            curr_s = samples[i]
            if (
                prev_s.get("lat") is not None
                and prev_s.get("lng") is not None
                and curr_s.get("lat") is not None
                and curr_s.get("lng") is not None
                and prev_s.get("timestamp") is not None
                and curr_s.get("timestamp") is not None
            ):
                dt_sec = abs(curr_s["timestamp"] - prev_s["timestamp"]) / 1000.0
                if dt_sec >= 0.5:
                    jump_m = haversine_meters(prev_s["lat"], prev_s["lng"], curr_s["lat"], curr_s["lng"])
                    if jump_m > 100 and dt_sec <= 2.5:
                        return {
                            "blocked": True,
                            "error_code": "GPS_SPOOF_SUSPECTED",
                            "reason": f"Impossible GPS jump ({int(jump_m)}m in {dt_sec:.1f}s)",
                        }

    return {"blocked": False}
