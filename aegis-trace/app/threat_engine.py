import Levenshtein
from typing import List, Dict

KNOWN_DOMAINS = ["google.com", "microsoft.com", "amazon.com", "apple.com", "paypal.com", "bankofamerica.com"]
PHISHING_KEYWORDS = ["verify your account", "update your password", "unauthorized login", "suspend your account"]
BEC_KEYWORDS = ["urgent", "wire transfer", "gift card", "are you at your desk", "confidential"]
FINANCIAL_KEYWORDS = ["invoice", "payment", "wire transfer", "bank details", "routing number"]
HIGH_RISK_COUNTRIES = ["Russian Federation", "North Korea", "Iran", "China"]

def analyze_threats(parsed_email: dict) -> dict:
    is_phishing = False
    is_bec = False
    exec_impersonation = False
    financial_fraud = False
    suspicious_urls = []
    lookalike_domains = []
    risk_score = 0.0
    
    body = parsed_email.get("body_text", "").lower()
    sender = parsed_email.get("sender", "").lower()
    subject = parsed_email.get("subject", "").lower()
    
    # 1. Phishing Detection
    for kw in PHISHING_KEYWORDS:
        if kw in body or kw in subject:
            is_phishing = True
            risk_score += 30
            break
            
    # 2. BEC Detection
    for kw in BEC_KEYWORDS:
        if kw in body or kw in subject:
            is_bec = True
            risk_score += 20
            break
            
    # 3. Financial Fraud
    for kw in FINANCIAL_KEYWORDS:
        if kw in body or kw in subject:
            financial_fraud = True
            risk_score += 15
            break
            
    # 4. Lookalike domains
    if "@" in sender:
        sender_domain = sender.split("@")[-1].strip(">").strip()
        for domain in KNOWN_DOMAINS:
            if sender_domain != domain:
                dist = Levenshtein.distance(sender_domain, domain)
                if 1 <= dist <= 2:
                    lookalike_domains.append(sender_domain)
                    is_phishing = True
                    risk_score += 40
                    
    # 5. Suspicious URLs
    urls = parsed_email.get("extracted_urls", [])
    for url in urls:
        if len(url) > 75 or any(ip in url for ip in parsed_email.get("extracted_ips", [])):
            suspicious_urls.append(url)
            risk_score += 10
            
    # 6. GeoLocation Threat Intelligence
    geos = parsed_email.get("ip_geolocations", [])
    for geo in geos:
        if geo.get("country") in HIGH_RISK_COUNTRIES:
            risk_score += 25
            break # Apply penalty once
            
    # Auth results penalty
    if parsed_email.get("spf_result") == "fail": risk_score += 15
    if parsed_email.get("dkim_result") == "fail": risk_score += 15
    if parsed_email.get("dmarc_result") == "fail": risk_score += 20
    
    # Cap score
    risk_score = min(risk_score, 100.0)
    
    if risk_score > 70:
        risk_level = "Critical"
    elif risk_score > 40:
        risk_level = "High"
    elif risk_score > 15:
        risk_level = "Medium"
    else:
        risk_level = "Low"

    return {
        "is_phishing": is_phishing,
        "is_bec": is_bec,
        "exec_impersonation": exec_impersonation, # Simplified for MVP
        "financial_fraud": financial_fraud,
        "suspicious_urls": suspicious_urls,
        "lookalike_domains": lookalike_domains,
        "risk_score": risk_score,
        "risk_level": risk_level
    }
