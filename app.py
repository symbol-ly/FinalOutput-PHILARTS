from flask import Flask, render_template, request, url_for, abort
from artworks import ROOMS

app = Flask(
    __name__,
    static_folder="public/static",
    static_url_path="/static"
)

@app.get('/')
def index():
    return render_template('index.html')

@app.get('/museum')
def museum():
    room = request.args.get('room')
    if room is None:
        return render_template('lobby.html', rooms={k:v['name'] for k,v in ROOMS.items()})
    if room not in ROOMS:
        abort(404)
    rooms = []
    for key, info in ROOMS.items():
        arts = [dict(a, artist=info['name'], image=url_for('static', filename=f"artworks/{key}/{a['file']}")) for a in info['artworks']]
        rooms.append(dict(id=key, name=info['name'], artworks=arts))
    return render_template('walkthrough.html', rooms=rooms, initial=list(ROOMS).index(room))

if __name__ == "__main__":
    app.run(debug=True)
