from sqlalchemy import Column, Integer, String, Float, Boolean, ForeignKey, Text, JSON
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class EmailAnalysis(Base):
    __tablename__ = "email_analyses"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String)
    sha256_hash = Column(String, index=True)
    sender = Column(String)
    recipient = Column(String)
    subject = Column(String)
    date = Column(String)
    
    # Auth results
    spf_result = Column(String)
    dkim_result = Column(String)
    dmarc_result = Column(String)
    
    # Extracted data
    relay_path = Column(JSON) # List of dictionaries
    extracted_urls = Column(JSON)
    extracted_ips = Column(JSON)
    ip_geolocations = Column(JSON) # List of geolocation dictionaries
    
    # Threat indicators
    is_phishing = Column(Boolean, default=False)
    is_bec = Column(Boolean, default=False)
    exec_impersonation = Column(Boolean, default=False)
    financial_fraud = Column(Boolean, default=False)
    suspicious_urls = Column(JSON)
    lookalike_domains = Column(JSON)
    
    # Final Score
    risk_score = Column(Float, default=0.0)
    risk_level = Column(String, default="Low") # Low, Medium, High, Critical
