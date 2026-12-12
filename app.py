
import os

from flask import Flask, render_template, request, abort
from dotenv import load_dotenv
from supabase import create_client


# ==================================================
# SUPABASE CONFIGURATION
# ==================================================

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("Missing Supabase credentials.")

supabase = create_client(
    SUPABASE_URL,
    SUPABASE_KEY
)


# ==================================================
# FLASK CONFIGURATION
# ==================================================

app = Flask(
    __name__,
    static_folder="public/static",
    static_url_path="/static"
)


# ==================================================
# RETRIEVE ARTISTS AND ARTWORKS FROM SUPABASE
# ==================================================


def get_rooms():

    # Retrieve all artists
    artists = (
        supabase.table("artists")
        .select("id, name")
        .order("id")
        .execute()
        .data
    )

    # Retrieve all uploaded artworks
    artworks = (
        supabase.table("artworks")
        .select(
            "id, artist_id, frame_number, title, "
            "description, image_url, author_name, reference"
        )
        .order("frame_number")
        .execute()
        .data
    )

    rooms = []

    for artist in artists:

        artist_artworks = []

        for art in artworks:

            if art["artist_id"] == artist["id"]:

                artist_artworks.append({
                    "id": art["id"],
                    "title": art["title"],
                    "description": art["description"],
                    "image": art["image_url"],
                    "frameNumber": art["frame_number"],
                    "artist": artist["name"],
                    "author": art.get("author_name") or "",
                    "reference": art.get("reference") or ""
                })

        rooms.append({
            "id": str(artist["id"]),
            "name": artist["name"],
            "artworks": artist_artworks
        })

    return rooms



# ==================================================
# HOME PAGE
# ==================================================

@app.get("/")
def index():

    return render_template("index.html")


# ==================================================
# MUSEUM AND ARTIST ROOMS
# ==================================================

@app.get("/museum")
def museum():

    room = request.args.get("room")

    rooms = get_rooms()

    # DISPLAY ALL ARTIST DOORS
    if room is None:

        return render_template(
            "lobby.html",
            rooms={
                artist["id"]: artist["name"]
                for artist in rooms
            }
        )

    # FIND SELECTED ARTIST ROOM
    room_ids = [
        artist["id"]
        for artist in rooms
    ]

    # VALIDATE ROOM
    if room not in room_ids:

        abort(404)

    initial = room_ids.index(room)

    # DISPLAY 3D ARTIST ROOM
    return render_template(
        "walkthrough.html",
        rooms=rooms,
        initial=initial
    )

# ==================================================
# ARTIST LOGIN PAGE
# ==================================================

@app.get("/login")
def login():
    return render_template("login.html")

# ==================================================
# ARTIST SIGN UP PAGE
# ==================================================

@app.get("/signup")
def signup():
    return render_template("signup.html")


# ==================================================
# SUPABASE PUBLIC CONFIGURATION
# ==================================================

@app.context_processor
def inject_supabase_config():
    return {
        "supabase_url": SUPABASE_URL,
        "supabase_key": SUPABASE_KEY
    }

# ==================================================
# RUN APPLICATION
# ==================================================

if __name__ == "__main__":

    app.run(debug=False)
