from flask import Blueprint, request, jsonify, Response, stream_with_context
from services.ai_service import AIService

chat_bp = Blueprint('chat', __name__)
ai_service = AIService()

@chat_bp.route('/chat', methods=['POST'])
def chat():
    data = request.json
    messages = data.get('messages', [])
    language = data.get('language', 'en')
    
    if not messages:
        return jsonify({"error": "No messages provided"}), 400
    
    response = ai_service.get_chat_response(messages, language)
    
    if response:
        return jsonify({"response": response})
    else:
        return jsonify({"error": "Failed to get response from AI service"}), 500

@chat_bp.route('/chat-stream', methods=['POST'])
def chat_stream():
    data = request.json
    messages = data.get('messages', [])
    language = data.get('language', 'en')
    
    def generate():
        for chunk in ai_service.stream_chat_response(messages, language):
            yield chunk

    return Response(stream_with_context(generate()), mimetype='text/plain')

@chat_bp.route('/generate-email', methods=['POST'])
def generate_email():
    data = request.json
    issue_type = data.get('issueType')
    description = data.get('description')
    
    email_content = ai_service.generate_email(issue_type, description)
    if email_content:
        return jsonify({"email": email_content})
    else:
        return jsonify({"error": "Failed to generate email"}), 500
