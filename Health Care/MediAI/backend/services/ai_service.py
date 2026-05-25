import os
import base64
import io
import requests
from PyPDF2 import PdfReader
from PIL import Image
from config import Config

class AIService:
    
    @staticmethod
    def get_headers():
        return {
            "Authorization": f"Bearer {Config.OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://mediai-healthcare.com", # Required by OpenRouter
            "X-Title": "MediAI Healthcare Assistant"
        }

    @staticmethod
    def query_llm(messages, model="google/gemini-2.5-flash"):
        """
        Generic helper to send conversation prompts to OpenRouter.
        """
        if not Config.OPENROUTER_API_KEY:
            raise ValueError("OpenRouter API Key not set in environment variables.")
        
        payload = {
            "model": model,
            "messages": messages,
            "temperature": 0.3,
            "max_tokens": 1500
        }
        
        try:
            response = requests.post(
                Config.OPENROUTER_URL,
                headers=AIService.get_headers(),
                json=payload,
                timeout=45
            )
            
            if response.status_code != 200:
                print(f"OpenRouter Error Details: {response.text}")
                raise Exception(f"OpenRouter API returned status code {response.status_code}: {response.text}")
            
            res_data = response.json()
            if 'choices' in res_data and len(res_data['choices']) > 0:
                return res_data['choices'][0]['message']['content']
            else:
                raise Exception("Invalid response structure from OpenRouter")
                
        except requests.exceptions.RequestException as e:
            raise Exception(f"Failed to communicate with OpenRouter API: {str(e)}")

    @staticmethod
    def analyze_symptoms(symptoms, age, gender, medical_history, model="google/gemini-2.5-flash", patient_context=None):
        """
        Symptom Analysis: Generates possible conditions, severity, suggestions, and recommendations.
        """
        system_prompt = (
            "You are a compassionate, highly expert clinical AI Assistant. Your task is to analyze user-reported symptoms. "
            "IMPORTANT: You MUST include this explicit disclaimer at the top of your response in bold: "
            "**DISCLAIMER: This application provides informational support only and is not a substitute for professional medical advice.**\n\n"
            "Analyze the symptoms based on user factors (Age, Gender, Medical History).\n"
            "Format your output in beautifully clean, structural Markdown with sections:\n"
            "1. **Clinical Assessment Summary**: A plain English translation of what might be happening.\n"
            "2. **Possible Conditions**: A list of 2-3 possible causes, explaining why. State clearly that this is NOT a diagnosis.\n"
            "3. **Severity Assessment**: Categorize as LOW, MEDIUM, or HIGH, explaining why.\n"
            "4. **Actionable Suggestions**: Practical wellness steps, symptom-relief pointers, and lifestyle advice.\n"
            "5. **When to See a Doctor / Red Flags**: Clear guidelines on when to seek prompt or immediate medical attention.\n\n"
            "Tone: Empathetic, precise, professional, cautious."
        )
        
        if patient_context:
            system_prompt += (
                f"\n\nUNIFIED PATIENT CONTEXT (from other sections like tracker, diets, and lab reports):\n"
                f"{patient_context}\n"
                f"Refer to these records to deliver a highly cohesive, holistic clinical assessment."
            )
        
        user_prompt = (
            f"User Profile:\n"
            f"- Age: {age if age else 'Not specified'}\n"
            f"- Gender: {gender if gender else 'Not specified'}\n"
            f"- Medical History: {medical_history if medical_history else 'None reported'}\n\n"
            f"Reported Symptoms: {symptoms}\n\n"
            f"Analyze symptoms and provide clinical assessments."
        )
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        return AIService.query_llm(messages, model=model)

    @staticmethod
    def health_chat(history, user_message, user_profile=None, model="google/gemini-2.5-flash"):
        """
        Interactive general health chat bot. Maintain dialogue context and output friendly answers.
        """
        system_prompt = (
            "You are MediAI, an advanced medical and wellness chat assistant. You help answer health queries, "
            "explain physiological processes, and offer wellness guidance.\n"
            "IMPORTANT: Always output this disclaimer at the top of your conversation when answering queries: "
            "**DISCLAIMER: This application provides informational support only and is not a substitute for professional medical advice.**\n\n"
            "Format responses in easy-to-read markdown. Use bullet points and bolding to structure the response. "
            "Always maintain a warm, conversational, encouraging, yet clinical tone. Keep responses helpful and concise."
        )
        
        if user_profile:
            system_prompt += (
                f"\n\nYou are talking to: {user_profile.get('name', 'User')}, "
                f"Age: {user_profile.get('age', 'N/A')}, Gender: {user_profile.get('gender', 'N/A')}, "
                f"Medical History: {user_profile.get('medical_history', 'None')}"
            )
            if user_profile.get('unified_context'):
                system_prompt += (
                    f"\n\nHere is the UNIFIED PATIENT CONTEXT from all other options in the MediAI app (including symptoms logs, tracker logs, diet plans, and lab summaries):\n"
                    f"{user_profile.get('unified_context')}\n"
                    f"IMPORTANT: You have full access to these cross-option details! Use them to provide holistic, connected clinical guidance."
                )
            
        messages = [{"role": "system", "content": system_prompt}]
        
        # Append recent history
        for msg in history[-8:]: # Keep last 8 messages
            messages.append({"role": msg["role"], "content": msg["content"]})
            
        # Append latest user query
        messages.append({"role": "user", "content": user_message})
        
        return AIService.query_llm(messages, model=model)

    @staticmethod
    def generate_diet(height, weight, age, fitness_goal, food_preferences, model="google/gemini-2.5-flash", patient_context=None):
        """
        Generates healthy, visually rich diet plans and calorie/macro suggestions.
        """
        system_prompt = (
            "You are a professional clinical dietitian. "
            "IMPORTANT: You MUST include this explicit disclaimer at the top of your response: "
            "**DISCLAIMER: This application provides informational support only and is not a substitute for professional medical advice.**\n\n"
            "Calculate estimated Daily Energy Expenditure (TDEE) and caloric needs based on user stats.\n"
            "Create a beautifully formatted nutritional markdown page featuring:\n"
            "1. **Caloric & Macro Profile**: Estimated daily calories, protein (g), carbs (g), and fats (g).\n"
            "2. **Daily Meal Plan**: Structured outline for Breakfast, Mid-Morning Snack, Lunch, Evening Snack, and Dinner.\n"
            "3. **Nutrition & Lifestyle Tips**: Core guidelines, hydration targets, and foods to avoid or embrace.\n"
            "4. **Shopping/Grocery Suggestions**: Structured recommendations to help prepare meals."
        )
        
        if patient_context:
            system_prompt += (
                f"\n\nUNIFIED PATIENT CONTEXT (from symptom logs, trackers, and lab reports):\n"
                f"{patient_context}\n"
                f"Refer to these records to deliver a cohesive dietary recommendation that accommodates active symptoms, rest trends, and clinical lab parameters."
            )
        
        user_prompt = (
            f"User Statistics:\n"
            f"- Height: {height} cm\n"
            f"- Weight: {weight} kg\n"
            f"- Age: {age} years\n"
            f"- Fitness Goal: {fitness_goal}\n"
            f"- Food Preferences / Restrictions: {food_preferences if food_preferences else 'No specific preferences'}\n\n"
            f"Generate a robust personalized diet plan."
        )
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        return AIService.query_llm(messages, model=model)

    @staticmethod
    def analyze_report(file_bytes, filename, mime_type, model="google/gemini-2.5-flash", patient_context=None):
        """
        Analyzes laboratory medical reports, diagnostic panels, or scans (PDF/Images).
        If image, base64 encodes it and uses OpenRouter's vision API.
        If PDF, uses PyPDF2 to parse text and send standard request.
        """
        system_prompt = (
            "You are a clinical report parsing assistant. Your task is to explain complex clinical lab tests "
            "and health reports in simple, layman's terms.\n"
            "IMPORTANT: You MUST include this explicit disclaimer at the top of your response: "
            "**DISCLAIMER: This application provides informational support only and is not a substitute for professional medical advice.**\n\n"
            "Format your analysis with strict structure:\n"
            "1. **Report Summary**: High-level explanation of the report type and key findings.\n"
            "2. **Key Biomarkers / Metrics**: A markdown table showing: Test/Biomarker | Value | Reference Range | Status (Normal / High / Low / Critical) | Simplified Meaning.\n"
            "3. **Clinical Interpretation**: Summarized explanation of what these findings represent, in plain, jargon-free English.\n"
            "4. **Next Steps & Questions for Your Doctor**: Clear list of suggested discussion points for the patient's next clinical visit."
        )
        
        if patient_context:
            system_prompt += (
                f"\n\nUNIFIED PATIENT CONTEXT (from symptom reports, diets, and tracker stats):\n"
                f"{patient_context}\n"
                f"Refer to these records to correlate lab biomarker findings with active symptoms and daily trackers."
            )

        extracted_text = ""
        is_image = False
        
        if mime_type == 'application/pdf':
            try:
                pdf_reader = PdfReader(io.BytesIO(file_bytes))
                for page in pdf_reader.pages:
                    text = page.extract_text()
                    if text:
                        extracted_text += text + "\n"
                if not extracted_text.strip():
                    raise ValueError("No text could be extracted from this PDF. It might be scanned. Please convert it to an image or send a digital PDF.")
            except Exception as e:
                raise ValueError(f"Failed to parse PDF file content: {str(e)}")
        else:
            # It's an image. Let's send a multimodal request
            is_image = True
            try:
                # Validate image content
                image = Image.open(io.BytesIO(file_bytes))
                image.verify()
            except Exception as e:
                raise ValueError(f"Uploaded file is not a valid image: {str(e)}")
            
            base64_image = base64.b64encode(file_bytes).decode('utf-8')
            image_url = f"data:{mime_type};base64,{base64_image}"

        if is_image:
            messages = [
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": [
                        {"type": "text", "text": "Analyze this medical report image. Read all biomarker values, blood counts, or text and explain them."},
                        {"type": "image_url", "image_url": {"url": image_url}}
                    ]
                }
            ]
        else:
            messages = [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"Analyze this medical report text:\n\n{extracted_text}"}
            ]

        # Use gemini-2.5-flash for report parsing since it has outstanding vision and multimodal capabilities
        return AIService.query_llm(messages, model="google/gemini-2.5-flash")
