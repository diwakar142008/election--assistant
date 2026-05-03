from flask import Blueprint, request, jsonify

voter_bp = Blueprint('voter', __name__)

# Mock Voter Database
VOTERS = [
    { "id": "EPIC123456", "name": "Rajesh Kumar", "booth": "Main Primary School, Ward 1", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC654321", "name": "Priya Sharma", "booth": "Community Center, Ward 2", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC987654", "name": "Anbu Selvan", "booth": "Government Hospital, Ward 3", "status": "Eligible", "date": "May 12, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC111222", "name": "Suresh Raina", "booth": "Public Library, Ward 4", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC333444", "name": "Meena Kumari", "booth": "Panchayat Office, Ward 5", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC555666", "name": "Vijay Sethupathi", "booth": "High School, Ward 6", "status": "Eligible", "date": "May 12, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC777888", "name": "Lakshmi Narayanan", "booth": "Post Office, Ward 7", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" },
    { "id": "EPIC999000", "name": "Deepa Jayakumar", "booth": "Anganwadi Center, Ward 8", "status": "Eligible", "date": "May 10, 2026", "time": "7:00 AM - 6:00 PM" }
]

@voter_bp.route('/voter-search', methods=['GET'])
def search_voter():
    query = request.args.get('query', '').upper()
    if not query:
        return jsonify({"error": "Query required"}), 400
    
    # Search by ID or Name (partial match)
    result = [v for v in VOTERS if query in v['id'] or query in v['name'].upper()]
    
    if result:
        return jsonify(result)
    else:
        return jsonify({"message": "Voter not found", "status": "Not Found"}), 404
