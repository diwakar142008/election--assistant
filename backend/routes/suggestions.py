from flask import Blueprint, jsonify
import random

suggestions_bp = Blueprint('suggestions', __name__)

@suggestions_bp.route('/voting-suggestions', methods=['GET'])
def get_suggestions():
    # Mock crowd prediction logic
    time_slots = [
        {"time": "7:00 AM - 9:00 AM", "crowd": "Moderate", "recommendation": "Good time for early birds."},
        {"time": "9:00 AM - 11:00 AM", "crowd": "Low", "recommendation": "Best time to vote! Shortest queues expected."},
        {"time": "11:00 AM - 2:00 PM", "crowd": "High", "recommendation": "Peak hours. Expect longer wait times."},
        {"time": "2:00 PM - 4:00 PM", "crowd": "Moderate", "recommendation": "Queues starting to thin out."},
        {"time": "4:00 PM - 6:00 PM", "crowd": "Low", "recommendation": "Good time for late voters."}
    ]
    
    # Pick a "best" recommendation
    best = time_slots[1] # 9-11 AM as default best
    
    return jsonify({
        "best_time": best,
        "all_slots": time_slots,
        "general_tip": "Carry a water bottle and wear comfortable footwear."
    })
