from flask import Blueprint, jsonify

booth_bp = Blueprint('booth', __name__)

BOOTHS = [
    { "id": 1, "name": "Main Primary School, Ward 1", "lat": 13.0827, "lng": 80.2707, "address": "123, School St, Chennai" },
    { "id": 2, "name": "Community Center, Ward 2", "lat": 13.0850, "lng": 80.2750, "address": "456, Center Rd, Chennai" },
    { "id": 3, "name": "Government Hospital, Ward 3", "lat": 13.0900, "lng": 80.2800, "address": "789, Hospital Ave, Chennai" }
]

@booth_bp.route('/booth', methods=['GET'])
def get_booths():
    return jsonify(BOOTHS)
