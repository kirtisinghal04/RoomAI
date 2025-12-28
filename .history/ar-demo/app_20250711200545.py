from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import cv2
import numpy as np
import base64
import io

app = Flask(__name__)
CORS(app)  # Allow frontend access

@app.route('/')
def index():
    return "RoomAI Backend Running"

@app.route('/detect', methods=['POST'])
def detect_objects():
    data = request.json
    image_data = data['image'].split(",")[1]
    nparr = np.frombuffer(base64.b64decode(image_data), np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    # Simulate detection - Replace with YOLO/OpenCV logic
    detected = [
        {"label": "floor", "x": 100, "y": 200, "width": 300, "height": 20}
    ]

    return jsonify(detected)

if __name__ == '__main__':
    app.run(debug=True)
