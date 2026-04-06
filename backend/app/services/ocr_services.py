import os
import json
from PIL import Image
from io import BytesIO
import google.generativeai as genai


def extract_receipt_data(image_bytes: bytes):

    try:
        # Configure Gemini
        api_key = os.environ.get("GOOGLE_API_KEY")
        genai.configure(api_key=api_key)

        # print("\n===== AVAILABLE GEMINI MODELS =====")

        # # TEMPORARY: list models
        # for model in genai.list_models():
        #     if "generateContent" in model.supported_generation_methods:
        #         print(model.name)

        print("===================================\n")

        image = Image.open(BytesIO(image_bytes))

        # TEMP MODEL (change later based on output)
        model = genai.GenerativeModel("gemini-2.5-flash")

        prompt = """
        Analyze this grocery receipt.

        Extract:
        - receipt date (YYYY-MM-DD)
        - list of items

        For each item include:
        item_name
        category
        price

        Return ONLY JSON in this format:

        {
            "date": "YYYY-MM-DD",
            "items": [
                {"item_name": "Milk", "category": "Dairy", "price": 4.99}
            ]
        }
        """

        response = model.generate_content([prompt, image])

        text = response.text.replace("```json", "").replace("```", "").strip()

        data = json.loads(text)

        return data

    except Exception as e:
        print("OCR Error:", e)
        return {
            "error": str(e),
            "items": [],
            "date": None
        }