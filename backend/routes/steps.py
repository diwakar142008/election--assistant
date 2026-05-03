from flask import Blueprint, jsonify

steps_bp = Blueprint('steps', __name__)

TIMELINE = [
    { "icon": "📢", "title": "Election Announcement", "desc": "ECI announces dates, constituencies, and full schedule." },
    { "icon": "📋", "title": "Model Code of Conduct", "desc": "MCC activates immediately — no policy announcements by ruling party." },
    { "icon": "📝", "title": "Nomination Filing", "desc": "Candidates submit nominations with deposits and affidavits." },
    { "icon": "🔍", "title": "Scrutiny of Nominations", "desc": "Returning officers verify eligibility and documents." },
    { "icon": "↩️", "title": "Withdrawal Period", "desc": "Last chance for candidates to withdraw their candidature." },
    { "icon": "📣", "title": "Election Campaigning", "desc": "Rallies, door-to-door campaigns, and media outreach begin." },
    { "icon": "🔇", "title": "Campaign Silence (48hrs)", "desc": "All campaigning stops 48 hours before polling to ensure fair voting." },
    { "icon": "🗳️", "title": "Polling Day", "desc": "Voters cast ballots via EVM at designated polling booths." },
    { "icon": "🔒", "title": "EVM Sealing & Storage", "desc": "EVMs are sealed, signed by agents, and stored in strong rooms." },
    { "icon": "📊", "title": "Vote Counting Day", "desc": "Counting begins at 8 AM with postal ballots first, then EVMs." },
    { "icon": "🏆", "title": "Results Declaration", "desc": "Winners declared, certificates issued, and government formation begins." }
]

@steps_bp.route('/steps', methods=['GET'])
def get_steps():
    return jsonify(TIMELINE)
