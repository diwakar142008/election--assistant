from flask import Blueprint, jsonify

quiz_bp = Blueprint('quiz', __name__)

QUIZ_QUESTIONS = [
    { "q": "When was the Election Commission of India established?", "options": ["January 25, 1950", "August 15, 1947", "January 26, 1950", "November 26, 1949"], "answer": 0, "explanation": "The ECI was established on January 25, 1950, a day before India became a Republic." },
    { "q": "How many elected seats are there in Lok Sabha?", "options": ["442", "543", "552", "500"], "answer": 1, "explanation": "Lok Sabha has 543 elected seats. The maximum constitutional strength is 552." },
    { "q": "What does NOTA stand for?", "options": ["No Option To Act", "None Of The Above", "Not One To Agree", "No Other Than Allowed"], "answer": 1, "explanation": "NOTA allows voters to officially reject all candidates on the ballot." },
    { "q": "In which state was EVM first used?", "options": ["Tamil Nadu", "Maharashtra", "Kerala", "Karnataka"], "answer": 2, "explanation": "EVMs were first used in the 1982 Kerala Legislative Assembly by-election in Paravur." },
    { "q": "What is the minimum voting age in India?", "options": ["21 years", "25 years", "18 years", "16 years"], "answer": 2, "explanation": "The 61st Constitutional Amendment (1988) lowered the voting age from 21 to 18." },
    { "q": "What is the term length of Lok Sabha?", "options": ["4 years", "6 years", "5 years", "3 years"], "answer": 2, "explanation": "Lok Sabha has a 5-year term unless dissolved earlier by the President." },
    { "q": "What is the Model Code of Conduct?", "options": ["A law passed by Parliament", "Guidelines for parties during elections", "EVM operating manual", "Voter registration rules"], "answer": 1, "explanation": "MCC is a set of guidelines issued by ECI for political parties and candidates during elections." },
    { "q": "Which article of the Constitution deals with the Election Commission?", "options": ["Article 324", "Article 356", "Article 370", "Article 280"], "answer": 0, "explanation": "Article 324 vests the superintendence, direction, and control of elections in the ECI." },
    { "q": "What color is the indelible ink used in Indian elections?", "options": ["Blue", "Black", "Purple/Violet", "Green"], "answer": 2, "explanation": "The ink contains silver nitrate and appears purple/violet when applied to the finger." },
    { "q": "How many phases were in the 2024 General Election?", "options": ["5", "6", "7", "9"], "answer": 2, "explanation": "The 2024 Lok Sabha elections were conducted in 7 phases from April 19 to June 1." }
]

@quiz_bp.route('/quiz', methods=['GET'])
def get_quiz():
    return jsonify(QUIZ_QUESTIONS)
