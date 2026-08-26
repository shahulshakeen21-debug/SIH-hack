from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.security import OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
import uvicorn
import json
from typing import List

from . import models, schemas, auth, database, email_parser, threat_engine

# Create database tables
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="AEGIS-TRACE MVP API")

# Setup CORS for the React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for demo purposes and websocket
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass # ignore closed connections

manager = ConnectionManager()

@app.websocket("/ws/dashboard")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection alive
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = auth.get_user_by_username(db, username=form_data.username)
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = auth.get_user_by_username(db, username=user.username)
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/analyze", response_model=schemas.EmailAnalysisResponse)
async def analyze_email(file: UploadFile = File(...), current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    if not file.filename.endswith(".eml"):
        raise HTTPException(status_code=400, detail="File must be an .eml file")
    
    content = await file.read()
    parsed_data = email_parser.parse_eml(content)
    threat_data = threat_engine.analyze_threats(parsed_data)
    
    # Save to db
    db_analysis = models.EmailAnalysis(
        filename=file.filename,
        **{k:v for k,v in parsed_data.items() if k != "body_text"},
        **threat_data
    )
    db.add(db_analysis)
    db.commit()
    db.refresh(db_analysis)
    
    # Broadcast to WebSocket clients
    await manager.broadcast({
        "type": "NEW_ANALYSIS",
        "data": {
            "id": db_analysis.id,
            "filename": db_analysis.filename,
            "risk_score": db_analysis.risk_score,
            "risk_level": db_analysis.risk_level,
            "subject": db_analysis.subject,
            "is_phishing": db_analysis.is_phishing,
            "is_bec": db_analysis.is_bec,
            "timestamp": db_analysis.date
        }
    })
    
    return db_analysis

@app.get("/analyses", response_model=list[schemas.EmailAnalysisResponse])
def get_analyses(skip: int = 0, limit: int = 100, current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    analyses = db.query(models.EmailAnalysis).order_by(models.EmailAnalysis.id.desc()).offset(skip).limit(limit).all()
    return analyses

@app.get("/dashboard/stats")
def get_dashboard_stats(current_user: models.User = Depends(auth.get_current_user), db: Session = Depends(database.get_db)):
    total = db.query(models.EmailAnalysis).count()
    critical = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.risk_level == "Critical").count()
    high = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.risk_level == "High").count()
    medium = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.risk_level == "Medium").count()
    low = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.risk_level == "Low").count()
    
    phishing = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.is_phishing == True).count()
    bec = db.query(models.EmailAnalysis).filter(models.EmailAnalysis.is_bec == True).count()
    
    return {
        "total_scanned": total,
        "critical_threats": critical,
        "high_threats": high,
        "medium_threats": medium,
        "low_threats": low,
        "phishing_detected": phishing,
        "bec_detected": bec
    }

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
