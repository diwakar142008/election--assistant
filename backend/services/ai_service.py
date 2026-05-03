import os
from groq import Groq

class AIService:
    def __init__(self):
        api_key = os.getenv("VITE_GROQ_API_KEY")
        if not api_key:
            api_key = os.getenv("CEREBRAS_API_KEY")
            
        if not api_key:
            raise ValueError("API Key is not set in environment variables.")
        
        # Using Groq for the requested model
        self.client = Groq(api_key=api_key)
        
        self.system_prompt = (
            "You are VoteBot, an expert friendly Indian election assistant. \n"
            "Format your responses clearly with bullet points or numbered lists when applicable.\n"
            "Keep responses concise (under 200 words).\n"
            "Use simple language that everyone can understand.\n"
            "Add relevant emojis occasionally.\n"
            "Always end with: 'Want to know more about: [related topic]?'\n"
            "If Tamil mode is active, respond entirely in Tamil language.\n"
            "Topics: Lok Sabha, Vidhan Sabha, voter registration, EVM, NOTA, \n"
            "Model Code of Conduct, election phases, voting process, election laws."
        )

    def get_chat_response(self, messages, language="en"):
        lang_instruction = " IMPORTANT: Respond entirely in Tamil language." if language == "ta" else ""
        
        system_message = {"role": "system", "content": self.system_prompt + lang_instruction}
        
        formatted_messages = [system_message]
        for msg in messages:
            formatted_messages.append({"role": msg['role'], "content": msg['content']})

        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=formatted_messages,
                max_tokens=1024,
                stream=False
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"AI Service Error: {e}")
            return None

    def stream_chat_response(self, messages, language="en"):
        lang_instruction = " IMPORTANT: Respond entirely in Tamil language." if language == "ta" else ""
        system_message = {"role": "system", "content": self.system_prompt + lang_instruction}
        
        formatted_messages = [system_message]
        for msg in messages:
            formatted_messages.append({"role": msg['role'], "content": msg['content']})

        try:
            stream = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=formatted_messages,
                max_tokens=1024,
                stream=True
            )
            for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
        except Exception as e:
            print(f"AI Streaming Error: {e}")
            yield f"Error: {str(e)}"

    def generate_email(self, issue_type, description):
        prompt = (
            f"Generate a formal email to the Election Commission of India regarding: {issue_type} - {description}. "
            "Make it professional, clear and concise. Include: proper salutation, clear description of issue, "
            "request for action, and formal closing. Keep under 200 words."
        )
        try:
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[{"role": "user", "content": prompt}],
                max_tokens=500
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"Email Generation Error: {e}")
            return None
