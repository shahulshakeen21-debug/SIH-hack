from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: str | None = None

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int

    class Config:
        orm_mode = True

class EmailAnalysisResponse(BaseModel):
    id: int
    filename: str
    sha256_hash: str
    sender: str
    recipient: str
    subject: str
    date: str
    
    spf_result: Optional[str]
    dkim_result: Optional[str]
    dmarc_result: Optional[str]
    
    relay_path: List[Dict[str, Any]]
    extracted_urls: List[str]
    extracted_ips: List[str]
    ip_geolocations: Optional[List[Dict[str, Any]]] = None
    
    is_phishing: bool
    is_bec: bool
    exec_impersonation: bool
    financial_fraud: bool
    suspicious_urls: List[str]
    lookalike_domains: List[str]
    
    risk_score: float
    risk_level: str

    class Config:
        orm_mode = True
