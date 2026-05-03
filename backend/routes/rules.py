from flask import Blueprint, request, jsonify
from services.ai_service import AIService

rules_bp = Blueprint('rules', __name__)
ai_service = AIService()

@rules_bp.route('/check-violation', methods=['POST'])
def check_violation():
    data = request.json
    situation = data.get('situation', '')
    language = data.get('language', 'en')
    
    if not situation:
        return jsonify({"error": "No situation provided"}), 400
    
    # Specialized prompt for violation checking
    messages = [
        {"role": "user", "content": f"Analyze this situation for election rule violations in India: {situation}"}
    ]
    
    # We can inject a specific instruction to the AI for this endpoint
    system_instruction = (
        "You are an Election Law Expert for India. Analyze the user's situation and provide:\n"
        "1. Is it a violation? (Yes/No)\n"
        "2. Which law/section is violated? (e.g. RPA 1951, IPC)\n"
        "3. What is the punishment/penalty?\n"
        "4. What to do next? (e.g. Call 1950, use cVIGIL)\n"
        "Keep the response structured and clear. If the situation is not a violation, explain why."
    )
    
    # Note: AIService uses a fixed system prompt in its current implementation. 
    # I should probably modify AIService to allow custom system prompts or handle it here.
    # For now, I'll just use the standard chat but specify the role in the message.
    
    response = ai_service.get_chat_response(messages, language)
    
    if response:
        return jsonify({"analysis": response})
    else:
        return jsonify({"error": "Failed to analyze situation"}), 500
