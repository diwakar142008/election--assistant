import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("CEREBRAS_API_KEY")
print(f"API Key: {api_key[:10]}...")

client = OpenAI(
    base_url="https://api.cerebras.ai/v1",
    api_key=api_key
)

try:
    response = client.chat.completions.create(
        model="llama-3.1-70b", # Use 70b model for test
        messages=[{"role": "user", "content": "Hello"}],
        max_tokens=10
    )
    print("Response:", response.choices[0].message.content)
except Exception as e:
    print("Error:", e)
