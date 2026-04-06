import re
from app.services.categorization_services import categorize_item


def parse_receipt_text(text):

    lines = text.split("\n")

    items = []

    pattern = r"([A-Za-z ]+)\s+(\d+\.?\d*)$"

    for line in lines:

        match = re.search(pattern, line)

        if match:

            item_name = match.group(1).strip()
            price = float(match.group(2))

            items.append({
                "item_name": item_name,
                "category": categorize_item(item_name),
                "price": price
            })

    return items