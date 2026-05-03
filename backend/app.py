from flask import Flask, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# Placeholder for route registrations
from routes.chat import chat_bp
from routes.quiz import quiz_bp
from routes.steps import steps_bp
from routes.booth import booth_bp
from routes.timing import timing_bp
from routes.voter import voter_bp
from routes.suggestions import suggestions_bp
from routes.rules import rules_bp

app.register_blueprint(chat_bp, url_prefix='/api')
app.register_blueprint(quiz_bp, url_prefix='/api')
app.register_blueprint(steps_bp, url_prefix='/api')
app.register_blueprint(booth_bp, url_prefix='/api')
app.register_blueprint(timing_bp, url_prefix='/api')
app.register_blueprint(voter_bp, url_prefix='/api')
app.register_blueprint(suggestions_bp, url_prefix='/api')
app.register_blueprint(rules_bp, url_prefix='/api')

@app.route('/')
def health_check():
    return jsonify({"status": "healthy", "message": "Election Guide Assistant API is running"})

if __name__ == '__main__':
    app.run(debug=True, port=5001)
