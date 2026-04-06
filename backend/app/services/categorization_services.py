CATEGORY_MAP = {
    "milk": "Dairy",
    "cheese": "Dairy",
    "butter": "Dairy",
    "yogurt": "Dairy",

    "apple": "Produce",
    "banana": "Produce",
    "tomato": "Produce",
    "onion": "Produce",

    "chicken": "Meat",
    "beef": "Meat",
    "fish": "Meat",
    "egg": "Meat",

    "chips": "Snacks",
    "biscuits": "Snacks",
    "cookies": "Snacks",
    "chocolate": "Snacks",

    "bread": "Bakery",
    "bun": "Bakery",

    "soap": "Household",
    "detergent": "Household",
    "shampoo": "Household",

    "cola": "Beverages",
    "juice": "Beverages",
    "coffee": "Beverages",
    "tea": "Beverages"
}


def categorize_item(item_name):

    name = item_name.lower()

    for keyword, category in CATEGORY_MAP.items():
        if keyword in name:
            return category

    return "Other"