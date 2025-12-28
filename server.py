import os
from flask import Flask, render_template, Response, jsonify, request
from flask_cors import CORS
import cv2
import numpy as np
from datetime import datetime

# ---------------------- Configuration ----------------------
class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-here'
    UPLOAD_FOLDER = os.path.join('static', 'uploads')
    MODEL_FOLDER = os.path.join('static', 'assets')
    ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'glb'}
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB


# ---------------------- Initialize Flask ----------------------
app = Flask(__name__, template_folder='templates', static_folder='static')
app.config.from_object(Config)
CORS(app)

# Ensure folders exist
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)
os.makedirs(app.config['MODEL_FOLDER'], exist_ok=True)

# ---------------------- Global State ----------------------
camera = cv2.VideoCapture(0)
scanning = False
room_data = {
    'walls': [],
    'floor': None,
    'ceiling': None,
    'dimensions': {'length': 12, 'width': 10, 'height': 8}
}


# ---------------------- Utility Functions ----------------------
def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']


def process_room_scan(frame):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)

    result = cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR)
    cv2.drawContours(result, contours, -1, (0, 255, 0), 2)

    if len(contours) > 0:
        room_data['walls'] = [cnt.tolist() for cnt in contours]

    return result


def generate_frames():
    while True:
        success, frame = camera.read()
        if not success:
            break

        processed_frame = process_room_scan(frame) if scanning else frame

        # Add timestamp
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cv2.putText(processed_frame, timestamp, (10, 30),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

        ret, buffer = cv2.imencode('.jpg', processed_frame)
        frame_bytes = buffer.tobytes()
        yield (b'--frame\r\n'
               b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')


# ---------------------- Routes ----------------------

@app.route('/')
def index():
    return render_template('ar/index.html')  # Frontend page showing camera


@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')


@app.route('/start_scan', methods=['POST'])
def start_scan():
    global scanning
    scanning = True
    room_data['scan_start_time'] = datetime.now().isoformat()
    return jsonify({'status': 'success', 'message': 'Scanning started'})


@app.route('/stop_scan', methods=['POST'])
def stop_scan():
    global scanning
    scanning = False
    return jsonify({
        'status': 'success',
        'message': 'Scanning stopped',
        'data': room_data
    })


@app.route('/update_dimensions', methods=['POST'])
def update_dimensions():
    data = request.get_json()
    try:
        room_data['dimensions'] = {
            'length': float(data.get('length', 12)),
            'width': float(data.get('width', 10)),
            'height': float(data.get('height', 8))
        }
        return jsonify({'status': 'success', 'data': room_data['dimensions']})
    except ValueError:
        return jsonify({'status': 'error', 'message': 'Invalid dimensions'}), 400


@app.route('/upload_model', methods=['POST'])
def upload_model():
    if 'file' not in request.files:
        return jsonify({'status': 'error', 'message': 'No file part'}), 400

    file = request.files['file']
    if file.filename == '':
        return jsonify({'status': 'error', 'message': 'No selected file'}), 400

    if file and allowed_file(file.filename):
        filename = f"model_{datetime.now().strftime('%Y%m%d_%H%M%S')}.glb"
        save_path = os.path.join(app.config['MODEL_FOLDER'], filename)
        file.save(save_path)
        return jsonify({
            'status': 'success',
            'message': 'Model uploaded',
            'path': f'/static/assets/{filename}'
        })

    return jsonify({'status': 'error', 'message': 'Invalid file type'}), 400


@app.route('/get_models')
def get_models():
    models = []
    try:
        for filename in os.listdir(app.config['MODEL_FOLDER']):
            if filename.endswith('.glb'):
                models.append({
                    'name': filename.split('.')[0],
                    'path': f'/static/assets/{filename}'
                })
    except FileNotFoundError:
        os.makedirs(app.config['MODEL_FOLDER'], exist_ok=True)

    return jsonify({'status': 'success', 'models': models})


# ---------------------- Run Server ----------------------
if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
