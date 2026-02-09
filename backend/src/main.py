from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os


from .database import engine, Base
from .routes import auth_routes, user_routes, post_routes, message_routes, follow_routes, interaction_routes


Base.metadata.create_all(bind=engine)

app = FastAPI(title="Instagram Clone API")


upload_dir = "static/uploads"
if not os.path.exists(upload_dir):
    os.makedirs(upload_dir)


app.mount("/static", StaticFiles(directory="static"), name="static")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_routes.router)
app.include_router(user_routes.router)
app.include_router(post_routes.router)
app.include_router(message_routes.router)
app.include_router(follow_routes.router)
app.include_router(interaction_routes.router)

@app.get("/")
def root():
    return {"message": "Instagram Clone API çalışıyor!"}