from flask import Blueprint, jsonify

timing_bp = Blueprint('timing', __name__)

TIMINGS = {
    "polling_day": "7:00 AM to 6:00 PM",
    "counting_day": "Starts at 8:00 AM",
    "campaign_deadline": "48 hours before polling"
}

@timing_bp.route('/timing', methods=['GET'])
def get_timing():
    return jsonify(TIMINGS)
