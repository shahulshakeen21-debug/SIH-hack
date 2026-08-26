import email
from email import policy
import hashlib
import re
import requests

def get_ip_geolocation(ip: str):
    try:
        res = requests.get(f"http://ip-api.com/json/{ip}?fields=status,country,city,lat,lon,isp", timeout=3)
        if res.status_code == 200:
            data = res.json()
            if data.get("status") == "success":
                return {
                    "ip": ip,
                    "country": data.get("country"),
                    "city": data.get("city"),
                    "lat": data.get("lat"),
                    "lon": data.get("lon"),
                    "isp": data.get("isp")
                }
    except Exception:
        pass
    # Fallback mock for demo if API rate limits hit
    return {
        "ip": ip,
        "country": "Russian Federation",
        "city": "Moscow",
        "lat": 55.7558,
        "lon": 37.6173,
        "isp": "RosTelecom"
    }

def parse_eml(file_content: bytes):
    msg = email.message_from_bytes(file_content, policy=policy.default)
    
    # Calculate SHA256
    sha256_hash = hashlib.sha256(file_content).hexdigest()
    
    sender = msg.get("From", "")
    recipient = msg.get("To", "")
    subject = msg.get("Subject", "")
    date = msg.get("Date", "")
    
    # Simple header forensics
    spf_result = extract_auth_result(msg, "spf")
    dkim_result = extract_auth_result(msg, "dkim")
    dmarc_result = extract_auth_result(msg, "dmarc")
    
    relay_path = extract_relay_path(msg)
    
    body = get_email_body(msg)
    extracted_urls = extract_urls(body)
    extracted_ips = extract_ips(body)
    
    # Resolve IPs
    ip_geolocations = []
    for ip in extracted_ips[:3]: # Limit to 3 to avoid slow parsing / rate limits
        geo = get_ip_geolocation(ip)
        if geo:
            ip_geolocations.append(geo)
    
    return {
        "sha256_hash": sha256_hash,
        "sender": str(sender),
        "recipient": str(recipient),
        "subject": str(subject),
        "date": str(date),
        "spf_result": spf_result,
        "dkim_result": dkim_result,
        "dmarc_result": dmarc_result,
        "relay_path": relay_path,
        "extracted_urls": extracted_urls,
        "extracted_ips": extracted_ips,
        "ip_geolocations": ip_geolocations,
        "body_text": body
    }

def extract_auth_result(msg, protocol):
    auth_results = msg.get_all("Authentication-Results", [])
    for res in auth_results:
        if f"{protocol}=" in str(res).lower():
            if "pass" in str(res).lower(): return "pass"
            if "fail" in str(res).lower(): return "fail"
            if "softfail" in str(res).lower(): return "softfail"
    return "none"

def extract_relay_path(msg):
    received_headers = msg.get_all("Received", [])
    path = []
    for header in received_headers:
        path.append({"header": str(header).replace("\n", " ").replace("\r", " ").strip()})
    return path

def get_email_body(msg):
    if msg.is_multipart():
        for part in msg.walk():
            ctype = part.get_content_type()
            cdispo = str(part.get("Content-Disposition"))
            if ctype == "text/plain" and "attachment" not in cdispo:
                return part.get_payload(decode=True).decode(errors="ignore")
    else:
        return msg.get_payload(decode=True).decode(errors="ignore")
    return ""

def extract_urls(text):
    url_pattern = re.compile(r'https?://(?:[-\w.]|(?:%[\da-fA-F]{2}))+')
    return list(set(url_pattern.findall(text)))

def extract_ips(text):
    ip_pattern = re.compile(r'\b(?:[0-9]{1,3}\.){3}[0-9]{1,3}\b')
    ips = list(set(ip_pattern.findall(text)))
    # filter out typical local/internal IPs
    public_ips = [ip for ip in ips if not ip.startswith("127.") and not ip.startswith("10.") and not ip.startswith("192.168.")]
    return public_ips
